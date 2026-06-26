import { ActionRowBuilder, ButtonBuilder, ButtonStyle, ChatInputCommandInteraction, Colors, EmbedBuilder, PermissionFlagsBits, SlashCommandBuilder, TextChannel } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("ticketsetup").setDescription("Set up the ticket panel embed in this channel")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

export async function execute(interaction: ChatInputCommandInteraction) {
  const embed = new EmbedBuilder().setTitle("🎫 Support Tickets").setColor(Colors.Blurple)
    .setDescription("Need help? Click the appropriate button below.\n\n**📋 Report** — Report a player\n**🏆 Prize Claim** — Claim your prize\n**🤝 Partnership** — Apply for a partnership")
    .setFooter({ text: "One ticket per request please." }).setTimestamp();
  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId("ticket_report").setLabel("Report").setEmoji("📋").setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId("ticket_prize").setLabel("Prize Claim").setEmoji("🏆").setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId("ticket_partnership").setLabel("Partnership").setEmoji("🤝").setStyle(ButtonStyle.Primary),
  );
  const channel = interaction.channel as TextChannel;
  await channel.send({ embeds: [embed], components: [row] });
  await interaction.reply({ content: "✅ Ticket panel set up!", ephemeral: true });
}
