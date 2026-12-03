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