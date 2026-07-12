const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');

// Keyed by userId -> pending wizard session context
const pendingWizards = new Map();

function startWizard(userId, context) {
  pendingWizards.set(userId, context);
}

function getWizard(userId) {
  return pendingWizards.get(userId);
}

function clearWizard(userId) {
  pendingWizards.delete(userId);
}

function buildStartButton() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('wizard:start').setLabel('Open Builder').setEmoji('🛠️').setStyle(ButtonStyle.Primary)
  );
}

function buildModalStep1(existing = {}) {
  return new ModalBuilder()
    .setCustomId('wizard:step1')
    .setTitle('Embed Builder (1/2)')
    .addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('content').setLabel('Message Before Embed').setStyle(TextInputStyle.Paragraph).setRequired(false).setValue(existing.content || '')
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('title').setLabel('Title').setStyle(TextInputStyle.Short).setRequired(false).setValue(existing.title || '')
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('description').setLabel('Description').setStyle(TextInputStyle.Paragraph).setRequired(false).setValue(existing.description || '')
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('thumbnail').setLabel('Icon URL (top-right, e.g. {user.avatar})').setStyle(TextInputStyle.Short).setRequired(false).setValue(existing.thumbnail || '')
      ),
    );
}

function buildModalStep2(existing = {}) {
  return new ModalBuilder()
    .setCustomId('wizard:step2')
    .setTitle('Embed Builder (2/2)')
    .addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('image').setLabel('Picture URL (large image, Discord URL)').setStyle(TextInputStyle.Short).setRequired(false).setValue(existing.image || '')
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('footer').setLabel('Footer (appears at bottom)').setStyle(TextInputStyle.Short).setRequired(false).setValue(existing.footer || '')
      ),
    );
}

const PLACEHOLDER_HELP =
  'Placeholders: {user}, {username}, {user.id}, {user.tag}, {user.avatar}, {user.mention}, {user.displayName}, ' +
  '{user.createdAt}, {server}, {server.id}, {server.icon}, {server.memberCount}, {server.owner}, {server.createdAt}, ' +
  '{server.boostCount}, {server.boostLevel}, {level}, {xp}, {xpneeded}, {rank}, {progress}, {time}, {date}, {datetime}';

module.exports = {
  startWizard,
  getWizard,
  clearWizard,
  buildStartButton,
  buildModalStep1,
  buildModalStep2,
  PLACEHOLDER_HELP,
};
