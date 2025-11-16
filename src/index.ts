import 'dotenv/config'
import { Client, GatewayIntentBits, Partials } from 'discord.js'
import { loadEnv } from './config/env.js'
import { attachCommandsToClient, registerSlashCommands } from './commands/index.js'
import { registerReadyEvent } from './events/ready.js'
import { registerInteractionCreateEvent } from './events/interactionCreate.js'
import { registerMessageLoggingEvents } from './events/messageLogging.js'
import { registerMemberLoggingEvents } from './events/memberLogging.js'
import { registerVoiceLoggingEvents } from './events/voiceLogging.js'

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

  registerReadyEvent(client)
  registerInteractionCreateEvent(client)
  registerMessageLoggingEvents(client, env.LOG_CHANNEL_ID)
  registerMemberLoggingEvents(client, env.LOG_CHANNEL_ID)
  registerVoiceLoggingEvents(client, env.LOG_CHANNEL_ID)

  await registerSlashCommands(env.DISCORD_TOKEN, env.DISCORD_APP_ID, env.DISCORD_GUILD_ID)

  await client.login(env.DISCORD_TOKEN)
}

main().catch((err) => {
  console.error('Fatal error in main():', err)
  process.exit(1)
})
