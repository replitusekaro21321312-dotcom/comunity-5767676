import { ChatInputCommandInteraction, PermissionFlagsBits, SlashCommandBuilder, TextChannel } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("purge").setDescription("Bulk delete messages in this channel")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addIntegerOption((o) => o.setName("count").setDescription("Number of messages (1–500)").setRequired(true).setMinValue(1).setMaxValue(500));

export async function execute(interaction: ChatInputCommandInteraction) {
  const count = interaction.options.getInteger("count", true);
  const channel = interaction.channel as TextChannel;
  await interaction.deferReply({ ephemeral: true });
  let deleted = 0, remaining = count;
  const twoWeeksAgo = Date.now() - 14 * 24 * 60 * 60 * 1000;
  while (remaining > 0) {
    const msgs = await channel.messages.fetch({ limit: Math.min(remaining, 100) });
    if (!msgs.size) break;
    const bulkable = msgs.filter((m) => m.createdTimestamp > twoWeeksAgo);
    if (!bulkable.size) break;
    const result = await channel.bulkDelete(bulkable, true);
    deleted += result.size; remaining -= result.size;
    if (result.size < Math.min(remaining + result.size, 100)) break;
  }
  await interaction.editReply({ content: `✅ Deleted **${deleted}** messages.` });
}
