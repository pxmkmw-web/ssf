const config = require('../config');

/**
 * Runs a command's execute function while temporarily capturing any messages it sends
 * via message.reply(...) or message.channel.send(...). If the command's category is
 * configured for auto-delete (and the command itself isn't excluded), both the original
 * trigger message and every captured bot reply are deleted after a delay.
 */
async function runWithAutoDelete(message, command, args, client, extra) {
  const shouldAutoDelete =
    config.autoDelete.categories.includes(command.category) &&
    !config.autoDelete.excludeCommands.includes(command.name);

  if (!shouldAutoDelete) {
    return command.execute(message, args, client, extra);
  }

  const sentMessages = [];
  const originalReply = message.reply.bind(message);
  const originalSend = message.channel.send.bind(message.channel);

  message.reply = async (...replyArgs) => {
    const sent = await originalReply(...replyArgs);
    sentMessages.push(sent);
    return sent;
  };
  message.channel.send = async (...sendArgs) => {
    const sent = await originalSend(...sendArgs);
    sentMessages.push(sent);
    return sent;
  };

  try {
    await command.execute(message, args, client, extra);
  } finally {
    message.reply = originalReply;
    message.channel.send = originalSend;
  }

  setTimeout(() => {
    message.delete().catch(() => {});
    for (const sent of sentMessages) sent.delete().catch(() => {});
  }, config.autoDelete.delayMs);
}

module.exports = { runWithAutoDelete };
