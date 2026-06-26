import { ChatInputCommandInteraction, GuildMember, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("kick").setDescription("Kick a user from the server")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addUserOption((o) => o.setName("user").setDescription("The user to kick").setRequired(true))
  .addStringOption((o) => o.setName("reason").setDescription("Reason for the kick").setRequired(false));

export async function execute(interaction: ChatInputCommandInteraction) {
  const target = interaction.options.getMember("user") as GuildMember | null;
  const reason = interaction.options.getString("reason") ?? "No reason provided";
  if (!target) { await interaction.reply({ content: "❌ User not found.", ephemeral: true }); return; }
  if (!target.kickable) { await interaction.reply({ content: "❌ I cannot kick this user.", ephemeral: true }); return; }
  await target.kick(reason);
  await interaction.reply({ content: `✅ **${target.user.tag}** has been kicked.\n**Reason:** ${reason}` });
}
