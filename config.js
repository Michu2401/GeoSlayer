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
