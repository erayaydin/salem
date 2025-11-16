import { Client, Events } from 'discord.js'

export function registerVoiceUpdateEvents(client: Client) {
  client.once(Events.ClientReady, async () => {
    if (!client.user) return

    await client.lavalink!.init({ id: client.user.id, username: client.user.username })
  })

  client.on(Events.Raw, (data) => {
    client.lavalink?.sendRawData(data)
  })
}
