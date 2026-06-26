import { Interaction, PermissionFlagsBits } from "discord.js";
import { commands } from "../registry.js";
import { handleCloseButton, handleTicketButton, handleTicketModal } from "./ticketHandler.js";

export async function handleInteraction(interaction: Interaction) {
  try {
    if (interaction.isChatInputCommand()) {
      const command = commands.get(interaction.commandName);
      if (!command) return;

      if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
        await interaction.reply({
          content: "❌ You need **Administrator** permissions to use this command.",
          ephemeral: true,
        });
        return;
      }

      await command.execute(interaction);
    } else if (interaction.isButton()) {
      if (interaction.customId.startsWith("ticket_close_")) {
        await handleCloseButton(interaction);
      } else if (interaction.customId.startsWith("ticket_")) {
        await handleTicketButton(interaction);
      }
    } else if (interaction.isModalSubmit()) {
      if (interaction.customId.startsWith("modal_")) {
        await handleTicketModal(interaction);
      }
    }
  } catch (err) {
    console.error("Interaction error:", err);
    try {
      const reply = { content: "❌ An error occurred.", ephemeral: true };
      if (interaction.isRepliable()) {
        if ("deferred" in interaction && (interaction.deferred || interaction.replied)) {
          await interaction.editReply(reply);
        } else {
          await interaction.reply(reply);
        }
      }
    } catch { /* ignore */ }
  }
}
