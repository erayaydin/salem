import { type Client, EmbedBuilder, time, TimestampStyles, SendableChannels } from 'discord.js'

async function resolveLogChannel(client: Client, channelId: string) {
  const channel = await client.channels.fetch(channelId)
  if (!channel || !channel.isSendable()) {
    console.warn('[logging] Log channel not found or not text-based:', channelId)
    return null
  }
  return channel as SendableChannels
}

export async function sendLog(
  client: Client,
  logChannelId: string,
  options: {
    title: string
    description?: string
    fields?: { name: string; value: string; inline?: boolean }[]
  },
) {
  const channel = await resolveLogChannel(client, logChannelId)
  if (!channel) return

  const embed = new EmbedBuilder()
    .setTitle(options.title)
    .setDescription(options.description ?? null)
    .setTimestamp(new Date())

  if (options.fields && options.fields.length > 0) {
    embed.addFields(options.fields)
  }

  await channel.send({ embeds: [embed] })
}

export function formatDiscordTime(date: Date) {
  return time(date, TimestampStyles.ShortDateTime)
}
