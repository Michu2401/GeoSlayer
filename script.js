// Przejscie na obiekty
const config = {
  baseHP: 80,
  heroBaseHp: 10,
  hpGrowth: 1.15,
  cooldownTime: 500,
  enemyCooldownTime: 1000,
  maxEnemyWave: 5,
  dmg: 30,
  enemyBaseDmg: 1,
  enemyGrowthDmg: 1.15,
  heroRespawnTime: 400,
  enemyReward: 55,
  dmgBaseUpgradeCost: 10,
  costGrowth: 1.1,
  dmgUpgradeBonus: 10,
  hpBaseUpgradeCost: 10,
  hpUpgradeBonus: 10,
  reductionStep: 1.5,
  reductionCap: 30,
  reductionBaseUpgradeCost: 10,
  bossHpMultiplier: 3,
  bossDmgMultiplier: 2,
  bossRewardMultiplier: 5,
  bossAttackFactor: 0.7,
  attackSpeedGrowth: 0.95,
  minAttackInterval: 300,
  bossName: "Boss",
  enemyName: "Enemy",
  rewardGrowth: 1.1,
  enemyXp: 10,
  bossXpMultiplier: 1.5,
  baseXpToLevel: 50,
  xpGrowth: 1.3,
  skillReductionStep: 0.5,
  skillReductionCap: 10,
  skillMultiplier: 1.05,
  skillBoostedMultiplier: 1.06,
  skillCostEvery: 3,
  saveKey: "geoslayer-save",
  saveVersion: 1,
};
const state = {
  enemyNumber: 1,
  stage: 1,
  enemyHp: config.baseHP,
  enemyMaxHp: config.baseHP,
  enemyDmg: config.enemyBaseDmg,
  heroHp: config.heroBaseHp,
  isCoolingDown: false,
  isDefeated: false,
  dontShowAgain: false,
  currency: 0,
  levels: { dmg: 0, hp: 0, reduction: 0 },
  attackInterval: config.enemyCooldownTime,
  attackTimer: null,
  xp: 0,
  level: 1,
  skillPoints: 0,
  skills: { dmg: 0, hp: 0, reduction: 0 },
  isResetting: false,
};
const ui = {
  clickReceiver: document.querySelector(".arena"),
  hero: document.querySelector(".hero-wrap"),
  heroBody: document.querySelector(".hero"),
  heroHpText: document.querySelector(".hero-hp-text"),
  enemyWaveNumber: document.querySelector(".enemy-wave"),
  enemy: document.querySelector(".enemy"),
  enemyWrap: document.querySelector(".enemy-wrap"),
  enemyBar: document.querySelector(".enemy-bar"),
  stageNumber: document.querySelector(".enemy-stage"),
  okButton: document.querySelector(".komunikat-ok"),
  check: document.querySelector(".komunikat-check"),
  komunikat: document.querySelector(".komunikat"),
  currencyText: document.querySelector(".currency"),
  dmgUpgrade: document.querySelector(".dmg-upgrade"),
  hpUpgrade: document.querySelector(".hp-upgrade"),
  reductionUpgrade: document.querySelector(".reduction-upgrade"),
  enemyName: document.querySelector(".enemy-name"),
  levelText: document.querySelector(".level"),
  xpBar: document.querySelector(".xp-bar"),
  skillToggle: document.querySelector(".skill-toggle"),
  skillPanel: document.querySelector(".skill-panel"),
  skillClose: document.querySelector(".skill-panel .panel-close"),
  skillPoints: document.querySelector(".skill-points"),
  skillNextName: document.querySelector(".skill-next-name"),
  skillNextCost: document.querySelector(".skill-next-cost"),
  skillBuy: document.querySelector(".skill-buy"),
  skillStatDmg: document.querySelector(".skill-stat-dmg"),
  skillStatHp: document.querySelector(".skill-stat-hp"),
  skillStatReduction: document.querySelector(".skill-stat-reduction"),
  skillNodes: {
    dmg: document.querySelector(".skill-node-dmg"),
    hp: document.querySelector(".skill-node-hp"),
    reduction: document.querySelector(".skill-node-reduction"),
  },
  levelPanel: document.querySelector(".level-panel"),
};
const maxReductionLevel = config.reductionCap / config.reductionStep;
const maxSkillReduction = config.skillReductionCap / config.skillReductionStep;
const skillNames = {
  dmg: "Obrażenia",
  hp: "Maksymalne HP",
  reduction: "Redukcja obrażeń",
};
const skillOrder = ["dmg", "hp", "reduction"];

const upgrades = {
  dmg: {
    baseCost: config.dmgBaseUpgradeCost,
    maxLevel: Infinity,
  },
  hp: {
    baseCost: config.hpBaseUpgradeCost,
    maxLevel: Infinity,
  },
  reduction: {
    baseCost: config.reductionBaseUpgradeCost,
    maxLevel: maxReductionLevel,
  },
};
const enemyLooks = {
  shapes: {
    circle: '<circle cx="50" cy="50" r="48"/>',
    square: '<rect x="4" y="4" width="92" height="92" rx="4"/>',
    triangle: '<polygon points="50,4 96,92 4,92"/>',
    pentagon: '<polygon points="50,3 97,38 79,96 21,96 3,38"/>',
    hexagon: '<polygon points="26,6 74,6 98,50 74,94 26,94 2,50"/>',
    cube:
      '<polygon points="50,4 94,27 50,50 6,27"/>' +
      '<polygon points="50,4 94,27 50,50 6,27" fill="#fff" fill-opacity=".3"/>' +
      '<polygon points="6,27 50,50 50,96 6,73"/>' +
      '<polygon points="94,27 50,50 50,96 94,73"/>' +
      '<polygon points="94,27 50,50 50,96 94,73" fill="#000" fill-opacity=".3"/>',
  },
  colors: ["#b0463f", "#c98a3a", "#7f9a45", "#3f9a8a", "#7a62a8", "#4f79a8"],
  sizes: [88, 104, 120, 136],
  bossSizes: [150, 170, 190],
  entries: ["in-drop", "in-zoom", "in-left", "in-right", "in-rise"],
  exits: ["out-shrink", "out-fall", "out-up", "out-slide"],
};
document.querySelectorAll(".bar").forEach(mountBar);
loadGame();
const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const shown = { currency: state.currency };
// Start Gry
setupEnemy();
// Start Gry
setupEnemy();
updateHpStatus();
updateWaveNumber();
updateStage();
updateHeroHp();
updateCurrency();
updateShop();
updateXp();

ui.clickReceiver.addEventListener("click", () => {
  if (state.isCoolingDown || state.isDefeated) {
    return;
  }
  const dmg = getHeroDmg();
  ui.hero.classList.add("hero-attack-animation");
  ui.enemy.classList.add("enemy-hit");
  state.enemyHp = state.enemyHp - dmg;
  state.enemyHp = Math.max(0, state.enemyHp);

  showDmg(dmg);
  updateHpStatus();

  if (state.enemyHp <= 0) {
    // Czas animacji wyjscia (0.45s w CSS) musi byc krotszy niz cooldownTime
    ui.enemy.classList.add(pickRandom(enemyLooks.exits));
    state.isCoolingDown = true;
    const boss = isBoss(state.enemyNumber);
    if (boss) {
      shakeScreen();
    }
    state.xp = state.xp + calcXpReward(boss, state.stage);
    state.currency = state.currency + calcReward(boss, state.stage);
    updateCurrency();
    const levelBefore = state.level;
    checkLevelUp();
    updateXp();
    if (state.level > levelBefore) {
      playLevelUp();
    }
    updateShop();
    saveGame();

    setTimeout(() => {
      nextEnemy();
      state.isCoolingDown = false;
    }, config.cooldownTime);
  }
});

ui.hero.addEventListener("animationend", (event) => {
  if (event.animationName === "hero-attack") {
    ui.hero.classList.remove("hero-attack-animation");
    ui.enemy.classList.remove("enemy-hit");
  }

  if (event.animationName === "hero-exit") {
    if (state.dontShowAgain) {
      setTimeout(respawnHero, config.heroRespawnTime);
    } else {
      ui.komunikat.classList.remove("komunikat-hidden");
    }
  }

  if (event.animationName === "hero-return") {
    ui.hero.classList.remove("hero-return");
    state.isDefeated = false;
  }
});

ui.okButton.addEventListener("click", () => {
  state.dontShowAgain = ui.check.checked;
  saveGame();
  ui.komunikat.classList.add("komunikat-hidden");
  respawnHero();
});

ui.dmgUpgrade.addEventListener("click", () => buyUpgrade("dmg"));
ui.hpUpgrade.addEventListener("click", () => buyUpgrade("hp"));
ui.reductionUpgrade.addEventListener("click", () => buyUpgrade("reduction"));
ui.skillToggle.addEventListener("click", () => {
  ui.skillPanel.classList.toggle("side-panel-open");
});
ui.skillClose.addEventListener("click", () => {
  ui.skillPanel.classList.remove("side-panel-open");
});
ui.skillBuy.addEventListener("click", buySkill);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    saveGame();
  }
});

function mountBar(bar) {
  bar.innerHTML =
    '<div class="ghost"></div><div class="fill"><div class="wave w1"></div><div class="wave w2"></div></div><span class="num"></span>';
}

function drawBar(bar, current, max) {
  const percent = Math.min(100, (current / max) * 100);
  bar.querySelector(".fill").style.width = percent + "%";
  bar.querySelector(".ghost").style.width = percent + "%";
  bar.querySelector(".num").textContent = current;
}

function updateHpStatus() {
  drawBar(ui.enemyBar, state.enemyHp, state.enemyMaxHp);
}

function updateHeroHp() {
  const maxHp = getHeroMaxHp();
  const percent = Math.min(100, (state.heroHp / maxHp) * 100);
  ui.heroBody.style.setProperty("--drop", 100 - percent + "%");
  ui.heroHpText.textContent = "HP " + state.heroHp + " / " + maxHp;
}

function nextEnemy() {
  const maxHp = getHeroMaxHp();
  state.enemyNumber = state.enemyNumber + 1;

  if (state.enemyNumber > config.maxEnemyWave) {
    state.enemyNumber = 1;
    state.stage++;
    state.heroHp = maxHp;
    saveGame();
    updateHeroHp();
  }
  setupEnemy();

  updateHpStatus();
  updateWaveNumber();
  updateStage();
}

function updateWaveNumber() {
  ui.enemyWaveNumber.textContent =
    "Przeciwnik " + state.enemyNumber + "/" + config.maxEnemyWave;
}

function updateStage() {
  ui.stageNumber.textContent = "Stage " + state.stage;
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function isBoss(enemyNumber) {
  return enemyNumber === config.maxEnemyWave;
}

function calcEnemyMaxHp(stage, boss) {
  const base = Math.floor(config.baseHP * Math.pow(config.hpGrowth, stage - 1));
  if (boss) {
    return Math.floor(base * config.bossHpMultiplier);
  }
  return Math.floor(base);
}

function calcXpToNext(level) {
  const base = Math.floor(
    config.baseXpToLevel * Math.pow(config.xpGrowth, level - 1),
  );
  return base;
}

function checkLevelUp() {
  while (state.xp >= calcXpToNext(state.level)) {
    state.xp = state.xp - calcXpToNext(state.level);
    state.level = state.level + 1;
    state.skillPoints = state.skillPoints + 1;
  }
}

function calcEnemyDmg(stage, boss) {
  const base = roundTo2(
    config.enemyBaseDmg * Math.pow(config.enemyGrowthDmg, stage - 1),
  );
  if (boss) {
    return roundTo2(base * config.bossDmgMultiplier);
  }
  return base;
}

function calcReward(boss, stage) {
  const base = config.enemyReward * Math.pow(config.rewardGrowth, stage - 1);
  if (boss) {
    return Math.floor(base * config.bossRewardMultiplier);
  }
  return Math.floor(base);
}

function calcXpReward(boss, stage) {
  const base = config.enemyXp * Math.pow(config.rewardGrowth, stage - 1);
  if (boss) {
    return Math.floor(base * config.bossXpMultiplier);
  }
  return Math.floor(base);
}

function calcAttackInterval(stage, boss) {
  if (boss) {
    const delay =
      config.enemyCooldownTime *
      config.bossAttackFactor *
      Math.pow(config.attackSpeedGrowth, stage - 1);
    return Math.round(Math.max(config.minAttackInterval, delay));
  }
  return config.enemyCooldownTime;
}

function setupEnemy() {
  const boss = isBoss(state.enemyNumber);
  applyEnemyLook(boss);
  state.enemyMaxHp = calcEnemyMaxHp(state.stage, boss);
  state.enemyHp = state.enemyMaxHp;
  state.enemyDmg = calcEnemyDmg(state.stage, boss);
  state.attackInterval = calcAttackInterval(state.stage, boss);
  restartEnemyAttack();
}

function restartEnemyAttack() {
  clearInterval(state.attackTimer);
  state.attackTimer = setInterval(enemyAttack, state.attackInterval);
}

function popNumber(wrap, text, kind, dx, dy) {
  const node = document.createElement("div");
  node.className = "pop " + kind;
  node.textContent = text;
  node.style.setProperty("--dx", dx + "px");
  node.style.setProperty("--dy", dy + "px");
  wrap.appendChild(node);
  node.addEventListener("animationend", () => node.remove());
}

function showDmg(dmg) {
  popNumber(ui.enemyWrap, "-" + dmg, "mine", randomBetween(-40, 40), -70);
}

function showHeroDmg(dmg) {
  const angle = randomBetween(0, Math.PI * 2);
  const radius = randomBetween(60, 85);
  popNumber(
    ui.hero,
    "-" + dmg,
    "theirs",
    Math.cos(angle) * radius,
    Math.sin(angle) * radius,
  );
  ui.heroBody.classList.remove("shake");
  void ui.heroBody.offsetWidth;
  ui.heroBody.classList.add("shake");
}

function enemyAttack() {
  if (state.isCoolingDown || state.isDefeated) {
    return;
  }
  const damageTaken = roundTo2(state.enemyDmg * (1 - getReduction() / 100));
  state.heroHp = roundTo2(state.heroHp - damageTaken);
  state.heroHp = Math.max(0, state.heroHp);
  updateHeroHp();
  showHeroDmg(damageTaken);
  if (state.heroHp <= 0) {
    heroDefeated();
  }
}

function roundTo2(value) {
  return Math.round(value * 100) / 100;
}

function resetStage() {
  const maxHp = getHeroMaxHp();
  state.enemyNumber = 1;
  setupEnemy();
  state.heroHp = maxHp;
  updateHeroHp();
  updateHpStatus();
  updateWaveNumber();
}

function heroDefeated() {
  state.isDefeated = true;
  ui.hero.classList.remove("hero-attack-animation");
  ui.hero.classList.add("hero-exit");
}

function respawnHero() {
  ui.hero.classList.remove("hero-exit");
  ui.hero.classList.add("hero-return");
  resetStage();
}

function updateCurrency() {
  ui.currencyText.textContent = "Geo-Points: " + Math.round(shown.currency);
  if (reduceMotion) {
    shown.currency = state.currency;
    ui.currencyText.textContent = "Geo-Points: " + state.currency;
    return;
  }
  gsap.to(shown, {
    currency: state.currency,
    duration: 0.6,
    ease: "power2.out",
    overwrite: true,
    onUpdate: () => {
      ui.currencyText.textContent = "Geo-Points: " + Math.round(shown.currency);
    },
  });
}

function updateXp() {
  ui.levelText.textContent =
    "Poziom: " + state.level + " GeoSkill: " + state.skillPoints;
  drawBar(ui.xpBar, state.xp, calcXpToNext(state.level));
  updateSkillPanel();
}

function calcUpgradeCost(baseCost, level) {
  return Math.floor(baseCost * Math.pow(config.costGrowth, level));
}

function updateShop() {
  const dmg = getHeroDmg();
  const maxHp = getHeroMaxHp();
  const dmgCost = calcUpgradeCost(config.dmgBaseUpgradeCost, state.levels.dmg);
  const hpCost = calcUpgradeCost(config.hpBaseUpgradeCost, state.levels.hp);
  ui.dmgUpgrade.disabled = state.currency < dmgCost;
  ui.dmgUpgrade.textContent =
    "Bonus: " + config.dmgUpgradeBonus + " Koszt: " + dmgCost + " DMG: " + dmg;
  ui.hpUpgrade.disabled = state.currency < hpCost;
  ui.hpUpgrade.textContent =
    "Bonus: " +
    config.hpUpgradeBonus +
    " Koszt: " +
    hpCost +
    " MaxHP: " +
    maxHp;
  updateReductionButton();
}

function getShopReduction() {
  return Math.min(
    state.levels.reduction * config.reductionStep,
    config.reductionCap,
  );
}

function getReduction() {
  return getShopReduction() + getSkillReduction();
}

function getHeroDmg() {
  const base = config.dmg + state.levels.dmg * config.dmgUpgradeBonus;
  return roundTo2(base * getSkillMultiplier(state.skills.dmg));
}

function getHeroMaxHp() {
  const base = config.heroBaseHp + state.levels.hp * config.hpUpgradeBonus;
  return roundTo2(base * getSkillMultiplier(state.skills.hp));
}

function updateReductionButton() {
  const reductionCost = calcUpgradeCost(
    config.reductionBaseUpgradeCost,
    state.levels.reduction,
  );
  if (state.levels.reduction >= maxReductionLevel) {
    ui.reductionUpgrade.disabled = true;
    ui.reductionUpgrade.textContent = "Redukcja DMG: MAX";
    return;
  }
  ui.reductionUpgrade.disabled = state.currency < reductionCost;
  ui.reductionUpgrade.textContent =
    "Redukcja DMG: " + getShopReduction() + "% Koszt: " + reductionCost;
}

function buyUpgrade(name) {
  const upgrade = upgrades[name];
  const level = state.levels[name];

  if (level >= upgrade.maxLevel) {
    return;
  }

  const cost = calcUpgradeCost(upgrade.baseCost, level);

  if (cost > state.currency) {
    return;
  }

  state.currency = state.currency - cost;
  state.levels[name] = level + 1;

  updateCurrency();
  updateShop();
  updateHeroHp();
  saveGame();
}

function pickRandom(list) {
  return list[Math.floor(randomBetween(0, list.length))];
}

function applyEnemyLook(boss) {
  const size = boss
    ? pickRandom(enemyLooks.bossSizes)
    : pickRandom(enemyLooks.sizes);
  const shape = enemyLooks.shapes[pickRandom(Object.keys(enemyLooks.shapes))];
  ui.enemy.className = "enemy";
  ui.enemy.innerHTML =
    '<svg viewBox="0 0 100 100" fill="currentColor">' + shape + "</svg>";
  ui.enemy.style.cssText =
    "width:" +
    size +
    "px;height:" +
    size +
    "px;color:" +
    pickRandom(enemyLooks.colors);
  ui.enemy.classList.toggle("boss", boss);
  void ui.enemy.offsetWidth;
  ui.enemy.classList.add(pickRandom(enemyLooks.entries));
  ui.enemyName.textContent = boss ? config.bossName : config.enemyName;
  ui.enemyName.classList.toggle("boss-name", boss);
}

function getSkillTotal() {
  return state.skills.dmg + state.skills.hp + state.skills.reduction;
}

function calcSkillCost() {
  return Math.floor(getSkillTotal() / config.skillCostEvery) + 1;
}

function getNextSkill() {
  let best = null;
  for (const name of skillOrder) {
    if (name === "reduction" && state.skills.reduction >= maxSkillReduction) {
      continue;
    }
    if (best === null || state.skills[name] < state.skills[best]) {
      best = name;
    }
  }
  return best;
}

function getSkillMultiplier(count) {
  const normal = Math.min(count, maxSkillReduction);
  const boosted = Math.max(0, count - maxSkillReduction);
  return (
    Math.pow(config.skillMultiplier, normal) *
    Math.pow(config.skillBoostedMultiplier, boosted)
  );
}

function getSkillReduction() {
  return Math.min(
    state.skills.reduction * config.skillReductionStep,
    config.skillReductionCap,
  );
}

function buySkill() {
  const name = getNextSkill();
  const cost = calcSkillCost();
  if (state.skillPoints < cost) {
    return;
  }
  state.skillPoints = state.skillPoints - cost;
  state.skills[name] = state.skills[name] + 1;
  updateXp();
  updateShop();
  updateHeroHp();
  saveGame();
}

function updateSkillPanel() {
  const name = getNextSkill();
  const cost = calcSkillCost();

  ui.skillPoints.textContent = state.skillPoints;
  ui.skillNextName.textContent = skillNames[name];
  ui.skillNextCost.textContent = cost;
  ui.skillBuy.disabled = state.skillPoints < cost;

  ui.skillStatDmg.textContent =
    "+" +
    calcSkillBonusPercent(state.skills.dmg) +
    "% (zakupy: " +
    state.skills.dmg +
    ")";
  ui.skillStatHp.textContent =
    "+" +
    calcSkillBonusPercent(state.skills.hp) +
    "% (zakupy: " +
    state.skills.hp +
    ")";

  if (state.skills.reduction >= maxSkillReduction) {
    ui.skillStatReduction.textContent = getSkillReduction() + "% (MAX)";
  } else {
    ui.skillStatReduction.textContent =
      getSkillReduction() + "% z " + config.skillReductionCap + "%";
  }

  for (const key of skillOrder) {
    ui.skillNodes[key].classList.toggle("skill-node-next", key === name);
  }
  ui.skillNodes.reduction.classList.toggle(
    "skill-node-max",
    state.skills.reduction >= maxSkillReduction,
  );

  ui.skillToggle.classList.toggle("has-points", state.skillPoints >= cost);
}

function calcSkillBonusPercent(count) {
  return roundTo2((getSkillMultiplier(count) - 1) * 100);
}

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

function playLevelUp() {
  popNumber(ui.levelPanel, "Poziom " + state.level + "!", "levelup", 0, 46);
  if (reduceMotion) {
    return;
  }
  gsap
    .timeline()
    .to(ui.levelPanel, { scale: 1.12, duration: 0.15, ease: "power2.out" })
    .to(ui.levelPanel, {
      scale: 1,
      duration: 0.6,
      ease: "elastic.out(1, 0.4)",
    });
}

function shakeScreen() {
  if (reduceMotion) {
    return;
  }
  gsap.fromTo(
    ui.clickReceiver,
    { x: -6 },
    {
      x: 6,
      duration: 0.05,
      repeat: 5,
      yoyo: true,
      ease: "none",
      clearProps: "x",
    },
  );
}
