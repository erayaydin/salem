import { SlashCommandBuilder, type ChatInputCommandInteraction } from 'discord.js'
import { Command } from './type.js'

export const playCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Play a track from a URL or search query')
    .addStringOption((opt) =>
      opt.setName('query').setDescription('URL or search query').setRequired(true),
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild) {
      await interaction.reply({
        content: 'This command can only be used in a server.',
        flags: 'Ephemeral',
      })
      return
    }

    const member = await interaction.guild.members.fetch(interaction.user.id)
    const voiceChannel = member.voice.channel

    if (!voiceChannel) {
      await interaction.reply({
        content: 'You have to be in a voice channel to use this command.',
        flags: 'Ephemeral',
      })
      return
    }

    const query = interaction.options.getString('query', true)

    const client = interaction.client as typeof interaction.client & {
      lavalink?: import('lavalink-client').LavalinkManager
    }

    const lavalink = client.lavalink
    if (!lavalink) {
      await interaction.reply({
        content: 'Lavalink is not initialized.',
        flags: 'Ephemeral',
      })
      return
    }

    await interaction.deferReply()

    const player = lavalink.createPlayer({
      guildId: interaction.guild.id,
      voiceChannelId: voiceChannel.id,
      textChannelId: interaction.channelId,
      selfDeaf: true,
      selfMute: false,
      volume: 100,
    })

    if (!player.connected) {
      await player.connect()
    }

    const res = await player.search({ query }, interaction.user)

    if (!res.tracks.length) {
      await interaction.editReply('No tracks found for that query.')
      return
    }

    const track = res.tracks[0]
    await player.queue.add(track)

    if (!player.playing && !player.paused) {
      await player.play()
    }

    await interaction.editReply(`Queued **${track.info.title}** by **${track.info.author}**`)
  },
}
