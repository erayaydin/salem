import {
  type ChatInputCommandInteraction, EmbedBuilder,
  SlashCommandBuilder,
  type User,
} from 'discord.js'
import type { Player, Track } from 'lavalink-client'
import { Command } from './index.js'

const nowPlayingIntervals = new Map<string, NodeJS.Timeout>()

const formatTime = (ms: number) => {
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

const buildProgressBar = (positionMs: number, durationMs: number, size = 20) => {
  if (!durationMs || durationMs <= 0) {
    return '🔴 LIVE'
  }

  const progress = Math.min(Math.max(positionMs / durationMs, 0), 1)
  const index = Math.floor(progress * size)

  return Array.from({ length: size }, (_, i) => (i === index ? '🔘' : '▬')).join('')
}

const buildNowPlayingEmbed = (player: Player, track: Track) => {
  const positionMs = player.position ?? 0
  const durationMs = track.info.duration ?? 0

  const isLive = !durationMs || durationMs <= 0
  const status = player.paused ? '⏸️ Paused' : '▶️ Playing'
  const progressBar = buildProgressBar(positionMs, durationMs, 24)

  const requester = track.requester as User
  const requestedByName = requester?.username ?? requester?.tag ?? requester?.id ?? 'Unknown'

  const descriptionLines: string[] = []

  const uri = track.info.uri || 'https://youtu.be/'
  descriptionLines.push(`[${track.info.title}](${uri})`)
  descriptionLines.push('')
  descriptionLines.push(progressBar)

  if (!isLive) {
    descriptionLines.push(`\`${formatTime(positionMs)} / ${formatTime(durationMs)}\``)
  } else {
    descriptionLines.push('`Live stream`')
  }

  const embed = new EmbedBuilder()
    .setTitle('🎶 Now Playing')
    .setDescription(descriptionLines.join('\n'))
    .addFields(
      { name: 'Channel', value: track.info.author || 'Unknown', inline: true },
      {
        name: 'Status',
        value: status,
        inline: true,
      },
      {
        name: 'Requested by',
        value: requestedByName,
        inline: true,
      },
    )

  if (track.info.artworkUrl) {
    embed.setThumbnail(track.info.artworkUrl)
  }

  return embed
}

export const nowPlayingCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('nowplaying')
    .setDescription('Show the currently playing track'),

  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.guildId || !interaction.guild) {
      await interaction.reply({
        content: 'This command can only be used in a server.',
        flags: 'Ephemeral',
      })
      return
    }

    const guildId = interaction.guildId
    const lavalink = interaction.client.lavalink

    if (!lavalink) {
      await interaction.reply({
        content: 'Lavalink is not initialized.',
        flags: 'Ephemeral',
      })
      return
    }

    const player = lavalink.getPlayer(guildId)

    if (!player || !player.connected || !player.queue.current) {
      await interaction.reply({
        content: 'There is nothing playing right now.',
        flags: 'Ephemeral',
      })
      return
    }

    const track = player.queue.current as Track
    const embed = buildNowPlayingEmbed(player, track)

    const existing = nowPlayingIntervals.get(guildId)
    if (existing) {
      clearInterval(existing)
      nowPlayingIntervals.delete(guildId)
    }

    const response = await interaction.reply({
      embeds: [embed],
      withResponse: true,
    })

    const interval = setInterval(async () => {
      try {
        const currentPlayer = lavalink.getPlayer(guildId)

        if (!currentPlayer || !currentPlayer.connected || !currentPlayer.queue.current) {
          clearInterval(interval)
          nowPlayingIntervals.delete(guildId)
          return
        }

        const currentTrack = currentPlayer.queue.current as Track
        const updatedEmbed = buildNowPlayingEmbed(currentPlayer, currentTrack)

        if (!response.resource?.message) {
          return
        }

        await response.resource.message.edit({ embeds: [updatedEmbed] })
      } catch (err: unknown) {
        console.error('[NowPlaying] Error while updating message:', err)
        clearInterval(interval)
        nowPlayingIntervals.delete(guildId)
      }
    }, 5000)

    nowPlayingIntervals.set(guildId, interval)
  },
}
