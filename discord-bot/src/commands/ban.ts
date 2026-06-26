import { ChatInputCommandInteraction, GuildMember, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("ban").setDescription("Ban a user from the server")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addUserOption((o) => o.setName("user").setDescription("The user to ban").setRequired(true))
  .addStringOption((o) => o.setName("reason").setDescription("Reason for the ban").setRequired(false));

export async function execute(interaction: ChatInputCommandInteraction) {
  const target = interaction.options.getMember("user") as GuildMember | null;
  const reason = interaction.options.getString("reason") ?? "No reason provided";
  if (!target) { await interaction.reply({ content: "❌ User not found.", ephemeral: true }); return; }
  if (!target.bannable) { await interaction.reply({ content: "❌ I cannot ban this user.", ephemeral: true }); return; }
  await target.ban({ reason });
  await interaction.reply({ content: `✅ **${target.user.tag}** has been banned.\n**Reason:** ${reason}` });
}
