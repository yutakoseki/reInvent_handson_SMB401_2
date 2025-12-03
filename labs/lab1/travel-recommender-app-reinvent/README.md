## AWS Amplify Next.js (App Router) Travel Planner App

This repository provides a travel planner application using Next.js (App Router) and AWS Amplify Gen 2, with authentication, API, and database capabilities.

## Overview

This application is a travel planner that allows users to:
- Authenticate with Amazon Cognito
- Connect their social media accounts
- View social posts from accounts they follow
- Plan trips with accommodations and activities

## Getting Started

### Prerequisites
- Node.js (v16 or later)
- AWS account
- Amplify CLI (v12 or later)

### Setup Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Deploy the Amplify backend**
   ```bash
   npx ampx push
   ```

3. **Generate Amplify outputs**
   ```bash
   npx ampx generate outputs
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

## Authentication Configuration

The application uses Amazon Cognito for authentication with the following features:
- Email-based sign-up and sign-in
- Custom user attributes for social media usernames
- Optional multi-factor authentication

## Data Model

The application uses the following data models:
- **Post**: Represents social media posts
- **FollowedAccount**: Represents social accounts that users follow
- **TripPlan**: Stores user trip plans with accommodations and activities

## Features

- **Authentication**: Complete authentication flow with sign-up, sign-in, and password reset
- **Profile Management**: Users can update their profile and social username
- **Social Feed**: Display posts from followed accounts
- **Travel Planning**: Plan trips with destinations, dates, accommodations, and activities

## Security

See [CONTRIBUTING](CONTRIBUTING.md#security-issue-notifications) for more information.

## License

This library is licensed under the MIT-0 License. See the LICENSE file.