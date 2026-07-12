/**
 * Registers every prefix command as a slash command too, so people can use
 * either "/ban @user" or ".ban @user" - same command, same behavior.
 *
 * Because every existing command was written for prefix use (it reads
 * `args` and things like `message.mentions.users.first()`), each slash
 * command gets exactly ONE optional text option called "input" that you
 * fill in exactly like you would type the rest of a prefix command -
 * mentions and all. Example: for `.ban @user spamming`, the slash version
 * is `/ban input:@user spamming`.
 *
 * Usage:
 *   node src/deploy-commands.js            -> deploy globally (takes up to ~1h to show up everywhere)
 *   node src/deploy-commands.js --guild     -> deploy to GUILD_ID only (instant, good for testing)
 */
require('dotenv').config();
const { REST, Routes, SlashCommandBuilder } = require('discord.js');
const config = require('./config');
const { loadCommands } = require('./handlers/commandHandler');

const NAME_REGEX = /^[-_\p{L}\p{N}]{1,32}$/u;

function cleanDescription(raw) {
  let description = (raw || 'No description provided.').replace(/\s+/g, ' ').trim();
  if (!description) description = 'No description provided.';
  if (description.length > 100) description = description.slice(0, 99) + '…';
  return description;
}

function addInputOption(opt) {
  return opt
    .setName('input')
    .setDescription('Arguments, typed exactly like the prefix command (mentions included)')
    .setRequired(false);
}

/**
 * Discord caps how many top-level commands one app can register in a single
 * PUT (138 flat commands blew past it). The fix: group commands by category
 * into ONE top-level command with subcommands - e.g. "/economy balance",
 * "/economy pay" - instead of 138 separate top-level commands. This also
 * reads better in Discord's UI than a giant flat list.
 */
function buildSlashCommands(client) {
  const byCategory = new Map();
  const skipped = [];

  for (const command of client.commands.values()) {
    const name = command.name.toLowerCase();
    if (!NAME_REGEX.test(name)) {
      skipped.push(`${command.name} (name isn't valid for a slash command)`);
      continue;
    }
    const category = (command.category || 'misc').toLowerCase();
    if (!byCategory.has(category)) byCategory.set(category, []);
    byCategory.get(category).push(command);
  }

  const built = [];
  for (const [category, commands] of byCategory) {
    // A category with just one command becomes a plain top-level command -
    // no point wrapping ".automod" in a redundant "/automod automod".
    if (commands.length === 1) {
      const cmd = commands[0];
      const builder = new SlashCommandBuilder()
        .setName(cmd.name.toLowerCase())
        .setDescription(cleanDescription(cmd.description))
        .addStringOption(addInputOption);
      built.push(builder.toJSON());
      continue;
    }

    const builder = new SlashCommandBuilder()
      .setName(category)
      .setDescription(`${category[0].toUpperCase()}${category.slice(1)} commands`);

    for (const cmd of commands) {
      builder.addSubcommand((sub) =>
        sub
          .setName(cmd.name.toLowerCase())
          .setDescription(cleanDescription(cmd.description))
          .addStringOption(addInputOption)
      );
    }
    built.push(builder.toJSON());
  }

  return { built, skipped };
}

async function main() {
  if (!config.token) throw new Error('Missing DISCORD_TOKEN in your .env');
  if (!config.clientId) throw new Error('Missing CLIENT_ID in your .env');

  // Reuse the same directory-walking logic as the real bot so this never drifts
  // out of sync with what's actually loaded at runtime.
  const fakeClient = {};
  loadCommands(fakeClient);

  const { built, skipped } = buildSlashCommands(fakeClient);
  if (skipped.length) {
    console.warn(`[Kyro] Skipped ${skipped.length} command(s):\n - ${skipped.join('\n - ')}`);
  }

  const rest = new REST({ version: '10' }).setToken(config.token);
  const guildOnly = process.argv.includes('--guild');

  if (guildOnly) {
    if (!process.env.GUILD_ID) throw new Error('Pass --guild only with GUILD_ID set in your .env');
    await rest.put(Routes.applicationGuildCommands(config.clientId, process.env.GUILD_ID), { body: built });
    console.log(`[Kyro] Deployed ${built.length} top-level slash commands (grouped by category) to guild ${process.env.GUILD_ID} (instant).`);
  } else {
    await rest.put(Routes.applicationCommands(config.clientId), { body: built });
    console.log(`[Kyro] Deployed ${built.length} top-level slash commands (grouped by category) globally (can take up to ~1 hour to appear everywhere).`);
  }
}

main().catch((err) => {
  console.error('[Kyro] Failed to deploy slash commands:', err.message);
  if (err.rawError?.errors) {
    console.error('[Kyro] Details:', JSON.stringify(err.rawError.errors, null, 2));
  }
  process.exitCode = 1;
});
