import { ChatInputCommandInteraction, PermissionFlagsBits, SlashCommandBuilder, TextChannel } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("message").setDescription("Send an announcement to a channel")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addChannelOption((o) => o.setName("channel").setDescription("The channel").setRequired(true))
  .addStringOption((o) => o.setName("content").setDescription("The message content").setRequired(true));

export async function execute(interaction: ChatInputCommandInteraction) {
  const channel = interaction.options.getChannel("channel", true) as TextChannel;
  const content = interaction.options.getString("content", true);
  if (!channel.isTextBased()) { await interaction.reply({ content: "❌ Not a text channel.", ephemeral: true }); return; }
  try {
    await channel.send(content);
    await interaction.reply({ content: `✅ Message sent in <#${channel.id}>.`, ephemeral: true });
  } catch {
    await interaction.reply({ content: `❌ Failed to send message in <#${channel.id}>.`, ephemeral: true });
  }
}
