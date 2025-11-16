import { Events, type Client } from 'discord.js'
import { formatDiscordTime, sendLog } from '../modules/logging/index.js'

export function registerMemberLoggingEvents(client: Client, logChannelId: string) {
  client.on(Events.GuildMemberAdd, async (member) => {
    await sendLog(client, logChannelId, {
      title: '✅ Member joined',
      fields: [
        {
          name: 'User',
          value: `${member.user.tag} (${member.id})`,
        },
        {
          name: 'Account created',
          value: formatDiscordTime(member.user.createdAt),
        },
      ],
    })
  })

  client.on(Events.GuildMemberRemove, async (member) => {
    await sendLog(client, logChannelId, {
      title: '🚪 Member left',
      fields: [
        {
          name: 'User',
          value: member.user ? `${member.user.tag} (${member.id})` : `Unknown (${member.id})`,
        },
        {
          name: 'Joined at',
          value: member.joinedAt ? formatDiscordTime(member.joinedAt) : 'Unknown',
        },
      ],
    })
  })
}
