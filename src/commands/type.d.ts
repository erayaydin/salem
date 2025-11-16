import { ChatInputCommandInteraction, Collection } from 'discord.js'
import { LavalinkManager } from 'lavalink-client'
import { SlashCommandOptionsOnlyBuilder } from '@discordjs/builders'

export interface Command {
  data: SlashCommandOptionsOnlyBuilder
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>
}

declare module 'discord.js' {
  interface Client {
    commands: Collection<string, Command> | undefined
    lavalink: LavalinkManager | null
  }
}
