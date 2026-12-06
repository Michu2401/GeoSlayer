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
function roundTo2(value) {
  return Math.round(value * 100) / 100;
}
function calcUpgradeCost(baseCost, level) {
  return Math.floor(baseCost * Math.pow(config.costGrowth, level));
}
function getShopReduction() {
  return Math.min(
    state.levels.reduction * config.reductionStep,
    config.reductionCap,
  );
}

function getReduction() {
  return getShopReduction() + getSkillReduction() + getItemReduction();
}

function getHeroDmg() {
  const base =
    config.dmg +
    state.levels.dmg * config.dmgUpgradeBonus +
    getEquipBonus("dmg");
  return roundTo2(base * getSkillMultiplier(state.skills.dmg));
}

function getHeroMaxHp() {
  const base =
    config.heroBaseHp +
    state.levels.hp * config.hpUpgradeBonus +
    getEquipBonus("hp");
  return roundTo2(base * getSkillMultiplier(state.skills.hp));
}
function pickRandom(list) {
  return list[Math.floor(randomBetween(0, list.length))];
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

function calcSkillBonusPercent(count) {
  return roundTo2((getSkillMultiplier(count) - 1) * 100);
}

function calcItemValue(slot, level, rarity) {
  const base = itemBase[slotStat[slot]];
  return roundTo2(
    base * Math.pow(config.itemGrowth, level - 1) * rarities[rarity].mult,
  );
}

function rollWeighted(weights) {
  const keys = Object.keys(weights);
  let total = 0;
  for (const key of keys) {
    total = total + weights[key];
  }
  let roll = Math.random() * total;
  let last = null;
  for (const key of keys) {
    if (weights[key] <= 0) {
      continue;
    }
    last = key;
    roll = roll - weights[key];
    if (roll < 0) {
      return key;
    }
  }
  return last;
}

function getRarityWeights(boss) {
  const weights = {};
  for (const key of rarityOrder) {
    weights[key] = boss ? rarities[key].bossWeight : rarities[key].weight;
  }
  return weights;
}

function getEquipBonus(stat) {
  let total = 0;
  for (const slot of equipSlots) {
    const item = state.equipped[slot];
    if (item !== null && item.stat === stat) {
      total = total + item.value;
    }
  }
  return total;
}

function getItemReduction() {
  return Math.min(getEquipBonus("reduction"), config.itemReductionCap);
}

function calcSellPrice(item) {
  return Math.floor(
    calcReward(false, item.level) *
      config.sellFactor *
      rarities[item.rarity].mult,
  );
}

function getAutoInterval() {
  const level = Math.max(1, state.levels.auto);
  const raw =
    config.autoBaseInterval * Math.pow(config.autoSpeedGrowth, level - 1);
  return Math.round(Math.max(config.autoMinInterval, raw));
}

function getAutoDmg() {
  return roundTo2(getHeroDmg() * config.autoDmgFactor);
}

function calcIdleCycle(stage) {
  const autoDmg = getAutoDmg();
  if (state.levels.auto < 1 || autoDmg <= 0) {
    return null;
  }
  const heroMaxHp = getHeroMaxHp();
  const reduction = getReduction();
  let time = 0;
  let gold = 0;
  let xp = 0;
  let taken = 0;
  for (let n = 1; n <= config.maxEnemyWave; n++) {
    const boss = isBoss(n);
    const hits = Math.ceil(calcEnemyMaxHp(stage, boss) / autoDmg);
    const killMs = hits * (getAutoInterval() + config.droneAttackTime);
    const attackMs = calcAttackInterval(stage, boss);
    const perHit = roundTo2(calcEnemyDmg(stage, boss) * (1 - reduction / 100));
    taken = taken + perHit * Math.floor(killMs / attackMs);
    if (taken >= heroMaxHp) {
      return null;
    }
    time = time + killMs + config.cooldownTime;
    gold = gold + calcReward(boss, stage);
    xp = xp + calcXpReward(boss, stage);
  }
  return { seconds: time / 1000, gold: gold, xp: xp };
}

function calcOfflineReward(seconds) {
  const cycle = calcIdleCycle(state.stage);
  if (cycle === null) {
    return null;
  }
  const effective =
    Math.min(seconds, config.offlineMaxSeconds) * config.offlineEfficiency;
  const cycles = effective / cycle.seconds;
  return {
    gold: Math.floor(cycles * cycle.gold),
    xp: Math.floor(cycles * cycle.xp),
  };
}
