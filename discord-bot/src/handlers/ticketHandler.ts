import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonInteraction,
  ButtonStyle,
  ChannelType,
  Colors,
  EmbedBuilder,
  ModalBuilder,
  ModalSubmitInteraction,
  OverwriteType,
  PermissionFlagsBits,
  TextChannel,
  TextInputBuilder,
  TextInputStyle,
} from "discord.js";

export async function handleCloseButton(interaction: ButtonInteraction) {
  const { guild, user, channel } = interaction;
  if (!guild || !channel) return;

  const isAdmin = interaction.memberPermissions?.has(PermissionFlagsBits.Administrator);
  const ticketOwnerId = interaction.customId.replace("ticket_close_", "");
  const isOwner = user.id === ticketOwnerId;

  if (!isAdmin && !isOwner) {
    await interaction.reply({ content: "❌ Only the ticket owner or an Administrator can close this ticket.", ephemeral: true });
    return;
  }

  await interaction.reply({ content: "🔒 Closing ticket in 3 seconds..." });
  setTimeout(async () => {
    try { await (channel as TextChannel).delete("Ticket closed"); } catch { /* already gone */ }
  }, 3000);
}

export async function handleTicketButton(interaction: ButtonInteraction) {
  const { customId, guild } = interaction;
  if (!guild) return;

  if (customId === "ticket_report") {
    const modal = new ModalBuilder().setCustomId("modal_report").setTitle("Player Report");
    modal.addComponents(
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder().setCustomId("report_ign").setLabel("Player IGN (to report)").setStyle(TextInputStyle.Short).setRequired(true),
      ),
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder().setCustomId("report_reason").setLabel("What are you reporting them for?").setStyle(TextInputStyle.Paragraph).setRequired(true),
      ),
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder().setCustomId("report_discord").setLabel("Your Discord Username").setStyle(TextInputStyle.Short).setRequired(true),
      ),
    );
    await interaction.showModal(modal);
  } else if (customId === "ticket_prize") {
    const modal = new ModalBuilder().setCustomId("modal_prize").setTitle("Prize Claim");
    modal.addComponents(
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder().setCustomId("prize_name").setLabel("What did you win?").setStyle(TextInputStyle.Short).setRequired(true),
      ),
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder().setCustomId("prize_ign").setLabel("Your In-Game Name (IGN)").setStyle(TextInputStyle.Short).setRequired(true),
      ),
    );
    await interaction.showModal(modal);
  } else if (customId === "ticket_partnership") {
    const modal = new ModalBuilder().setCustomId("modal_partnership").setTitle("Partnership Application");
    modal.addComponents(
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder().setCustomId("partner_link").setLabel("Your Server Invite Link").setStyle(TextInputStyle.Short).setRequired(true),
      ),
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder().setCustomId("partner_members").setLabel("How many members does your server have?").setStyle(TextInputStyle.Short).setRequired(true),
      ),
    );
    await interaction.showModal(modal);
  }
}

export async function handleTicketModal(interaction: ModalSubmitInteraction) {
  const { customId, guild, user } = interaction;
  if (!guild) return;

  await interaction.deferReply({ ephemeral: true });

  let ticketType = "";
  let embed: EmbedBuilder;

  if (customId === "modal_report") {
    ticketType = "report";
    const ign = interaction.fields.getTextInputValue("report_ign");
    const reason = interaction.fields.getTextInputValue("report_reason");
    const discord = interaction.fields.getTextInputValue("report_discord");
    embed = new EmbedBuilder().setTitle("📋 Player Report").setColor(Colors.Red)
      .addFields(
        { name: "Reported Player IGN", value: ign, inline: true },
        { name: "Reporter Discord", value: discord, inline: true },
        { name: "Reason", value: reason },
        { name: "Submitted by", value: `<@${user.id}>`, inline: true },
      ).setTimestamp();
  } else if (customId === "modal_prize") {
    ticketType = "prize";
    const prize = interaction.fields.getTextInputValue("prize_name");
    const ign = interaction.fields.getTextInputValue("prize_ign");
    embed = new EmbedBuilder().setTitle("🏆 Prize Claim").setColor(Colors.Gold)
      .addFields(
        { name: "Prize Won", value: prize, inline: true },
        { name: "IGN", value: ign, inline: true },
        { name: "Submitted by", value: `<@${user.id}>`, inline: true },
      ).setTimestamp();
  } else if (customId === "modal_partnership") {
    ticketType = "partner";
    const link = interaction.fields.getTextInputValue("partner_link");
    const members = interaction.fields.getTextInputValue("partner_members");
    embed = new EmbedBuilder().setTitle("🤝 Partnership Application").setColor(Colors.Blue)
      .addFields(
        { name: "Server Link", value: link, inline: true },
        { name: "Member Count", value: members, inline: true },
        { name: "Submitted by", value: `<@${user.id}>`, inline: true },
      ).setTimestamp();
  } else {
    await interaction.editReply({ content: "❌ Unknown ticket type." });
    return;
  }

  const channelName = `${ticketType}-${user.username}`.toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 100);

  try {
    const existing = guild.channels.cache.find((c) => c.name === channelName && c.isTextBased());
    if (existing) {
      await interaction.editReply({ content: `❌ You already have an open ticket: <#${existing.id}>` });
      return;
    }

    const adminRole = guild.roles.cache.find((r) => r.permissions.has(PermissionFlagsBits.Administrator) && !r.managed);

    const ticketChannel = await guild.channels.create({
      name: channelName,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        { id: guild.roles.everyone, deny: [PermissionFlagsBits.ViewChannel], type: OverwriteType.Role },
        { id: user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages], type: OverwriteType.Member },
        ...(adminRole ? [{ id: adminRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages], type: OverwriteType.Role }] : []),
      ],
    });

    const closeRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId(`ticket_close_${user.id}`).setLabel("Close Ticket").setEmoji("🔒").setStyle(ButtonStyle.Danger),
    );

    await ticketChannel.send({
      content: `<@${user.id}>${adminRole ? ` | <@&${adminRole.id}>` : ""} — new ticket opened.`,
      embeds: [embed!],
      components: [closeRow],
    });

    await interaction.editReply({ content: `✅ Your ticket has been created: <#${ticketChannel.id}>` });
  } catch (err) {
    console.error("Ticket creation error:", err);
    await interaction.editReply({ content: "❌ Failed to create a ticket channel. Check my permissions." });
  }
}
