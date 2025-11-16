import {
  ChatInputCommandInteraction,
  REST,
  SlashCommandBuilder,
  Routes,
  Client,
  Collection,
} from 'discord.js'
import { pingCommand } from './ping.js'
import { Env } from '../config/env.js'

export interface Command {
  data: SlashCommandBuilder
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>
}

const allCommands: Command[] = [pingCommand]

export async function registerSlashCommands(env: Env) {
  const rest = new REST({ version: '10' }).setToken(env.DISCORD_TOKEN)

  await rest.put(Routes.applicationGuildCommands(env.DISCORD_APP_ID, env.DISCORD_GUILD_ID), {
    body: allCommands.map((c) => c.data.toJSON()),
  })

  console.log(
    `✅ Registered ${allCommands.length} slash command(s) in guild ${env.DISCORD_GUILD_ID}`,
  )
}

export function attachCommandsToClient(client: Client) {
  const commands = new Collection<string, Command>()
  for (const cmd of allCommands) {
    commands.set(cmd.data.name, cmd)
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(client as any).commands = commands
}
