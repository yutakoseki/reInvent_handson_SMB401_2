from strands import tool
from typing import Dict, List, Any
from env_variables import GATEWAY_URL
from utils import create_streamable_http_transport_sigv4
from strands.tools.mcp.mcp_client import MCPClient
import boto3

def get_mcp_client():
    session = boto3.Session()
    creds = session.get_credentials()
    region = session.region_name or "us-east-1"
    
    mcp_client = MCPClient(lambda: create_streamable_http_transport_sigv4(
        GATEWAY_URL, 
        creds.access_key,
        creds.secret_key,
        creds.token,
        "bedrock-agentcore",
        region
    ))
    return mcp_client
