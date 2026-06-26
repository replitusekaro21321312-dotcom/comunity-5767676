import { ChatInputCommandInteraction, Colors, EmbedBuilder, PermissionFlagsBits, SlashCommandBuilder, TextChannel } from "discord.js";
import { db, guildSettingsTable } from "../db.js";

export const data = new SlashCommandBuilder()
  .setName("setwelcome").setDescription("Set the channel where welcome messages are sent")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addChannelOption((o) => o.setName("channel").setDescription("The channel to send welcome messages in").setRequired(true));

export async function execute(interaction: ChatInputCommandInteraction) {
  const channel = interaction.options.getChannel("channel", true) as TextChannel;
  if (!channel.isTextBased()) { await interaction.reply({ content: "❌ Please select a text channel.", ephemeral: true }); return; }
  await db.insert(guildSettingsTable).values({ guildId: interaction.guildId!, welcomeChannelId: channel.id })
    .onConflictDoUpdate({ target: guildSettingsTable.guildId, set: { welcomeChannelId: channel.id } });
  await interaction.reply({ embeds: [new EmbedBuilder().setColor(Colors.Green).setTitle("✅ Welcome Channel Set").setDescription(`Welcome messages will now be sent in <#${channel.id}>.`).setTimestamp()], ephemeral: true });
}
