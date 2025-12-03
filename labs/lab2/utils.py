from mcp.client.streamable_http import streamablehttp_client 
import requests
from typing import Any
import json
import asyncio
from botocore.credentials import Credentials
from streamable_http_sigv4 import streamablehttp_client_with_sigv4
from mcp.types import Tool as MCPTool
from strands.tools.mcp.mcp_client import MCPAgentTool

def create_streamable_http_transport_sigv4(mcp_url: str, key: str, secret: str, sessionToken: str, serviceName: str, awsRegion: str):
    iamcredentials = Credentials(
        access_key=key,
        secret_key=secret,
        token=sessionToken
    )
    return streamablehttp_client_with_sigv4(
        url=mcp_url,
        credentials=iamcredentials,
        service=serviceName,
        region=awsRegion,
    )

def search_results_to_strands_tools(search_results, client, top_n=10):
    """Convert search results to Strands MCPAgentTool objects"""
    tools = search_results['structuredContent']['tools']
    strands_tools = []
    for tool in tools[:top_n]:
        mcp_tool = MCPTool(
            name=tool['name'],
            description=tool['description'],
            inputSchema=tool['inputSchema']
        )
        strands_tools.append(MCPAgentTool(mcp_tool, client))
    return strands_tools


class CallbackParser:
    """Event parser with proper buffering to maintain correct event order."""
    
    def __init__(self, agent_name: str, queue: asyncio.Queue):
        self.agent_name = agent_name
        self.queue = queue
        self.reasoning_buffer = []
        self.text_buffer = []
        self.tool_calls_buffer = []
        
    def __call__(self, **kwargs):
        event = self._parse_event(**kwargs)
        if event:
            try:
                self.queue.put_nowait(event)
            except asyncio.QueueFull:
                pass
    
    def _parse_event(self, **kwargs):
        # Reasoning content (buffer it)
        if kwargs.get('reasoningText'):
            self.reasoning_buffer.append(kwargs['reasoningText'])
            return None
            
        # Reasoning signature (end of reasoning) - emit buffered reasoning
        if kwargs.get('reasoning_signature'):
            if self.reasoning_buffer:
                event = {
                    "type": "reasoning",
                    "content": "".join(self.reasoning_buffer),
                    "agent": self.agent_name
                }
                self.reasoning_buffer = []
                return event
            return None
        
        # Text streaming (buffer it)
        if kwargs.get('data'):
            self.text_buffer.append(kwargs['data'])
            return None
            
        # Tool call (buffer it instead of emitting immediately)
        if 'current_tool_use' in kwargs and kwargs['current_tool_use'].get('name'):
            tool_use = kwargs['current_tool_use']
            if tool_use.get('input') and tool_use['input'] not in ['', '{"', '{"query": ', '{"query": "Wha']:
                try:
                    tool_input = json.loads(tool_use['input'])
                    self.tool_calls_buffer.append({
                        "type": "tool_call",
                        "tool_name": tool_use['name'],
                        "tool_input": tool_input,
                        "tool_id": tool_use['toolUseId'],
                        "agent": self.agent_name
                    })
                except:
                    pass
            return None
        
        # Message complete (assistant response) - emit text then tool calls
        if 'message' in kwargs and kwargs['message'].get('role') == 'assistant':
            # Emit buffered text first (thinking)
            if self.text_buffer:
                text_content = "".join(self.text_buffer)
                self.text_buffer = []
                try:
                    self.queue.put_nowait({
                        "type": "text",
                        "content": text_content,
                        "agent": self.agent_name
                    })
                except asyncio.QueueFull:
                    pass
            
            # Then emit buffered tool calls
            for tool_call in self.tool_calls_buffer:
                try:
                    self.queue.put_nowait(tool_call)
                except asyncio.QueueFull:
                    pass
            self.tool_calls_buffer = []
            return None
        
        # Tool result - emit all results in the message
        if 'message' in kwargs and kwargs['message'].get('role') == 'user':
            content = kwargs['message'].get('content', [])
            for item in content:
                if 'toolResult' in item:
                    result = item['toolResult']
                    try:
                        self.queue.put_nowait({
                            "type": "tool_result",
                            "tool_id": result['toolUseId'],
                            "status": result['status'],
                            "content": result.get('content', []),
                            "agent": self.agent_name
                        })
                    except asyncio.QueueFull:
                        pass
            return None
        
        # Final result
        if kwargs.get('result'):
            result = kwargs['result']
            if self.text_buffer:
                text_content = "".join(self.text_buffer)
                self.text_buffer = []
            else:
                text_content = result.message.get('content', [{}])[0].get('text', '')
            
            # Emit any remaining reasoning first
            if self.reasoning_buffer:
                reasoning_event = {
                    "type": "reasoning",
                    "content": "".join(self.reasoning_buffer),
                    "agent": self.agent_name
                }
                self.reasoning_buffer = []
                try:
                    self.queue.put_nowait(reasoning_event)
                except asyncio.QueueFull:
                    pass
                
            return {
                "type": "result",
                "stop_reason": result.stop_reason,
                "message": {"role": "assistant", "content": [{"text": text_content}]},
                "metrics": {
                    "cycle_count": result.metrics.cycle_count,
                    "input_tokens": result.metrics.accumulated_usage.get('inputTokens', 0),
                    "output_tokens": result.metrics.accumulated_usage.get('outputTokens', 0)
                },
                "agent": self.agent_name
            }
        
        return None


def get_full_tools_list(client):
    """List tools w/ support for pagination"""
    more_tools = True
    tools = []
    pagination_token = None
    while more_tools:
        tmp_tools = client.list_tools_sync(pagination_token=pagination_token)
        tools.extend(tmp_tools)
        if tmp_tools.pagination_token is None:
            more_tools = False
        else:
            more_tools = True 
            pagination_token = tmp_tools.pagination_token
    return tools

def search_tools(client, query):
    """Search tools w/ support for pagination"""
    tools = client.call_tool_sync(
        tool_use_id="tool-123",
        name="x_amz_bedrock_agentcore_search",
        arguments={"query": query}
    )
    return tools
