import "dotenv/config";
import { REST, Routes } from "discord.js";
import { client } from "./client.js";
import { handleInteraction } from "./handlers/interactionCreate.js";
import { handleGuildMemberAdd } from "./handlers/guildMemberAdd.js";
import { commandsJSON } from "./registry.js";

const token = process.env.DISCORD_BOT_TOKEN;
const clientId = process.env.DISCORD_CLIENT_ID;

if (!token || !clientId) {
  throw new Error("DISCORD_BOT_TOKEN and DISCORD_CLIENT_ID must be set in your .env file.");
}

const rest = new REST().setToken(token);

console.log("Registering slash commands...");
await rest.put(Routes.applicationCommands(clientId), { body: commandsJSON });
console.log(`Registered ${commandsJSON.length} slash commands.`);

client.once("clientReady", (c) => {
  console.log(`Bot ready — logged in as ${c.user.tag}`);
});

client.on("interactionCreate", handleInteraction);
client.on("guildMemberAdd", handleGuildMemberAdd);

await client.login(token);
