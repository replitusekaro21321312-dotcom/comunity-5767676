# Discord Bot — Local Setup

## Requirements
- Node.js 18+
- PostgreSQL database
- A Discord bot application ([Discord Developer Portal](https://discord.com/developers/applications))

## Setup

### 1. Install dependencies
```
npm install
```

### 2. Create your .env file
```
cp .env.example .env
```
Fill in the values:
- `DISCORD_BOT_TOKEN` — your bot token (Bot tab in Developer Portal)
- `DISCORD_CLIENT_ID` — your application ID (General Information tab)
- `DATABASE_URL` — your PostgreSQL connection string

### 3. Push the database schema
```
npm run db:push
```

### 4. Run the bot
```
npm run dev
```

## Discord Bot Permissions
Enable these in the Developer Portal under **Bot → Privileged Gateway Intents**:
- Server Members Intent ✅
- Message Content Intent ✅

When inviting the bot to your server, make sure it has:
- Administrator permission (for moderation commands to work)
- Or at minimum: Ban Members, Kick Members, Moderate Members, Manage Messages, Send Messages, Embed Links, Read Message History

## Commands
| Command | Description |
|---|---|
| `/ban` | Ban a user |
| `/kick` | Kick a user |
| `/mute` | Timeout (mute) a user |
| `/purge` | Bulk delete messages (up to 500) |
| `/dm` | DM a user via the bot |
| `/message` | Send announcement to a channel |
| `/giveaway` | Host a giveaway |
| `/reroll` | Reroll giveaway winners |
| `/ticketsetup` | Create ticket panel with Report, Prize Claim, Partnership buttons |
| `/warn` | Warn a user and DM them |
| `/warnings` | View a user's warning history |
| `/setwelcome` | Set the welcome message channel |
| `/status` | Set the bot's activity status |

All commands require **Administrator** permission.
