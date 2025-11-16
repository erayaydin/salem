import { Events, type Client } from 'discord.js'

export function registerReadyEvent(client: Client) {
  client.once(Events.ClientReady, (c) => {
    console.log(`🤖 Ready! Logged in as ${c.user.tag}`)
  })
}
