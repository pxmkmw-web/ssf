const User = require('../database/models/User');
const Guild = require('../database/models/Guild');

async function getUser(userId, guildId) {
  let user = await User.findOne({ userId, guildId });
  if (!user) {
    user = await User.create({
      userId,
      guildId,
      bankAccountNumber: generateAccountNumber(),
      bankCreatedAt: new Date(),
    });
  }
  return user;
}

async function getGuild(guildId) {
  let guild = await Guild.findOne({ guildId });
  if (!guild) {
    guild = await Guild.create({ guildId });
  }
  return guild;
}

function generateAccountNumber() {
  let num = '';
  for (let i = 0; i < 12; i++) num += Math.floor(Math.random() * 10);
  return num;
}

module.exports = { getUser, getGuild, generateAccountNumber };
