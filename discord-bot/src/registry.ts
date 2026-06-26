import { ChatInputCommandInteraction, Collection, SlashCommandOptionsOnlyBuilder } from "discord.js";
import * as ban from "./commands/ban.js";
import * as kick from "./commands/kick.js";
import * as mute from "./commands/mute.js";
import * as purge from "./commands/purge.js";
import * as dm from "./commands/dm.js";
import * as message from "./commands/message.js";
import * as giveaway from "./commands/giveaway.js";
import * as ticketsetup from "./commands/ticketsetup.js";
import * as reroll from "./commands/reroll.js";
import * as warn from "./commands/warn.js";
import * as warnings from "./commands/warnings.js";
import * as setwelcome from "./commands/setwelcome.js";
import * as status from "./commands/status.js";

interface Command {
  data: SlashCommandOptionsOnlyBuilder;
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
}

const allCommands: Command[] = [
  ban, kick, mute, purge, dm, message, giveaway, ticketsetup,
  reroll, warn, warnings, setwelcome, status,
];

export const commands = new Collection<string, Command>();
for (const cmd of allCommands) commands.set(cmd.data.name, cmd);

export const commandsJSON = allCommands.map((cmd) => cmd.data.toJSON());
