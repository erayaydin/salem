import { SlashCommandBuilder, type ChatInputCommandInteraction, EmbedBuilder } from 'discord.js'
import { Command } from './index.js'

const formatTime = (ms: number) => {
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

export const queueCommand: Command = {
  data: new SlashCommandBuilder().setName('queue').setDescription('Show the current music queue'),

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

    if (!player || !player.queue.current) {
      await interaction.reply({
        content: 'There is nothing playing and the queue is empty.',
        flags: 'Ephemeral',
      })
      return
    }

    const current = player.queue.current
    const upcoming = player.queue.tracks

    const embed = new EmbedBuilder().setTitle('🎶 Current Queue')

    embed.addFields({
      name: 'Now Playing',
      value: `**${current.info.title}** — \`${formatTime(current.info.duration ?? 0)}\``,
    })

    if (upcoming.length === 0) {
      embed.addFields({
        name: 'Up Next',
        value: '_No more tracks in the queue._',
      })
    } else {
      const lines: string[] = []
      const maxToShow = 10

      upcoming.slice(0, maxToShow).forEach((track, index) => {
        const pos = index + 1
        lines.push(
          `\`${pos}.\` **${track.info.title}** — \`${formatTime(track.info.duration ?? 0)}\``,
        )
      })

      if (upcoming.length > maxToShow) {
        lines.push(`...and \`${upcoming.length - maxToShow}\` more tracks.`)
      }

      embed.addFields({
        name: `Up Next (${upcoming.length})`,
        value: lines.join('\n'),
      })
    }

    await interaction.reply({ embeds: [embed] })
  },
}
