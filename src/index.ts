import 'dotenv/config'
import { Client, GatewayIntentBits, Partials } from 'discord.js'
import { loadEnv } from './config/env.js'
import { attachCommandsToClient, registerSlashCommands } from './commands/index.js'
import { registerReadyEvent } from './events/ready.js'
import { registerInteractionCreateEvent } from './events/interactionCreate.js'
import { registerMessageLoggingEvents } from './events/messageLogging.js'
import { registerMemberLoggingEvents } from './events/memberLogging.js'
import { registerVoiceLoggingEvents } from './events/voiceLogging.js'
import { registerVoiceUpdateEvents } from './events/voiceUpdate.js'
import { createLavalinkManager } from './modules/music/client.js'

async function main() {
  const env = loadEnv()

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.GuildMembers,
      GatewayIntentBits.GuildVoiceStates,
    ],
    partials: [Partials.Channel, Partials.Message, Partials.GuildMember],
  })

  attachCommandsToClient(client)

  createLavalinkManager(
    client,
    env.DISCORD_APP_ID,
    env.LAVALINK_HOST,
    env.LAVALINK_PORT,
    env.LAVALINK_PASSWORD,
    env.LAVALINK_SECURE,
    env.LOG_CHANNEL_ID,
  )

  registerReadyEvent(client)
  registerInteractionCreateEvent(client)
  registerMessageLoggingEvents(client, env.LOG_CHANNEL_ID)
  registerMemberLoggingEvents(client, env.LOG_CHANNEL_ID)
  registerVoiceLoggingEvents(client, env.LOG_CHANNEL_ID)
  registerVoiceUpdateEvents(client)

  await client.login(env.DISCORD_TOKEN)

  await registerSlashCommands(env.DISCORD_TOKEN, env.DISCORD_APP_ID, env.DISCORD_GUILD_ID)

  client.on('error', console.error)
  client.on('debug', console.debug)
}

main().catch((err) => {
  console.error('Fatal error in main():', err)
  process.exit(1)
})
