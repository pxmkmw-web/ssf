const { Client, GatewayIntentBits, Partials } = require('discord.js');
const config = require('./config');
const { connectDatabase } = require('./database/connect');
const { loadCommands } = require('./handlers/commandHandler');
const { loadEvents } = require('./handlers/eventHandler');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.GuildMessageReactions,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction],
});

// Simple in-memory snipe store: channelId -> { content, author, timestamp }
client.snipes = new Map();

async function main() {
  await connectDatabase();
  loadCommands(client);
  loadEvents(client);
  await client.login(config.token);
}

main().catch((err) => {
  console.error('[Kyro] Fatal startup error:', err);
  process.exit(1);
});
