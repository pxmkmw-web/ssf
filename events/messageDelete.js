module.exports = {
  name: 'messageDelete',
  execute(message, client) {
    if (!message.guild || message.author?.bot) return;
    client.snipes.set(message.channel.id, {
      content: message.content,
      author: message.author,
      timestamp: Date.now(),
      edited: false,
    });
  },
};
