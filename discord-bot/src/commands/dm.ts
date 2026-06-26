import { ChatInputCommandInteraction, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("dm").setDescription("Send a DM to a user via the bot")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addUserOption((o) => o.setName("user").setDescription("The user to DM").setRequired(true))
  .addStringOption((o) => o.setName("message").setDescription("The message to send").setRequired(true));

export async function execute(interaction: ChatInputCommandInteraction) {
  const target = interaction.options.getUser("user", true);
  const message = interaction.options.getString("message", true);
  try {
    await target.send(message);
    await interaction.reply({ content: `✅ DM sent to **${target.tag}**.`, ephemeral: true });
  } catch {
    await interaction.reply({ content: `❌ Could not DM **${target.tag}** (DMs may be disabled).`, ephemeral: true });
  }
}
