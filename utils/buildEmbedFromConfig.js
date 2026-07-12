const { EmbedBuilder } = require('discord.js');
const { applyPlaceholders } = require('./placeholders');
const config = require('../config');

/**
 * cfg: { content, title, description, thumbnail, image, footer }
 * ctx: { member, user, guild, level, xp, xpNeeded, rank, progress } — passed to applyPlaceholders
 * Returns { content, embeds } ready to spread into a .send()/.reply() call.
 */
function buildMessageFromConfig(cfg, ctx) {
  const resolve = (str) => (str ? applyPlaceholders(str, ctx) : '');

  const content = resolve(cfg.content) || undefined;
  const title = resolve(cfg.title);
  const description = resolve(cfg.description);
  const thumbnail = resolve(cfg.thumbnail);
  const image = resolve(cfg.image);
  const footer = resolve(cfg.footer);

  const hasEmbedContent = title || description || thumbnail || image || footer;
  if (!hasEmbedContent) {
    return { content: content || '\u200b', embeds: [] };
  }

  const embed = new EmbedBuilder().setColor(config.colors.primary);
  if (title) embed.setTitle(title);
  if (description) embed.setDescription(description);
  if (thumbnail) embed.setThumbnail(thumbnail);
  if (image) embed.setImage(image);
  if (footer) embed.setFooter({ text: footer });

  return { content, embeds: [embed] };
}

module.exports = { buildMessageFromConfig };
