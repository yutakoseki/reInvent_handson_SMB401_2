#!/bin/bash
set -e

echo "🔍 Discovering DynamoDB tables..."

# Get AWS region
REGION=${AWS_REGION:-us-east-1}
echo "📍 Using region: $REGION"

# Extract S3 bucket name from amplify_outputs.json
BUCKET_NAME=$(grep -o '"bucket_name": "[^"]*"' ../travel-recommender-app-reinvent/amplify_outputs.json | head -1 | cut -d'"' -f4)
echo "🪣 Found S3 bucket: $BUCKET_NAME"

# List DynamoDB tables and find the ones we need
FOLLOWED_ACCOUNT_TABLE=$(aws dynamodb list-tables --region $REGION --query 'TableNames[?starts_with(@, `FollowedAccount-`)]' --output text)
POST_TABLE=$(aws dynamodb list-tables --region $REGION --query 'TableNames[?starts_with(@, `Post-`)]' --output text)
SOCIAL_STATS_TABLE=$(aws dynamodb list-tables --region $REGION --query 'TableNames[?starts_with(@, `SocialStats-`)]' --output text)

if [ -z "$FOLLOWED_ACCOUNT_TABLE" ]; then
    echo "❌ Error: No table starting with 'FollowedAccount-' found"
    exit 1
fi

if [ -z "$POST_TABLE" ]; then
    echo "❌ Error: No table starting with 'Post-' found"
    exit 1
fi

if [ -z "$SOCIAL_STATS_TABLE" ]; then
    echo "❌ Error: No table starting with 'SocialStats-' found"
    exit 1
fi

echo "📋 Found FollowedAccount table: $FOLLOWED_ACCOUNT_TABLE"
echo "📋 Found Post table: $POST_TABLE"
echo "📋 Found SocialStats table: $SOCIAL_STATS_TABLE"

# Set environment variables
export FOLLOWED_ACCOUNT_TABLE_NAME="$FOLLOWED_ACCOUNT_TABLE"
export POST_TABLE_NAME="$POST_TABLE"
export SOCIAL_STATS_TABLE_NAME="$SOCIAL_STATS_TABLE"
export AWS_REGION="$REGION"

# Check required files
if [ ! -f "results_followed_account.csv" ]; then
    echo "❌ Error: results_followed_account.csv not found"
    exit 1
fi

if [ ! -f "results_post.csv" ]; then
    echo "❌ Error: results_post.csv not found"
    exit 1
fi

if [ ! -f "results_social_stats.csv" ]; then
    echo "❌ Error: results_social_stats.csv not found"
    exit 1
fi

# Install boto3 if needed
if ! python3.13 -c "import boto3" 2>/dev/null; then
    echo "📦 Installing boto3..."
    pip3 install boto3
fi

# Import FollowedAccount data
echo "🚀 Importing FollowedAccount data..."
python3.13 bulk_followed_account.py

# Import Post data
echo "🚀 Importing Post data..."
python3.13 bulk_import_posts.py

# Import SocialStats data
echo "🚀 Importing SocialStats data..."
python3.13 bulk_import_social_stats.py

# Upload trailer.mp4 to S3
if [ -f "trailer.mp4" ]; then
    echo "📹 Uploading trailer.mp4 to S3 bucket..."
    aws s3 cp trailer.mp4 s3://$BUCKET_NAME/trailer/trailer.mp4 --region $REGION
    echo "✅ trailer.mp4 uploaded successfully!"
else
    echo "⚠️  Warning: trailer.mp4 not found, skipping upload"
fi

echo "✅ All imports completed successfully!"