import { Events, type Client, type Message, type PartialMessage, TextChannel } from 'discord.js'
import { formatDiscordTime, sendLog } from '../modules/logging/index.js'

type AnyMessage = Message | PartialMessage

export function registerMessageLoggingEvents(client: Client, logChannelId: string) {
  client.on(Events.MessageDelete, async (message) => {
    if (!message.guild) return

    const authorTag = message.author ? `${message.author.tag} (${message.author.id})` : 'Unknown'

    const channelName = message.channel?.isTextBased()
      ? `#${(message.channel as TextChannel).name ?? message.channel.id}`
      : message.channelId

    const content =
      message.partial || !message.content
        ? '*content not available (partial message)*'
        : message.content

    await sendLog(client, logChannelId, {
      title: '🗑️ Message deleted',
      fields: [
        { name: 'Author', value: authorTag },
        { name: 'Channel', value: channelName },
        { name: 'Content', value: content.slice(0, 1000) || '*empty*' },
        {
          name: 'Created at',
          value: message.createdAt ? formatDiscordTime(message.createdAt) : 'Unknown',
        },
      ],
    })
  })

  client.on(Events.MessageUpdate, async (oldMessage: AnyMessage, newMessage: AnyMessage) => {
    if (!newMessage.guild) return
    if (oldMessage.partial || newMessage.partial) return

    if (!oldMessage.content || !newMessage.content) return
    if (oldMessage.content === newMessage.content) return

    const author = newMessage.author
    if (!author) return

    const channelName = newMessage.channel?.isTextBased()
      ? `#${(newMessage.channel as TextChannel).name ?? newMessage.channel.id}`
      : newMessage.channelId

    await sendLog(client, logChannelId, {
      title: '✏️ Message edited',
      fields: [
        {
          name: 'Author',
          value: `${author.tag} (${author.id})`,
        },
        {
          name: 'Channel',
          value: channelName,
        },
        {
          name: 'Before',
          value: oldMessage.content.slice(0, 1000) || '*empty*',
        },
        {
          name: 'After',
          value: newMessage.content.slice(0, 1000) || '*empty*',
        },
        {
          name: 'Link',
          value: newMessage.url,
        },
      ],
    })
  })
}
