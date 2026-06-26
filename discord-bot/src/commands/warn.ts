import { ChatInputCommandInteraction, Colors, EmbedBuilder, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { db, warningsTable } from "../db.js";

export const data = new SlashCommandBuilder()
  .setName("warn").setDescription("Warn a user and notify them via DM")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addUserOption((o) => o.setName("user").setDescription("The user to warn").setRequired(true))
  .addStringOption((o) => o.setName("reason").setDescription("Reason for the warning").setRequired(true));

export async function execute(interaction: ChatInputCommandInteraction) {
  const target = interaction.options.getUser("user", true);
  const reason = interaction.options.getString("reason", true);
  if (target.bot) { await interaction.reply({ content: "❌ You cannot warn a bot.", ephemeral: true }); return; }
  await interaction.deferReply();
  await db.insert(warningsTable).values({ guildId: interaction.guildId!, userId: target.id, userTag: target.tag, moderatorId: interaction.user.id, moderatorTag: interaction.user.tag, reason });
  const dmEmbed = new EmbedBuilder().setTitle("⚠️ You have been warned").setColor(Colors.Yellow)
    .addFields({ name: "Server", value: interaction.guild?.name ?? "Unknown", inline: true }, { name: "Warned by", value: interaction.user.tag, inline: true }, { name: "Reason", value: reason })
    .setFooter({ text: "Please follow the server rules to avoid further action." }).setTimestamp();
  let dmSent = true;
  try { await target.send({ embeds: [dmEmbed] }); } catch { dmSent = false; }
  const confirmEmbed = new EmbedBuilder().setColor(Colors.Yellow).setTitle("⚠️ Warning Issued")
    .addFields({ name: "User", value: `${target.tag} (<@${target.id}>)`, inline: true }, { name: "Moderator", value: `<@${interaction.user.id}>`, inline: true }, { name: "Reason", value: reason }, { name: "DM Sent", value: dmSent ? "✅ Yes" : "❌ No (DMs disabled)", inline: true })
    .setTimestamp();
  await interaction.editReply({ embeds: [confirmEmbed] });
}
