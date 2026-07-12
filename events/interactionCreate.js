const { AttachmentBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, PermissionFlagsBits, ChannelType, EmbedBuilder } = require('discord.js');
const { renderHomePanel, renderCategoryPanel } = require('../utils/images/helpPanel');
const { categories } = require('../data/commandRegistry');
const { getGuild } = require('../utils/db');
const Ticket = require('../database/models/Ticket');
const Suggestion = require('../database/models/Suggestion');
const Guild = require('../database/models/Guild');
const AutoResponder = require('../database/models/AutoResponder');
const { getWizard, clearWizard, buildModalStep1, buildModalStep2 } = require('../utils/embedWizard');
const config = require('../config');

function helpComponents(activeCategory) {
  const select = new StringSelectMenuBuilder()
    .setCustomId('help:select')
    .setPlaceholder('Select a category...')
    .addOptions(Object.entries(categories).map(([key, cat]) => ({
      label: cat.label,
      value: key,
      default: key === activeCategory,
    })));

  const navRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('help:prev').setLabel('◂ Prev').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('help:home').setLabel('🏠 Home').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('help:next').setLabel('Next ▸').setStyle(ButtonStyle.Secondary)
  );

  return [new ActionRowBuilder().addComponents(select), navRow];
}

module.exports = {
  name: 'interactionCreate',
  async execute(interaction) {
    if (interaction.isStringSelectMenu() && interaction.customId === 'help:select') {
      const categoryKey = interaction.values[0];
      const { buffer } = renderCategoryPanel(categoryKey, 1);
      interaction.client._helpState = interaction.client._helpState || new Map();
      interaction.client._helpState.set(interaction.message.id, { categoryKey, page: 1 });
      const file = new AttachmentBuilder(buffer, { name: 'help.png' });
      return interaction.update({ files: [file], components: helpComponents(categoryKey) });
    }

    if (interaction.isButton() && interaction.customId.startsWith('help:')) {
      return handleHelpButton(interaction);
    }

    if (interaction.isButton() && interaction.customId.startsWith('suggest:')) {
      return handleSuggestionVote(interaction);
    }

    if (interaction.isButton() && interaction.customId === 'wizard:start') {
      return handleWizardStart(interaction);
    }

    if (interaction.isModalSubmit() && interaction.customId === 'wizard:step1') {
      return handleWizardStep1(interaction);
    }

    if (interaction.isModalSubmit() && interaction.customId === 'wizard:step2') {
      return handleWizardStep2(interaction);
    }

    if (interaction.isButton() && interaction.customId === 'ticket:open') {
      return handleOpenTicket(interaction);
    }

    if (interaction.isButton() && interaction.customId.startsWith('ticket:')) {
      return handleTicketAction(interaction);
    }

    if (interaction.isChatInputCommand()) {
      return handleSlashCommand(interaction);
    }
  },
};

/**
 * Bridges a slash command to the existing prefix-command execute() functions,
 * so ".ban @user spamming" and "/ban input:@user spamming" run the exact same
 * code. Builds a minimal message-like object with just what commands actually
 * use: .author, .member, .guild, .channel, .mentions, .reply(), .delete().
 */
async function handleSlashCommand(interaction) {
  // Grouped commands (e.g. "/economy balance") carry the real command name as
  // a subcommand; single-command categories (e.g. "/automod") don't have one.
  const subcommandName = interaction.options.getSubcommand(false);
  const commandName = subcommandName || interaction.commandName;

  const command = interaction.client.commands.get(commandName);
  if (!command) return interaction.reply({ content: 'Unknown command.', ephemeral: true });

  const raw = interaction.options.getString('input') || '';
  const args = raw.split(/\s+/).filter(Boolean);

  const shim = {
    id: interaction.id,
    content: `/${commandName} ${raw}`,
    author: interaction.user,
    member: interaction.member,
    guild: interaction.guild,
    channel: interaction.channel,
    client: interaction.client,
    mentions: parseMentions(raw, interaction.guild),
    reply: async (payload) => {
      const options = typeof payload === 'string' ? { content: payload } : payload;
      return interaction.replied || interaction.deferred
        ? interaction.followUp(options)
        : interaction.reply(options);
    },
    delete: async () => {
      // There's no invoking "message" to delete for a slash command - no-op.
    },
  };

  try {
    await command.execute(shim, args, interaction.client);
  } catch (err) {
    console.error(`[Kyro] Slash command "${interaction.commandName}" failed:`, err);
    const payload = { content: 'Something went wrong running that command.', ephemeral: true };
    if (interaction.replied || interaction.deferred) await interaction.followUp(payload);
    else await interaction.reply(payload);
  }
}

/** Reconstructs message.mentions.{users,channels,roles} from raw slash input text. */
function parseMentions(raw, guild) {
  const userIds = [...raw.matchAll(/<@!?(\d+)>/g)].map((m) => m[1]);
  const channelIds = [...raw.matchAll(/<#(\d+)>/g)].map((m) => m[1]);
  const roleIds = [...raw.matchAll(/<@&(\d+)>/g)].map((m) => m[1]);

  return {
    users: {
      first: () => {
        const id = userIds[0];
        return id ? guild.client.users.cache.get(id) : undefined;
      },
    },
    channels: {
      first: () => {
        const id = channelIds[0];
        return id ? guild.channels.cache.get(id) : undefined;
      },
    },
    roles: {
      first: () => {
        const id = roleIds[0];
        return id ? guild.roles.cache.get(id) : undefined;
      },
    },
  };
}

async function handleHelpButton(interaction) {
  const client = interaction.client;
  client._helpState = client._helpState || new Map();
  const state = client._helpState.get(interaction.message.id) || { categoryKey: null, page: 1 };

  if (interaction.customId === 'help:home') {
    client._helpState.delete(interaction.message.id);
    const buffer = renderHomePanel();
    const file = new AttachmentBuilder(buffer, { name: 'help.png' });
    return interaction.update({ files: [file], components: helpComponents(null) });
  }

  if (!state.categoryKey) return interaction.deferUpdate();

  let page = state.page;
  if (interaction.customId === 'help:next') page += 1;
  if (interaction.customId === 'help:prev') page = Math.max(1, page - 1);

  const { buffer, totalPages } = renderCategoryPanel(state.categoryKey, page);
  page = Math.min(page, totalPages);
  client._helpState.set(interaction.message.id, { categoryKey: state.categoryKey, page });
  const file = new AttachmentBuilder(buffer, { name: 'help.png' });
  return interaction.update({ files: [file], components: helpComponents(state.categoryKey) });
}

async function handleWizardStart(interaction) {
  const session = getWizard(interaction.user.id);
  if (!session) {
    return interaction.reply({ content: 'This builder session has expired. Please run the command again.', ephemeral: true });
  }
  await interaction.showModal(buildModalStep1(session.existing || {}));
}

async function handleWizardStep1(interaction) {
  const session = getWizard(interaction.user.id);
  if (!session) {
    return interaction.reply({ content: 'This builder session has expired. Please run the command again.', ephemeral: true });
  }

  session.content = interaction.fields.getTextInputValue('content');
  session.title = interaction.fields.getTextInputValue('title');
  session.description = interaction.fields.getTextInputValue('description');
  session.thumbnail = interaction.fields.getTextInputValue('thumbnail');

  await interaction.showModal(buildModalStep2(session.existing || {}));
}

async function handleWizardStep2(interaction) {
  const session = getWizard(interaction.user.id);
  if (!session) {
    return interaction.reply({ content: 'This builder session has expired. Please run the command again.', ephemeral: true });
  }

  session.image = interaction.fields.getTextInputValue('image');
  session.footer = interaction.fields.getTextInputValue('footer');
  clearWizard(interaction.user.id);

  const embedConfig = {
    content: session.content || '',
    title: session.title || '',
    description: session.description || '',
    thumbnail: session.thumbnail || '',
    image: session.image || '',
    footer: session.footer || '',
  };

  if (session.type === 'welcome' || session.type === 'leave' || session.type === 'boost') {
    const guildDoc = await Guild.findOne({ guildId: session.guildId });
    if (session.type === 'welcome') {
      guildDoc.welcomeChannelId = session.channelId;
      guildDoc.welcomeEmbed = embedConfig;
    } else if (session.type === 'leave') {
      guildDoc.leaveChannelId = session.channelId;
      guildDoc.leaveEmbed = embedConfig;
    } else {
      guildDoc.boostChannelId = session.channelId;
      guildDoc.boostEmbed = embedConfig;
    }
    await guildDoc.save();

    return interaction.reply({
      content: `✅ ${session.type[0].toUpperCase()}${session.type.slice(1)} message saved for <#${session.channelId}>.`,
      ephemeral: true,
    });
  }

  if (session.type === 'autoresponder') {
    await AutoResponder.findOneAndUpdate(
      { guildId: session.guildId, trigger: session.trigger },
      {
        guildId: session.guildId,
        trigger: session.trigger,
        autoDelete: session.autoDelete,
        deleteAfterSeconds: session.deleteAfterSeconds,
        ...embedConfig,
      },
      { upsert: true }
    );

    return interaction.reply({
      content: `✅ Auto-responder for \`${session.trigger}\` saved. Auto-delete: **${session.autoDelete ? `on (${session.deleteAfterSeconds}s)` : 'off'}**.`,
      ephemeral: true,
    });
  }
}

async function handleSuggestionVote(interaction) {
  const [, direction, suggestionId] = interaction.customId.split(':');
  const suggestion = await Suggestion.findOne({ suggestionId });
  if (!suggestion) return interaction.reply({ content: 'This suggestion no longer exists.', ephemeral: true });

  const userId = interaction.user.id;
  suggestion.upvotes = suggestion.upvotes.filter((id) => id !== userId);
  suggestion.downvotes = suggestion.downvotes.filter((id) => id !== userId);

  if (direction === 'up') suggestion.upvotes.push(userId);
  else suggestion.downvotes.push(userId);
  await suggestion.save();

  await interaction.reply({
    content: `You voted ${direction === 'up' ? '✅ in favor of' : '❌ against'} \`${suggestionId}\`. (👍 ${suggestion.upvotes.length} · 👎 ${suggestion.downvotes.length})`,
    ephemeral: true,
  });
}

async function handleOpenTicket(interaction) {
  await interaction.deferReply({ ephemeral: true });
  const guildDoc = await getGuild(interaction.guild.id);
  const category = guildDoc.tickets.categoryId ? interaction.guild.channels.cache.get(guildDoc.tickets.categoryId) : null;

  guildDoc.tickets.counter += 1;
  await guildDoc.save();
  const ticketNumber = guildDoc.tickets.counter;

  const overwrites = [
    { id: interaction.guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
    { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
  ];
  for (const roleId of guildDoc.tickets.accessRoleIds) {
    overwrites.push({ id: roleId, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] });
  }

  const channel = await interaction.guild.channels.create({
    name: `ticket-${ticketNumber}`,
    type: ChannelType.GuildText,
    parent: category?.id,
    permissionOverwrites: overwrites,
  });

  await Ticket.create({
    guildId: interaction.guild.id,
    channelId: channel.id,
    ticketNumber,
    openerId: interaction.user.id,
  });

  const pingRoles = guildDoc.tickets.accessRoleIds.map((id) => `<@&${id}>`).join(' ');
  const embed = new EmbedBuilder()
    .setColor(config.colors.primary)
    .setTitle(`Ticket #${ticketNumber}`)
    .setDescription(`Opened by ${interaction.user}\n\nSupport will be with you shortly. Please describe your issue below.`)
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('ticket:claim').setLabel('Claim Ticket').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('ticket:close').setLabel('Close Ticket').setStyle(ButtonStyle.Danger)
  );

  await channel.send({ content: pingRoles || undefined, embeds: [embed], components: [row] });
  await interaction.editReply({ content: `I successfully created the ticket for you. ${pingRoles || 'Staff'} will be with you soon.\n${channel}` });
}

async function handleTicketAction(interaction) {
  const ticket = await Ticket.findOne({ channelId: interaction.channel.id });
  if (!ticket) return interaction.reply({ content: 'This is not a valid ticket channel.', ephemeral: true });

  if (interaction.customId === 'ticket:claim') {
    ticket.claimedBy = interaction.user.id;
    await ticket.save();
    return interaction.reply({ content: `🙋 Ticket claimed by ${interaction.user}. Only they can respond going forward.` });
  }

  if (interaction.customId === 'ticket:close') {
    ticket.status = 'closed';
    ticket.closedAt = new Date();
    ticket.closedBy = interaction.user.id;
    await ticket.save();
    await interaction.reply({ content: `🔒 Ticket closing in 5 seconds, closed by ${interaction.user}...` });
    setTimeout(() => {
      interaction.channel.permissionOverwrites.edit(ticket.openerId, { SendMessages: false }).catch(() => {});
    }, 5000);
  }
}
