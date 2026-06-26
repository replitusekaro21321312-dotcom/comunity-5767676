import { Colors, EmbedBuilder, GuildMember, TextChannel } from "discord.js";
import { db, guildSettingsTable } from "../db.js";
import { eq } from "drizzle-orm";

export async function handleGuildMemberAdd(member: GuildMember) {
  const { guild, user } = member;

  const [settings] = await db
    .select()
    .from(guildSettingsTable)
    .where(eq(guildSettingsTable.guildId, guild.id));

  if (!settings?.welcomeChannelId) return;

  const channel = guild.channels.cache.get(settings.welcomeChannelId) as TextChannel | undefined;
  if (!channel?.isTextBased()) return;

  const memberCount = guild.memberCount;

  const embed = new EmbedBuilder()
    .setColor(Colors.Blue)
    .setTitle(`🎉 Welcome to ${guild.name}!`)
    .setThumbnail(user.displayAvatarURL({ size: 256 }))
    .setDescription(
      `🎉 **Welcome to Mineville Zeqa Community, <@${user.id}>!** 🎉\n\n` +
      `We're glad to have you here! 💙\n\n` +
      `🏆 **What we offer:**\n` +
      `🎁 Exciting Giveaways\n` +
      `🎮 Competitive Tournaments\n` +
      `🤝 Friendly Community\n` +
      `🎉 Fun Events & Activities\n\n` +
      `📜 Please read the <#1519967637675970670> before chatting.\n` +
      `💬 Introduce yourself and enjoy your stay!\n\n` +
      `We hope you have an amazing time in **Mineville Zeqa Community**. Good luck in tournaments and giveaways! 🍀\n\n` +
      `**Member Count:** ${memberCount}`,
    )
    .setFooter({ text: `Member #${memberCount}` })
    .setTimestamp();

  await channel.send({ content: `<@${user.id}>`, embeds: [embed] });
}
