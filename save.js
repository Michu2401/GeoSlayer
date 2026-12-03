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
  };
}

function saveGame() {
  if (state.isResetting) {
    return;
  }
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

  const levels = data.levels || {};
  const skills = data.skills || {};
  for (const key of skillOrder) {
    state.levels[key] = Math.max(0, readNumber(levels[key], 0));
    state.skills[key] = Math.max(0, readNumber(skills[key], 0));
  }

  checkLevelUp();
  state.heroHp = getHeroMaxHp();
}

function resetSave() {
  state.isResetting = true;
  localStorage.removeItem(config.saveKey);
  location.reload();
}