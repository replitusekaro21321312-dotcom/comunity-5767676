import { ChatInputCommandInteraction, Colors, EmbedBuilder, Message, PermissionFlagsBits, SlashCommandBuilder, TextChannel } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("giveaway").setDescription("Host a giveaway in the current channel")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addIntegerOption((o) => o.setName("duration").setDescription("Duration in seconds (e.g. 60 = 1 minute)").setRequired(true).setMinValue(10).setMaxValue(2592000))
  .addStringOption((o) => o.setName("prize").setDescription("What are you giving away?").setRequired(true))
  .addIntegerOption((o) => o.setName("winners").setDescription("Number of winners").setRequired(true).setMinValue(1).setMaxValue(20));

export async function execute(interaction: ChatInputCommandInteraction) {
  const durationSecs = interaction.options.getInteger("duration", true);
  const prize = interaction.options.getString("prize", true);
  const winnersCount = interaction.options.getInteger("winners", true);
  const durationMs = durationSecs * 1000;
  const endsAt = new Date(Date.now() + durationMs);

  const embed = new EmbedBuilder().setTitle("🎉 GIVEAWAY 🎉").setColor(Colors.Gold)
    .setDescription(`**Prize:** ${prize}\n\nReact with 🎉 to enter!\n\n**Winners:** ${winnersCount}\n**Ends:** <t:${Math.floor(endsAt.getTime() / 1000)}:R>`)
    .setFooter({ text: `Hosted by ${interaction.user.tag}` }).setTimestamp(endsAt);

  await interaction.reply({ content: "✅ Giveaway started!", ephemeral: true });
  const channel = interaction.channel as TextChannel;
  const msg = await channel.send({ embeds: [embed] });
  await msg.react("🎉");
  setTimeout(() => endGiveaway(msg, prize, winnersCount, interaction.user.tag), durationMs);
}

async function endGiveaway(msg: Message, prize: string, winnersCount: number, host: string) {
  try {
    const channel = msg.channel as TextChannel;
    const reaction = msg.reactions.cache.get("🎉");
    const endEmbed = new EmbedBuilder().setTitle("🎉 GIVEAWAY ENDED 🎉").setColor(Colors.Red).setFooter({ text: `Hosted by ${host}` }).setTimestamp();
    if (!reaction) { endEmbed.setDescription(`**Prize:** ${prize}\n\nNo valid entries!`); await msg.edit({ embeds: [endEmbed] }); return; }
    const users = await reaction.users.fetch();
    const eligible = users.filter((u) => !u.bot);
    if (!eligible.size) { endEmbed.setDescription(`**Prize:** ${prize}\n\nNo valid entries!`); await msg.edit({ embeds: [endEmbed] }); await channel.send("No valid entries."); return; }
    const winners = [...eligible.values()].sort(() => Math.random() - 0.5).slice(0, Math.min(winnersCount, eligible.size));
    const mentions = winners.map((u) => `<@${u.id}>`).join(", ");
    endEmbed.setDescription(`**Prize:** ${prize}\n\n**Winner(s):** ${mentions}`);
    await msg.edit({ embeds: [endEmbed] });
    await channel.send(`🎉 Congratulations ${mentions}! You won **${prize}**!\n> [Jump to giveaway](${msg.url})`);
  } catch (err) { console.error("Giveaway end error:", err); }
}
