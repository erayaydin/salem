# Salem the Cat

A single-tenant, an all-in-one Discord bot.

## Features

- 🎵 Music playback via **Lavalink**
  - 🔧 Commands: (`/play`, `/skip`, `/stop`, `/queue`, `/nowplaying`, `/pause`, `/resume`, `/leave`)
- 🗒️ Logging
  - 📜 Message logging
  - 👥 Member join/leave logging
  - 🎙️ Voice state logging

## Prerequisites

- Node.js 22+
- A Discord Application and Bot:
  - Application & bot created in the Discord Developer Portal 
  - Bot added to your server with the proper permissions 
  - Message Content Intent / Server Members Intent enabled
- A running Lavalink v4 server

## Configuration

Create a `.env` file in the project root:

```
# Application ID from the Developer Portal
DISCORD_APP_ID=
# Discord bot token
DISCORD_TOKEN=
# Server ID (enable developer mode -> right-click to server -> Copy ID)
DISCORD_GUILD_ID=

# Text channel where bot logs are sent
LOG_CHANNEL_ID=

# Lavalink connection
LAVALINK_HOST=
LAVALINK_PORT=
LAVALINK_PASSWORD=
LAVALINK_SECURE=
```

## Commands

- `/play <query>` - Play a track from a URL or search query
- `/skip` - Skip the current track
- `/stop` - Stop playback and clear the queue
- `/queue` - Print the queue
- `/nowplaying` - Show the current trackand live-updates it
- `/pause` - Pause the current track
- `/resume` - Resume a paused track
- `/leave` - Leave the voice channel

## Development

Install dependencies:

```
pnpm install
```

Run in development mode:

```
pnpm dev
```

## Production Build

Build the project

```
pnpm build
```

Run the project:

```
pnpm start
```
