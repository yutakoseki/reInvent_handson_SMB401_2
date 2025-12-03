#!/usr/bin/env python3
import os
import csv
import boto3
import sys

def main():
    table_name = os.environ.get('SOCIAL_STATS_TABLE_NAME')
    if not table_name:
        print("Error: SOCIAL_STATS_TABLE_NAME environment variable not set")
        sys.exit(1)
    
    items = []
    with open('results_social_stats.csv', 'r') as file:
        reader = csv.DictReader(file)
        for row in reader:
            item = {
                'id': row['id'],
                'account_username': row['account_username'],
                'country': row['country'],
                'n_likes': int(row['n_likes']),
                'n_posts': int(row['n_posts']),
                'createdAt': row['createdAt'],
                'updatedAt': row['updatedAt'],
                '__typename': 'SocialStats'
            }
            items.append(item)
    
    region = os.environ.get('AWS_REGION', 'us-east-1')
    dynamodb = boto3.resource('dynamodb', region_name=region)
    table = dynamodb.Table(table_name)
    
    with table.batch_writer() as batch:
        for item in items:
            batch.put_item(Item=item)
    
    print(f"Imported {len(items)} social stats to {table_name}")

if __name__ == "__main__":
    main()