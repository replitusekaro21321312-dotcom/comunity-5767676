import { ChatInputCommandInteraction, Colors, EmbedBuilder, PermissionFlagsBits, SlashCommandBuilder, TextChannel } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("reroll").setDescription("Reroll winners for an existing giveaway")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addStringOption((o) => o.setName("message_id").setDescription("The ID of the giveaway message").setRequired(true))
  .addIntegerOption((o) => o.setName("winners").setDescription("Number of new winners (default: 1)").setRequired(false).setMinValue(1).setMaxValue(20));

export async function execute(interaction: ChatInputCommandInteraction) {
  const messageId = interaction.options.getString("message_id", true);
  const winnersCount = interaction.options.getInteger("winners") ?? 1;
  const channel = interaction.channel as TextChannel;
  await interaction.deferReply({ ephemeral: true });
  let giveawayMsg;
  try { giveawayMsg = await channel.messages.fetch(messageId); } catch { await interaction.editReply({ content: "❌ Could not find that message in this channel." }); return; }
  const reaction = giveawayMsg.reactions.cache.get("🎉");
  if (!reaction) { await interaction.editReply({ content: "❌ No 🎉 reactions found." }); return; }
  const users = await reaction.users.fetch();
  const eligible = users.filter((u) => !u.bot);
  if (!eligible.size) { await interaction.editReply({ content: "❌ No valid entries to reroll from." }); return; }
  const winners = [...eligible.values()].sort(() => Math.random() - 0.5).slice(0, Math.min(winnersCount, eligible.size));
  const mentions = winners.map((u) => `<@${u.id}>`).join(", ");
  const embed = new EmbedBuilder().setTitle("🔁 Giveaway Rerolled!").setColor(Colors.Purple)
    .setDescription(`**New winner(s):** ${mentions}`).setFooter({ text: `Rerolled by ${interaction.user.tag}` }).setTimestamp();
  await channel.send({ content: `🎉 Congratulations ${mentions}! You are the new winner(s)!\n> [Jump to giveaway](${giveawayMsg.url})`, embeds: [embed] });
  await interaction.editReply({ content: "✅ Rerolled successfully!" });
}
