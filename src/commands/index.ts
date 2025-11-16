import {
  ChatInputCommandInteraction,
  REST,
  SlashCommandBuilder,
  Routes,
  Client,
  Collection,
} from 'discord.js'
import { pingCommand } from './ping.js'
import { playCommand } from './play.js'
import { skipCommand } from './skip.js'
import { stopCommand } from './stop.js'
import { nowPlayingCommand } from './nowPlaying.js'
import { queueCommand } from './queue.js'
import { leaveCommand } from './leave.js'
import { pauseCommand } from './pause.js'
import { resumeCommand } from './resume.js'

export interface Command {
  data: SlashCommandBuilder
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>
}

const allCommands: Command[] = [
  pingCommand,
  playCommand,
  skipCommand,
  stopCommand,
  nowPlayingCommand,
  queueCommand,
  leaveCommand,
  pauseCommand,
  resumeCommand,
]

export async function registerSlashCommands(token: string, appId: string, guildId: string) {
  const rest = new REST({ version: '10' }).setToken(token)

  await rest.put(Routes.applicationGuildCommands(appId, guildId), {
    body: allCommands.map((c) => c.data.toJSON()),
  })

  console.log(`✅ Registered ${allCommands.length} slash command(s) in guild ${guildId}`)
}

export function attachCommandsToClient(client: Client) {
  const commands = new Collection<string, Command>()
  for (const cmd of allCommands) {
    commands.set(cmd.data.name, cmd)
  }

  client.commands = commands
}
