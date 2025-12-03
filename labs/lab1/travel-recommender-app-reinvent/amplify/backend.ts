import { defineBackend } from '@aws-amplify/backend';
import { auth } from './auth/resource.js';
import { data, travelRecommenderFunction } from './data/resource';
import { itinerarycreator } from './functions/itinerary-creator/resource';
import { storage } from './storage/resource';
import { config } from './config';

// import CDK resources:
import { Effect, Policy, PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { CfnMap } from 'aws-cdk-lib/aws-location';

const backend = defineBackend({
  auth,
  data,
  itinerarycreator,
  travelRecommenderFunction,
  storage
});

// create a new stack for our Event API resources:
const customResources = backend.createStack('custom-resources');

// create a new stack for geo resources:
const geoStack = backend.createStack('geo-stack');

// create a location services map
const map = new CfnMap(geoStack, "Map", {
  mapName: config.mapName,
  description: "Map",
  configuration: {
    style: "VectorEsriNavigation",
  },
  pricingPlan: "RequestBasedUsage",
  tags: [
    {
      key: "name",
      value: "myMap",
    },
  ],
});

// create an IAM policy to allow interacting with geo resource
const myGeoPolicy = new Policy(geoStack, "GeoPolicy", {
  policyName: "myGeoPolicy",
  statements: [
    new PolicyStatement({
      actions: [
        "geo:GetMapTile",
        "geo:GetMapSprites",
        "geo:GetMapGlyphs",
        "geo:GetMapStyleDescriptor",
      ],
      resources: [map.attrArn],
    }),
  ],
});

// apply the policy to the authenticated and unauthenticated roles
backend.auth.resources.authenticatedUserIamRole.attachInlinePolicy(myGeoPolicy);
backend.auth.resources.unauthenticatedUserIamRole.attachInlinePolicy(myGeoPolicy);


// attach a policy to the authenticated user role in our User Pool to grant access to the Event API:
backend.auth.resources.authenticatedUserIamRole.attachInlinePolicy(
  new Policy(customResources, 'AppSyncEventPolicy', {
    statements: [
      new PolicyStatement({
        actions: [
          'appsync:EventConnect',
          'appsync:EventSubscribe',
          'appsync:EventPublish',
        ],
        resources: [`${config.appsyncEventAPIArn}/*`, `${config.appsyncEventAPIArn}`],
      }),
    ],
  })
);

// patch the map resource to the expected output configuration
backend.addOutput({
  geo: {
    aws_region: geoStack.region,
    maps: {
      items: {
        [map.mapName]: {
          style: "VectorEsriNavigation",
        },
      },
      default: map.mapName,
    },
  },
});


const itineraryCreatorLamba = backend.itinerarycreator.resources.lambda
itineraryCreatorLamba.addToRolePolicy(new PolicyStatement({
    actions: [
      'appsync:EventConnect',
      'appsync:EventSubscribe',
      'appsync:EventPublish',
    ],
    resources: [`${config.appsyncEventAPIArn}/*`, `${config.appsyncEventAPIArn}`],
  }),
)

itineraryCreatorLamba.addToRolePolicy(new PolicyStatement({
    actions: [
      'bedrock:*',
    ],
    resources: [`*`],
  }),
)

itineraryCreatorLamba.addToRolePolicy(new PolicyStatement({
    actions: [
      'bedrock-agentcore:*'
    ],
    resources: [`*`],
  }),
)

const travelRecommenderFun =backend.travelRecommenderFunction.resources.lambda
travelRecommenderFun.addToRolePolicy(new PolicyStatement({
    effect: Effect.ALLOW,
    actions: ["bedrock:*"],
    resources: [`*`],
  })
);