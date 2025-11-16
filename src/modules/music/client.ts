import { LavalinkManager } from 'lavalink-client'
import type { Client } from 'discord.js'

let manager: LavalinkManager | null = null

export function createLavalinkManager(
  client: Client,
  appId: string,
  host: string,
  port: number,
  authorization: string,
  secure: boolean = false,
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
    console.log(`[Lavalink] Track start in guild ${player.guildId}: ${track?.info.title}`)
  })

  manager.on('trackEnd', (player, track) => {
    console.log(`[Lavalink] Track end in guild ${player.guildId}: ${track?.info.title}`)
  })

  client.lavalink = manager

  return manager
}
