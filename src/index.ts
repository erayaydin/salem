import 'dotenv/config'
import { Client, GatewayIntentBits, Partials, Events } from 'discord.js'

const token = process.env.DISCORD_TOKEN
if (!token) {
  throw new Error('DISCORD_TOKEN must be defined in the environment variables')
}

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

client.once(Events.ClientReady, (c) => {
  console.log(`✅ Logged in as ${c.user.tag}`)
})

client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot) return

  if (message.content === '!ping') {
    await message.reply('Pong!')
  }
})

client.login(token)
