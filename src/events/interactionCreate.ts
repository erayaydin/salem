import { Events, type Client, type Interaction } from 'discord.js'

export function registerInteractionCreateEvent(client: Client) {
  client.on(Events.InteractionCreate, async (interaction: Interaction) => {
    if (!interaction.isChatInputCommand()) return

    const commands = interaction.client.commands

    const command = commands?.get(interaction.commandName)

    if (!command) {
      await interaction.reply({
        content: 'Command not found.',
        ephemeral: true,
      })
      return
    }

    try {
      await command.execute(interaction)
    } catch (error) {
      console.error('Error while executing command:', error)

      if (interaction.deferred || interaction.replied) {
        await interaction.followUp({
          content: 'There was an error while executing this command.',
          ephemeral: true,
        })
      } else {
        await interaction.reply({
          content: 'There was an error while executing this command.',
          ephemeral: true,
        })
      }
    }
  })
}
