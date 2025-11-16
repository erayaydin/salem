import { SlashCommandBuilder, type ChatInputCommandInteraction } from 'discord.js'
import { Command } from './index.js'

export const resumeCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('resume')
    .setDescription('Resume the currently paused track'),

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

    if (!player || !player.connected || !player.queue.current) {
      await interaction.reply({
        content: 'There is nothing playing right now.',
        flags: 'Ephemeral',
      })
      return
    }

    if (!player.paused) {
      await interaction.reply({
        content: 'I am already playing.',
        flags: 'Ephemeral',
      })
      return
    }

    await interaction.deferReply()

    try {
      await player.resume()
      await interaction.editReply('▶️ Resumed playback.')
    } catch (err) {
      console.error('[Music] Error while resuming:', err)
      await interaction.editReply('Failed to resume the track.')
    }
  },
}
