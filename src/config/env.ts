import 'dotenv/config'

export type Env = {
  DISCORD_TOKEN: string
  DISCORD_APP_ID: string
  DISCORD_GUILD_ID: string
  LOG_CHANNEL_ID: string
  LAVALINK_HOST: string
  LAVALINK_PORT: number
  LAVALINK_PASSWORD: string
  LAVALINK_SECURE: boolean
}

export function loadEnv(): Env {
  const {
    DISCORD_TOKEN,
    DISCORD_APP_ID,
    DISCORD_GUILD_ID,
    LOG_CHANNEL_ID,
    LAVALINK_HOST,
    LAVALINK_PORT,
    LAVALINK_PASSWORD,
    LAVALINK_SECURE,
  } = process.env

  if (!DISCORD_TOKEN) {
    throw new Error('DISCORD_TOKEN must be defined in the environment variables')
  }
  if (!DISCORD_APP_ID) {
    throw new Error('DISCORD_APP_ID must be defined in the environment variables')
  }
  if (!DISCORD_GUILD_ID) {
    throw new Error('DISCORD_GUILD_ID must be defined in the environment variables')
  }
  if (!LOG_CHANNEL_ID) {
    throw new Error('LOG_CHANNEL_ID must be defined in the environment variables')
  }
  if (!LAVALINK_HOST) throw new Error('LAVALINK_HOST must be defined in the environment variables')
  if (!LAVALINK_PORT) throw new Error('LAVALINK_PORT must be defined in the environment variables')
  if (!LAVALINK_PASSWORD)
    throw new Error('LAVALINK_PASSWORD must be defined in the environment variables')

  return {
    DISCORD_TOKEN,
    DISCORD_APP_ID,
    DISCORD_GUILD_ID,
    LOG_CHANNEL_ID,
    LAVALINK_HOST,
    LAVALINK_PORT: Number(LAVALINK_PORT),
    LAVALINK_PASSWORD,
    LAVALINK_SECURE: LAVALINK_SECURE === 'true',
  }
}
