import { SlashCommandBuilder, type ChatInputCommandInteraction } from 'discord.js'
import { Command } from './index.js'

export const stopCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('stop')
    .setDescription('Stop playback and clear the queue'),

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

    if (!player) {
      await interaction.reply({
        content: 'There is no active player for this server.',
        flags: 'Ephemeral',
      })
      return
    }

    await interaction.deferReply()

    try {
      await player.destroy()
      await interaction.editReply('⏹️ Stopped playback and cleared the queue.')
    } catch (err) {
      console.error('[Music] Error while stopping/destroying player:', err)
      await interaction.editReply('Failed to stop the player.')
    }
  },
}
