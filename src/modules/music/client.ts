import { LavalinkManager, Player } from 'lavalink-client'
import type { Client, User } from 'discord.js'
import { sendLog } from '../logging/index.js'

let manager: LavalinkManager | null = null

const AUTO_LEAVE_DELAY_MS = 60_000
const autoLeaveTimeouts = new Map<string, NodeJS.Timeout>()

function scheduleAutoLeave(player: Player, client: Client, logChannelId?: string) {
  const guildId = player.guildId

  const existing = autoLeaveTimeouts.get(guildId)
  if (existing) clearTimeout(existing)

  const timeout = setTimeout(async () => {
    autoLeaveTimeouts.delete(guildId)

    if (logChannelId) {
      await sendLog(client, logChannelId, {
        title: '👋 Leaving voice channel (queue ended)',
        description: 'The music queue was empty for a while, so I left the voice channel.',
      })
    }

    try {
      await player.destroy()
    } catch (err) {
      console.error('[Music] Error in auto-leave timeout:', err)
    }
  }, AUTO_LEAVE_DELAY_MS)

  autoLeaveTimeouts.set(guildId, timeout)
}

function clearAutoLeave(guildId: string) {
  const existing = autoLeaveTimeouts.get(guildId)

  if (!existing) return

  clearTimeout(existing)
  autoLeaveTimeouts.delete(guildId)
}

export function createLavalinkManager(
  client: Client,
  appId: string,
  host: string,
  port: number,
  authorization: string,
  secure: boolean = false,
  logChannelId?: string,
) {
  if (manager) return manager

  manager = new LavalinkManager({
    nodes: [
      {
        id: 'main',
        host,
        port,
        authorization,
        secure,
      },
    ],
    sendToShard: (guildId, payload) => {
      const guild = client.guilds.cache.get(guildId)
      guild?.shard.send(payload)
    },
    autoSkip: true,
    client: {
      id: appId,
      username: client.user?.username ?? 'Bot',
    },
  })

  manager.nodeManager.on('create', (node) => {
    console.log(`[Lavalink] Node ${node.id} connected`)
  })

  manager.nodeManager.on('connect', (node) => {
    console.log(`[Lavalink] Node ${node.id} connected`)
  })

  manager.nodeManager.on('disconnect', (node) => {
    console.log(`[Lavalink] Node ${node.id} disconnected`)
  })

  manager.nodeManager.on('error', (node, error) => {
    console.error(`[Lavalink] Node ${node.id} error:`, error)
  })

  manager.on('trackStart', (player, track) => {
    if (!track) return

    clearAutoLeave(player.guildId)

    console.log(`[Lavalink] Track start in guild ${player.guildId}: ${track.info.title}`)

    const requester = track.requester as User
    const requestedByName = requester.username ?? requester.tag ?? requester.id ?? 'Unknown'

    if (logChannelId) {
      void sendLog(client, logChannelId, {
        title: '🎵 Now Playing',
        fields: [
          { name: 'Title', value: track.info.title || 'Unknown' },
          { name: 'Author', value: track.info.author || 'Unknown', inline: true },
          {
            name: 'Requested by',
            value: requestedByName,
            inline: true,
          },
        ],
      })
    }
  })

  manager.on('trackEnd', (player, track) => {
    console.log(`[Lavalink] Track end in guild ${player.guildId}: ${track?.info.title}`)
  })

  manager.on('queueEnd', (player) => {
    // TODO: update latest /nowplaying embed to show track ended
    console.log(`[Lavalink] Queue ended in guild ${player.guildId}`)

    if (logChannelId) {
      void sendLog(client, logChannelId, {
        title: '✅ Queue finished',
        description: `There are no more tracks in the queue. I will leave the voice channel in ${
          AUTO_LEAVE_DELAY_MS / 1000
        } seconds if no new track is added.`,
      })
    }

    scheduleAutoLeave(player, client, logChannelId)
  })

  client.lavalink = manager

  return manager
}
