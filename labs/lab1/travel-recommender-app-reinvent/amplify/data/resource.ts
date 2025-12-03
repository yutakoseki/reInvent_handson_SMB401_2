import { type ClientSchema, a, defineData, defineFunction } from "@aws-amplify/backend";

export const MODEL_ID = "us.amazon.nova-pro-v1:0";

/**
 * Function calling Amazon Bedrock in the backend to recommend the destination of the next travel to the user
 */
export const travelRecommenderFunction = defineFunction({
  entry: "./travelRecommender.ts",
  environment: {
    MODEL_ID, // Environment variable to define the Bedrock model id
  },
  timeoutSeconds: 300
});

/**
 * Functions to orchestrate the agentic workflow and stream the reasoning trace to the user interface
 */
import { itinerarycreator } from "../functions/itinerary-creator/resource"

/**
 * Schema including:
 * - data model
 * - functions definition (query and response)
 */
const schema = a
  .schema({
    Post: a.model({
      id: a.id(),
      username: a.string().required(), // Username of the post creator
      caption: a.string(), // Post caption/text
      imagePath: a.string(), // Path to the post image
      likes: a.integer().required().default(0), // Number of likes
      timestamp: a.datetime().required(), // When the post was created
      accountId: a.id().required(), // ID of the account that created the post
      comments: a.integer().required().default(0), // Number of comments
      account: a.belongsTo("FollowedAccount", "accountId"), // Relationship to the account
    }),
    FollowedAccount: a.model({
      id: a.id(),
      social_account: a.string().required(), // Username of the social account
      followed_username: a.string().required(), // Username of the followed account
      displayName: a.string(), // Display name of the followed account
      posts: a.hasMany("Post", "accountId"), // Relationship to posts
    }),
    TripPlan: a.model({
      id: a.id(),
      userId: a.string().required(), // User ID (from Cognito)
      destination: a.string().required(), // Trip destination
      startDate: a.datetime().required(), // Trip start date
      endDate: a.datetime().required(), // Trip end date
      budget: a.float(), // Trip budget
      travelers: a.integer().required().default(1), // Number of travelers
      notes: a.string(), // Additional notes
    }),
    SocialStats: a.model({
      id: a.id(),
      account_username: a.string().required(), // Username of the social account
      country: a.string().required(), // Country visited by followed accounts
      n_likes: a.integer().required().default(0), // Number of total likes of the posts about the Country
      n_posts: a.integer().required().default(0), // Number of posts about the Country
    }),
    TravelPreferences: a.model({
      id: a.id(),
      userId: a.string().required(), // User ID (from Cognito) - username
      age: a.integer(), // Age of the user
      type: a.string(), // Type of travel, such as: ["ADVENTUROUS", "CULTURAL", "LUXURY", "RELAXATION", "FOODIE"]
      duration: a.integer().required().default(14), // Duration of the trip in days
      budget: a.integer(), // Budget of the trip
      company: a.enum(["ALONE", "COUPLE", "SMALL_GROUP", "LARGE_GROUP"]), // User prefers to travel alone or in group
      months: a.string(), // Preferred months to travel
      preferences: a.string(), // Additional preferences for the trip
    }),
    // UPDATE HERE: recommendTravel schema definition goes here
    recommendTravel: a.query()
    .arguments({ 
      userPreferences: a.json(), // user TravelPreferences - everything is optional
      stats: a.json().array(), // Array of SocialStats {country, n_likes, n_posts}
      language: a.enum(['en', 'it']), // Language parameter ('en' or 'it')
    })
    .returns( a.customType({
      countries: a.json().array() // [{ "country": "name", "reason": "why user would like it" }]
    }))
    .handler(a.handler.function(travelRecommenderFunction)),

    // UPDATE UNTIL HERE: recommendTravel schema definition goes above here
    createItinerary: a
      .query()
      .arguments({
        sessionId: a.string().required(),
        prompt: a.string().required(),
        language: a.enum(['en', 'it']), // Language parameter ('en' or 'it')
      })
      .returns(a.json())
      .handler(a.handler.function(itinerarycreator)),
  })
  .authorization((allow) => [
    allow.authenticated(), // Allow any authenticated user full access to data
    allow.publicApiKey()
  ]);

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    // user authentication
    defaultAuthorizationMode: "userPool",
    // orchestrator lambdas authentication
    apiKeyAuthorizationMode: {
      expiresInDays: 365
    }
  },
});
