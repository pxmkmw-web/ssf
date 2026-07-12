module.exports = {
  name: 'ready',
  once: true,
  execute(client) {
    const totalMembers = client.guilds.cache.reduce((acc, g) => acc + g.memberCount, 0);
    client.user.setPresence({
      status: 'dnd',
      activities: [{ name: `Made By Team Kyro | Managing Over ${totalMembers} Members` }],
    });
    console.log(`[Kyro] Logged in as ${client.user.tag}`);
  },
};
