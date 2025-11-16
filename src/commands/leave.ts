import { SlashCommandBuilder, type ChatInputCommandInteraction } from 'discord.js'
import { Command } from './index.js'

export const leaveCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('leave')
    .setDescription('Leave the voice channel and clear the player'),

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

    if (!player || !player.connected) {
      await interaction.reply({
        content: "I'm not connected to a voice channel.",
        flags: 'Ephemeral',
      })
      return
    }

    await interaction.deferReply()

    try {
      await player.destroy()

      await interaction.editReply('👋 Left the voice channel and cleared the queue.')
    } catch (err) {
      console.error('[Music] Error while leaving voice channel:', err)
      await interaction.editReply('Failed to leave the voice channel.')
    }
  },
}
