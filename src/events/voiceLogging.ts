import { Events, type Client, type VoiceState } from 'discord.js'
import { formatDiscordTime, sendLog } from '../modules/logging/index.js'

function formatChannelName(state: VoiceState) {
  const channel = state.channel
  if (!channel) return 'None'
  return `${channel.name} (${channel.id})`
}

function formatUserTag(state: VoiceState) {
  const user = state.member?.user
  if (!user) return `Unknown (${state.id})`
  return `${user.tag} (${user.id})`
}

export function registerVoiceLoggingEvents(client: Client, logChannelId: string) {
  client.on(Events.VoiceStateUpdate, async (oldState: VoiceState, newState: VoiceState) => {
    const user = newState.member?.user ?? oldState.member?.user
    if (!user) return
    if (user.bot) return

    const oldChannel = oldState.channel
    const newChannel = newState.channel

    if (!oldChannel && newChannel) {
      await sendLog(client, logChannelId, {
        title: '🎙️ User joined voice channel',
        fields: [
          { name: 'User', value: formatUserTag(newState) },
          { name: 'Channel', value: formatChannelName(newState) },
          {
            name: 'Joined at',
            value: formatDiscordTime(new Date()),
          },
        ],
      })
      return
    }

    if (oldChannel && !newChannel) {
      await sendLog(client, logChannelId, {
        title: '🔇 User left voice channel',
        fields: [
          { name: 'User', value: formatUserTag(oldState) },
          { name: 'Channel', value: formatChannelName(oldState) },
          {
            name: 'Left at',
            value: formatDiscordTime(new Date()),
          },
        ],
      })
      return
    }

    if (oldChannel && newChannel && oldChannel.id !== newChannel.id) {
      await sendLog(client, logChannelId, {
        title: '🔁 User moved voice channel',
        fields: [
          { name: 'User', value: formatUserTag(newState) },
          { name: 'From', value: `${oldChannel.name} (${oldChannel.id})` },
          { name: 'To', value: `${newChannel.name} (${newChannel.id})` },
          {
            name: 'Moved at',
            value: formatDiscordTime(new Date()),
          },
        ],
      })
      return
    }

    const changed: string[] = []

    if (oldState.selfMute !== newState.selfMute) {
      changed.push(`self mute: ${oldState.selfMute} → ${newState.selfMute}`)
    }
    if (oldState.selfDeaf !== newState.selfDeaf) {
      changed.push(`self deaf: ${oldState.selfDeaf} → ${newState.selfDeaf}`)
    }
    if (oldState.serverMute !== newState.serverMute) {
      changed.push(`server mute: ${oldState.serverMute} → ${newState.serverMute}`)
    }
    if (oldState.serverDeaf !== newState.serverDeaf) {
      changed.push(`server deaf: ${oldState.serverDeaf} → ${newState.serverDeaf}`)
    }
    if (oldState.streaming !== newState.streaming) {
      changed.push(`streaming: ${oldState.streaming} → ${newState.streaming}`)
    }
    if (oldState.selfVideo !== newState.selfVideo) {
      changed.push(`video: ${oldState.selfVideo} → ${newState.selfVideo}`)
    }

    if (changed.length > 0) {
      await sendLog(client, logChannelId, {
        title: '⚙️ Voice state updated',
        fields: [
          { name: 'User', value: formatUserTag(newState) },
          { name: 'Channel', value: formatChannelName(newState) },
          { name: 'Changes', value: changed.join('\n') },
          {
            name: 'At',
            value: formatDiscordTime(new Date()),
          },
        ],
      })
    }
  })
}
