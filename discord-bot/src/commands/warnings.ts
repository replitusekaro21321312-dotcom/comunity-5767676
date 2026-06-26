import { ChatInputCommandInteraction, Colors, EmbedBuilder, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { db, warningsTable } from "../db.js";
import { and, desc, eq } from "drizzle-orm";

export const data = new SlashCommandBuilder()
  .setName("warnings").setDescription("View all warnings for a user")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addUserOption((o) => o.setName("user").setDescription("The user to look up").setRequired(true));

export async function execute(interaction: ChatInputCommandInteraction) {
  const target = interaction.options.getUser("user", true);
  await interaction.deferReply({ ephemeral: true });
  const records = await db.select().from(warningsTable).where(and(eq(warningsTable.guildId, interaction.guildId!), eq(warningsTable.userId, target.id))).orderBy(desc(warningsTable.createdAt));
  if (!records.length) { await interaction.editReply({ content: `✅ **${target.tag}** has no warnings.` }); return; }
  const embed = new EmbedBuilder().setTitle(`⚠️ Warnings for ${target.tag}`).setColor(Colors.Yellow)
    .setThumbnail(target.displayAvatarURL()).setFooter({ text: `Total: ${records.length} warning${records.length === 1 ? "" : "s"}` }).setTimestamp();
  embed.addFields(records.slice(0, 10).map((w, i) => ({ name: `#${i + 1} — <t:${Math.floor(w.createdAt.getTime() / 1000)}:d>`, value: `**Reason:** ${w.reason}\n**By:** ${w.moderatorTag}` })));
  if (records.length > 10) embed.setDescription(`Showing 10 most recent of **${records.length}** total.`);
  await interaction.editReply({ embeds: [embed] });
}
