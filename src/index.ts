import 'dotenv/config'
import { Client, GatewayIntentBits, Partials } from 'discord.js'
import { loadEnv } from './config/env.js'
import { attachCommandsToClient, registerSlashCommands } from './commands/index.js'
import { registerReadyEvent } from './events/ready.js'
import { registerInteractionCreateEvent } from './events/interactionCreate.js'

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

  await registerSlashCommands(env)

  await client.login(env.DISCORD_TOKEN)
}

main().catch((err) => {
  console.error('Fatal error in main():', err)
  process.exit(1)
})
