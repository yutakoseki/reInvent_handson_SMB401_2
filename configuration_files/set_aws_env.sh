#!/bin/bash

# Get AWS Account ID from STS
export AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)

# Get AWS Region from EC2 metadata
export AWS_REGION=$(curl -s http://169.254.169.254/latest/meta-data/placement/region)

echo "AWS_ACCOUNT_ID=$AWS_ACCOUNT_ID"
echo "AWS_REGION=$AWS_REGION"