# Raspy Bot Website

A secure Roblox to Discord verification system built with Next.js, MongoDB, and OAuth 2.0. Deployed on Vercel.

## Features

- **Secure OAuth 2.0 Authentication**: Uses Roblox's official OAuth implementation
- **MongoDB Storage**: Stores verification sessions and completed verifications
- **Discord Bot Integration**: API endpoint for Discord bots to initiate verification
- **Single-Use Tokens**: Verification links expire after 15 minutes and can only be used once
- **Vercel Deployment**: Optimized for serverless deployment on Vercel

## Setup Instructions

### 1. MongoDB Setup

1. Create a MongoDB Atlas account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster (free tier works fine)
3. Create a database user with read/write permissions
4. Get your connection string (it looks like `mongodb+srv://username:password@cluster.mongodb.net/`)
5. Add your connection string to the environment variables

### 2. Roblox OAuth Setup

1. Go to [Roblox Creator Dashboard](https://create.roblox.com/dashboard/credentials?activeTab=OAuthTab)
2. Create a new OAuth2 application
3. Set the redirect URI to: `https://your-vercel-app.vercel.app/api/auth/callback`
4. Copy your Client ID and Client Secret
5. Add them to the environment variables

### 3. Vercel Deployment

1. Push this code to a GitHub repository
2. Import the repository in Vercel
3. Add the following environment variables in Vercel:
   - `MONGODB_URI`: Your MongoDB connection string
   - `MONGODB_DB_NAME`: Database name (e.g., `oauth_verification`)
   - `ROBLOX_CLIENT_ID`: Your Roblox OAuth Client ID
   - `ROBLOX_CLIENT_SECRET`: Your Roblox OAuth Client Secret
   - `NEXT_PUBLIC_VERCEL_URL`: Your Vercel app URL (e.g., `your-app.vercel.app`)
4. Deploy!

### 4. Initialize Database

After deployment, visit `https://your-app.vercel.app/api/init-db` to create the necessary database indexes.

## API Endpoints

### POST /api/discord/callback

Creates a verification session for a Discord user.

**Request Body:**
\`\`\`json
{
  "discordId": "123456789012345678"
}
\`\`\`

**Response:**
\`\`\`json
{
  "token": "abc123...",
  "url": "https://your-app.vercel.app/login?token=abc123..."
}
\`\`\`

**Usage in Discord Bot:**
\`\`\`javascript
const response = await fetch('https://your-app.vercel.app/api/discord/callback', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ discordId: interaction.user.id })
})

const { url } = await response.json()
await interaction.user.send(`Click here to verify: ${url}`)
\`\`\`

### GET /api/init-db

Initializes database indexes. Should be called once after deployment.

## User Flow

1. Discord bot calls `/api/discord/callback` with a Discord user ID
2. Server creates a single-use verification token and returns a verification URL
3. Bot sends the URL to the user via DM
4. User clicks the link and is redirected to `/login?token=...`
5. Server validates the token and redirects to Roblox OAuth
6. User authenticates with Roblox
7. Roblox redirects back to `/api/auth/callback`
8. Server stores the Discord ID → Roblox ID mapping in MongoDB
9. User is redirected to `/verify-success` with confirmation

## Database Schema

### verification_sessions
\`\`\`typescript
{
  token: string          // Single-use token
  discordId: string      // Discord user ID
  createdAt: Date        // Session creation time
  expiresAt: Date        // Expiration time (15 minutes)
  used: boolean          // Whether token has been used
  usedAt?: Date          // When token was used
  state?: string         // OAuth state parameter
  nonce?: string         // OAuth nonce parameter
}
\`\`\`

### verifications
\`\`\`typescript
{
  discordId: string      // Discord user ID
  robloxId: string       // Roblox user ID
  robloxUsername: string // Roblox username
  createdAt: Date        // Verification time
}
\`\`\`

## Security Features

- Single-use verification tokens that expire after 15 minutes
- OAuth state and nonce validation to prevent CSRF attacks
- Secure HTTP-only cookies for session management
- MongoDB TTL indexes for automatic session cleanup
- Server-to-server token generation (prevents Discord ID spoofing)

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Database**: MongoDB with native driver
- **OAuth**: openid-client for Roblox OAuth 2.0
- **Deployment**: Vercel
- **UI**: Tailwind CSS + shadcn/ui components

## Managed By

Raspy Foundation

## License

CC-BY-SA-4.0 license
\`\`\`

```json file="" isHidden
