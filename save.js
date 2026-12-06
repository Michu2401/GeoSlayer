function buildSave() {
  return {
    version: config.saveVersion,
    stage: state.stage,
    currency: state.currency,
    xp: state.xp,
    level: state.level,
    skillPoints: state.skillPoints,
    levels: state.levels,
    skills: state.skills,
    dontShowAgain: state.dontShowAgain,
    inventory: state.inventory,
    equipped: state.equipped,
    lastPlayed: state.lastPlayed,
  };
}

function saveGame() {
  if (state.isResetting) {
    return;
  }
  state.lastPlayed = Date.now();
  try {
    localStorage.setItem(config.saveKey, JSON.stringify(buildSave()));
  } catch (error) {
    console.warn("Nie udało się zapisać gry", error);
  }
}

function readNumber(value, fallback) {
  return Number.isFinite(value) ? value : fallback;
}

function loadGame() {
  const raw = localStorage.getItem(config.saveKey);
  if (raw === null) {
    return;
  }

  let data = null;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    console.warn("Zapis jest uszkodzony, zaczynasz od nowa");
    return;
  }

  if (data === null || data.version !== config.saveVersion) {
    return;
  }

  state.stage = Math.max(1, readNumber(data.stage, 1));
  state.currency = Math.max(0, readNumber(data.currency, 0));
  state.xp = Math.max(0, readNumber(data.xp, 0));
  state.level = Math.max(1, readNumber(data.level, 1));
  state.skillPoints = Math.max(0, readNumber(data.skillPoints, 0));
  state.dontShowAgain = data.dontShowAgain === true;
  state.lastPlayed = readNumber(data.lastPlayed, Date.now());

  const levels = data.levels || {};
  const skills = data.skills || {};
  for (const key of Object.keys(state.levels)) {
    state.levels[key] = Math.max(0, readNumber(levels[key], 0));
  }
  for (const key of skillOrder) {
    state.skills[key] = Math.max(0, readNumber(skills[key], 0));
  }
  state.levels.auto = Math.min(state.levels.auto, config.autoMaxLevel);

  const loadedIds = new Set();
  state.inventory = [];
  const savedInventory = Array.isArray(data.inventory) ? data.inventory : [];
  for (const rawItem of savedInventory) {
    const item = readItem(rawItem);
    if (
      item !== null &&
      !loadedIds.has(item.id) &&
      state.inventory.length < config.inventoryCapacity
    ) {
      loadedIds.add(item.id);
      state.inventory.push(item);
    }
  }
  const savedEquipped = data.equipped || {};
  for (const slot of equipSlots) {
    state.equipped[slot] = null;
    const item = readItem(savedEquipped[slot]);
    if (item !== null && item.slot === slot && !loadedIds.has(item.id)) {
      loadedIds.add(item.id);
      state.equipped[slot] = item;
    }
  }

  checkLevelUp();
  state.heroHp = getHeroMaxHp();
}

function resetSave() {
  state.isResetting = true;
  localStorage.removeItem(config.saveKey);
  location.reload();
}

function readItem(raw) {
  if (raw === null || typeof raw !== "object") {
    return null;
  }
  if (typeof raw.id !== "string" || typeof raw.name !== "string") {
    return null;
  }
  if (!equipSlots.includes(raw.slot) || !rarityOrder.includes(raw.rarity)) {
    return null;
  }
  if (!Number.isFinite(raw.level) || !Number.isFinite(raw.value)) {
    return null;
  }
  return {
    id: raw.id,
    name: raw.name,
    slot: raw.slot,
    rarity: raw.rarity,
    level: Math.max(1, Math.floor(raw.level)),
    stat: slotStat[raw.slot],
    value: Math.max(0, raw.value),
  };
}
