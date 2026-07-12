function isCategoryDisabled(guildDoc, category, channelId) {
  const list = guildDoc.categoryDisabledChannels.get(category) || [];
  return list.includes(channelId);
}

/** Returns the new disabled state (true = now disabled, false = now enabled) */
function toggleCategoryChannel(guildDoc, category, channelId, disable) {
  const list = guildDoc.categoryDisabledChannels.get(category) || [];
  const isCurrentlyDisabled = list.includes(channelId);

  if (disable && !isCurrentlyDisabled) {
    list.push(channelId);
  } else if (!disable && isCurrentlyDisabled) {
    const idx = list.indexOf(channelId);
    list.splice(idx, 1);
  }

  guildDoc.categoryDisabledChannels.set(category, list);
  return disable;
}

module.exports = { isCategoryDisabled, toggleCategoryChannel };
