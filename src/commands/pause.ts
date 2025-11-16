import { SlashCommandBuilder, type ChatInputCommandInteraction } from 'discord.js'
import { Command } from './index.js'

export const pauseCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('pause')
    .setDescription('Pause the currently playing track'),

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

    if (player.paused) {
      await interaction.reply({
        content: 'I am already paused.',
        flags: 'Ephemeral',
      })
      return
    }

    await interaction.deferReply()

    try {
      await player.pause()
      await interaction.editReply('⏸️ Paused the current track.')
    } catch (err) {
      console.error('[Music] Error while pausing:', err)
      await interaction.editReply('Failed to pause the track.')
    }
  },
}
