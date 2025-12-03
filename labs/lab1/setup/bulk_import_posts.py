#!/usr/bin/env python3
import os
import csv
import boto3
import base64
import sys

def main():
    table_name = os.environ.get('POST_TABLE_NAME')
    if not table_name:
        print("Error: POST_TABLE_NAME environment variable not set")
        sys.exit(1)
    
    items = []
    with open('results_post.csv', 'r') as file:
        reader = csv.DictReader(file)
        for row in reader:
            item = {
                'id': row['id'],
                'username': row['username'],
                'caption': row['caption'],
                'imagePath': row['imagePath'],
                'likes': int(row['likes']),
                'timestamp': row['timestamp'],
                'accountId': row['accountId'],
                'comments': int(row['comments']),
                'createdAt': row['createdAt'],
                'updatedAt': row['updatedAt'],
                '__typename': 'Post'
            }
            items.append(item)
    
    region = os.environ.get('AWS_REGION', 'us-east-1')
    dynamodb = boto3.resource('dynamodb', region_name=region)
    table = dynamodb.Table(table_name)
    
    with table.batch_writer() as batch:
        for item in items:
            batch.put_item(Item=item)
    
    print(f"Imported {len(items)} posts to {table_name}")

if __name__ == "__main__":
    main()