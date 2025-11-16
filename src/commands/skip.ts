import { SlashCommandBuilder, type ChatInputCommandInteraction } from 'discord.js'
import { Command } from './index.js'

export const skipCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('skip')
    .setDescription('Skip the currently playing track'),

  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.guildId || !interaction.guild) {
      await interaction.reply({
        content: 'This command can only be used in a server.',
        flags: 'Ephemeral',
      })
      return
    }

    const client = interaction.client
    const lavalink = client.lavalink

    if (!lavalink) {
      await interaction.reply({
        content: 'Lavalink is not initialized.',
        flags: 'Ephemeral',
      })
      return
    }

    const player = lavalink.getPlayer(interaction.guildId)

    if (!player || !player.connected || !player.playing) {
      await interaction.reply({
        content: 'There is nothing playing right now.',
        flags: 'Ephemeral',
      })
      return
    }

    await interaction.deferReply()

    try {
      if (player.queue.tracks.length === 0) {
        await player.destroy()
        await interaction.editReply(
          '⏹️ Skipped the current track. There were no more tracks in the queue, so I left the voice channel.',
        )
        return
      }

      await player.skip()
      await interaction.editReply('⏭️ Skipped to the next track.')
    } catch (err) {
      console.error('[Music] Error while skipping track:', err)
      await interaction.editReply('Failed to skip the track.')
    }
  },
}
