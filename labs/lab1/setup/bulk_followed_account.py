#!/usr/bin/env python3
import os
import csv
import boto3
import sys

def main():
    table_name = os.environ.get('FOLLOWED_ACCOUNT_TABLE_NAME')
    if not table_name:
        print("Error: FOLLOWED_ACCOUNT_TABLE_NAME environment variable not set")
        sys.exit(1)
    
    items = []
    with open('results_followed_account.csv', 'r') as file:
        reader = csv.DictReader(file)
        for row in reader:
            item = {
                'id': row['id'],
                'social_account': row['social_account'],
                'followed_username': row['followed_username'],
                'createdAt': row['createdAt'],
                'updatedAt': row['updatedAt'],
                '__typename': 'FollowedAccount'
            }
            if row['displayName']:
                item['displayName'] = row['displayName']
            if row['profileImageUrl']:
                item['profileImageUrl'] = row['profileImageUrl']
            items.append(item)
    
    region = os.environ.get('AWS_REGION', 'us-east-1')
    dynamodb = boto3.resource('dynamodb', region_name=region)
    table = dynamodb.Table(table_name)
    
    with table.batch_writer() as batch:
        for item in items:
            batch.put_item(Item=item)
    
    print(f"Imported {len(items)} records to {table_name}")

if __name__ == "__main__":
    main()