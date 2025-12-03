import type { Schema } from "./resource";
import {
  BedrockRuntimeClient,
  ConverseCommand,
  ConversationRole,
} from "@aws-sdk/client-bedrock-runtime";

// Initialize Bedrock runtime client
const client = new BedrockRuntimeClient();

// Export the handler as it will be instantiated as a Lambda function
export const handler: Schema["recommendTravel"]["functionHandler"] = async (
    event,
    context
) => {

    console.log(event.arguments)
    // User prompt parameters
    const userPreferences = event.arguments.userPreferences || {};
    const stats = event.arguments.stats || [];
    const language = event.arguments.language || 'en';


    let systemPrompt = ''
    if(language === 'it'){
        systemPrompt = 'TODO: write your prompt here in Italian' // This can be used to have prompts in different languages based on the user
    }else if(language === 'en'){
        // System prompt following the best practices of prompt engineering: give a role to the model, specify the task, explain the input data, output directives (JSON format), output example, html tags to define specific sections
        systemPrompt = `You are a travel agency agent specialized in choosing and planning the perfect trip.
Your task is to choose the destination country for a user's vacation. To do this, you must take into account the user's preferences and statistics about trips that friends have taken and posted on social media.

Guidelines:
- you can consider any country, you don't have to choose only from those where friends have been
- carefully consider the user's preferences
- verify that the type of trip is feasible with the indicated budget, if specified
- make a short list of 3 countries that the user might like, with a brief explanation of what they might enjoy
- the output must be in JSON format, without preambles

Use the user's preferences within the <user_preferences> tag and social statistics about countries to suggest within the <social_statistics> tag.

Respond directly with the indicated output format, without preambles. The output must be valid JSON.
output format:
{
"countries": [{
"country": "country name",
"reason": "why the user might like it",
"name": "trip name",
"highlights": ["trip highlights"], // such as: ["Explore ancient Mayan ruins overlooking the cliff", "Swim in cenotes with crystal-clear waters"],
"tags": [tags] // an array of tags to describe the type of destination, such as ["Beach", "Culture", "Relax", "Adventure"]
}]
}`;
    }

    const promptTemplate = `<user_preferences>\n${userPreferences}\n</user_preferences>\n
<social_stats>\n${stats}\n</social_stats>\n
suggestion:`

    // Prepare the input request for the model
    const request = {
        modelId: process.env.MODEL_ID,
        contentType: "application/json",
        accept: "application/json",
        system: [{text: systemPrompt}],
        // History of messages exchanged during the conversation
        messages: [{
            role: ConversationRole.USER,
            content: [{
                text: promptTemplate,
            }],
        }],
        inferenceConfig: {
            maxTokens: 1000,
            temperature: 0.5,
        },
    };

    // Invoke the model
    const response = await client.send(new ConverseCommand(request));

    console.log("response body")
    console.log(response?.output?.message)
    // Parse the response and return the suggestion
    const data = response?.output?.message;

    const suggestion = data?.content?.[0]?.text || "";
    console.log("suggestion")
    console.log(suggestion)

    const parsed = JSON.parse(suggestion)

    // Return the response to the frontend in the expected format, as an array of countries, as specified by the data schema
    return {countries: parsed?.countries || []};
};