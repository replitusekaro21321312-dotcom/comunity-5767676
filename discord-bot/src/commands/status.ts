import { ActivityType, ChatInputCommandInteraction, Colors, EmbedBuilder, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { client } from "../client.js";

export const data = new SlashCommandBuilder()
  .setName("status").setDescription("Set the bot's activity status")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addStringOption((o) => o.setName("type").setDescription("The activity type").setRequired(true)
    .addChoices({ name: "Playing", value: "playing" }, { name: "Watching", value: "watching" }, { name: "Listening", value: "listening" }, { name: "Competing", value: "competing" }, { name: "Clear", value: "clear" }))
  .addStringOption((o) => o.setName("text").setDescription("The status text (not needed for Clear)").setRequired(false));

export async function execute(interaction: ChatInputCommandInteraction) {
  const type = interaction.options.getString("type", true);
  const text = interaction.options.getString("text");
  if (type === "clear") { client.user?.setPresence({ activities: [] }); await interaction.reply({ embeds: [new EmbedBuilder().setColor(Colors.Green).setDescription("✅ Bot status cleared.")], ephemeral: true }); return; }
  if (!text) { await interaction.reply({ content: "❌ Please provide a status text.", ephemeral: true }); return; }
  const activityMap: Record<string, ActivityType> = { playing: ActivityType.Playing, watching: ActivityType.Watching, listening: ActivityType.Listening, competing: ActivityType.Competing };
  const labelMap: Record<string, string> = { playing: "Playing", watching: "Watching", listening: "Listening to", competing: "Competing in" };
  client.user?.setActivity(text, { type: activityMap[type]! });
  await interaction.reply({ embeds: [new EmbedBuilder().setColor(Colors.Green).setTitle("✅ Bot Status Updated").setDescription(`**${labelMap[type]}:** ${text}`)], ephemeral: true });
}
