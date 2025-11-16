import {
  SlashCommandBuilder,
  type ChatInputCommandInteraction,
  EmbedBuilder,
  type User,
} from 'discord.js'
import type { Track } from 'lavalink-client'
import { Command } from './index.js'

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

    const lavalink = interaction.client.lavalink

    if (!lavalink) {
      await interaction.reply({
        content: 'Lavalink is not initialized.',
        flags: 'Ephemeral',
      })
      return
    }

    const player = lavalink.getPlayer(interaction.guildId)

    if (!player || !player.connected || !player.playing || !player.queue.current) {
      await interaction.reply({
        content: 'There is nothing playing right now.',
        flags: 'Ephemeral',
      })
      return
    }

    const track = player.queue.current as Track
    const positionMs = player.position ?? 0
    const durationMs = track.info.duration ?? 0

    const formatTime = (ms: number) => {
      const totalSeconds = Math.floor(ms / 1000)
      const minutes = Math.floor(totalSeconds / 60)
      const seconds = totalSeconds % 60
      return `${minutes}:${seconds.toString().padStart(2, '0')}`
    }

    const embed = new EmbedBuilder()
      .setTitle('🎶 Now Playing')
      .setDescription(`[${track.info.title}](${track.info.uri ?? 'https://youtu.be/'})`)
      .addFields(
        { name: 'Channel', value: track.info.author || 'Unknown', inline: true },
        {
          name: 'Position',
          value: `${formatTime(positionMs)} / ${durationMs ? formatTime(durationMs) : '∞'}`,
          inline: true,
        },
        {
          name: 'Requested by',
          value: (track.requester as User)?.username ?? 'Unknown',
          inline: true,
        },
      )

    await interaction.reply({ embeds: [embed] })
  },
}
