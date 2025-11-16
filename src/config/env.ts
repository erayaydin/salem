import 'dotenv/config'

export type Env = {
  DISCORD_TOKEN: string
  DISCORD_APP_ID: string
  DISCORD_GUILD_ID: string
  LOG_CHANNEL_ID: string
}

export function loadEnv(): Env {
  const { DISCORD_TOKEN, DISCORD_APP_ID, DISCORD_GUILD_ID, LOG_CHANNEL_ID } = process.env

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

  return {
    DISCORD_TOKEN,
    DISCORD_APP_ID,
    DISCORD_GUILD_ID,
    LOG_CHANNEL_ID,
  }
}
