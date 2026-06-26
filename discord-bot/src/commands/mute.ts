import { ChatInputCommandInteraction, GuildMember, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";

function parseDuration(input: string): number | null {
  const match = input.match(/^(\d+)(s|m|h|d)$/i);
  if (!match) return null;
  const value = parseInt(match[1]!, 10);
  const multipliers: Record<string, number> = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return value * (multipliers[match[2]!.toLowerCase()] ?? 0);
}

export const data = new SlashCommandBuilder()
  .setName("mute").setDescription("Timeout (mute) a user")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addUserOption((o) => o.setName("user").setDescription("The user to mute").setRequired(true))
  .addStringOption((o) => o.setName("duration").setDescription("Duration e.g. 10m, 1h, 1d (max 28d)").setRequired(true))
  .addStringOption((o) => o.setName("reason").setDescription("Reason").setRequired(false));

export async function execute(interaction: ChatInputCommandInteraction) {
  const target = interaction.options.getMember("user") as GuildMember | null;
  const durationStr = interaction.options.getString("duration", true);
  const reason = interaction.options.getString("reason") ?? "No reason provided";
  if (!target) { await interaction.reply({ content: "❌ User not found.", ephemeral: true }); return; }
  const ms = parseDuration(durationStr);
  if (!ms) { await interaction.reply({ content: "❌ Invalid duration. Use: 10s, 5m, 2h, 1d", ephemeral: true }); return; }
  if (ms > 28 * 24 * 60 * 60 * 1000) { await interaction.reply({ content: "❌ Max duration is 28 days.", ephemeral: true }); return; }
  if (!target.moderatable) { await interaction.reply({ content: "❌ I cannot mute this user.", ephemeral: true }); return; }
  await target.timeout(ms, reason);
  await interaction.reply({ content: `🔇 **${target.user.tag}** muted for **${durationStr}**.\n**Reason:** ${reason}` });
}
