function applyPlaceholders(template, { member, user, guild, level, xp, xpNeeded, rank, progress }) {
  const now = new Date();
  const replacements = {
    '{user}': user ? `<@${user.id}>` : '',
    '{username}': user?.username ?? '',
    '{user.id}': user?.id ?? '',
    '{user.tag}': user?.tag ?? user?.username ?? '',
    '{user.avatar}': user?.displayAvatarURL?.() ?? '',
    '{user.mention}': user ? `<@${user.id}>` : '',
    '{user.displayName}': member?.displayName ?? user?.username ?? '',
    '{user.createdAt}': user ? `<t:${Math.floor(user.createdTimestamp / 1000)}:D>` : '',
    '{server}': guild?.name ?? '',
    '{server.id}': guild?.id ?? '',
    '{server.icon}': guild?.iconURL?.() ?? '',
    '{server.memberCount}': String(guild?.memberCount ?? ''),
    '{server.owner}': guild ? `<@${guild.ownerId}>` : '',
    '{server.createdAt}': guild ? `<t:${Math.floor(guild.createdTimestamp / 1000)}:D>` : '',
    '{server.boostCount}': String(guild?.premiumSubscriptionCount ?? 0),
    '{server.boostLevel}': String(guild?.premiumTier ?? 0),
    '{level}': String(level ?? ''),
    '{xp}': String(xp ?? ''),
    '{xpneeded}': String(xpNeeded ?? ''),
    '{rank}': String(rank ?? ''),
    '{progress}': String(progress ?? ''),
    '{time}': now.toLocaleTimeString(),
    '{date}': now.toLocaleDateString(),
    '{datetime}': now.toLocaleString(),
  };

  let out = template;
  for (const [key, val] of Object.entries(replacements)) {
    out = out.split(key).join(val);
  }
  return out;
}

module.exports = { applyPlaceholders };
