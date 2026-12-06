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
  dropChance: 0.15,
  inventoryCapacity: 24,
  itemGrowth: 1.15,
  itemReductionCap: 20,
  sellFactor: 0.5,
  autoBaseCost: 100,
  autoMaxLevel: 18,
  autoDmgFactor: 0.2,
  autoBaseInterval: 2000,
  autoSpeedGrowth: 0.92,
  autoMinInterval: 500,
  droneRadiusX: 62,
  droneRadiusY: 26,
  droneSpeed: 0.0018,
  offlineMaxSeconds: 8 * 60 * 60,
  offlineEfficiency: 0.5,
  offlineMinSeconds: 60,
  droneAttackTime: 530,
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
  auto: {
    baseCost: config.autoBaseCost,
    maxLevel: config.autoMaxLevel,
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

const equipSlots = ["weapon", "armor", "amulet"];
const slotStat = { weapon: "dmg", armor: "hp", amulet: "reduction" };
const itemBase = { dmg: 5, hp: 3, reduction: 0.3 };
const rarityOrder = [
  "common",
  "uncommon",
  "rare",
  "epic",
  "legendary",
  "mythic",
];
const rarities = {
  common: {
    label: "Zwykły",
    color: "#9aa7b4",
    mult: 1,
    weight: 70,
    bossWeight: 0,
  },
  uncommon: {
    label: "Niezwykły",
    color: "#6fae82",
    mult: 1.2,
    weight: 22,
    bossWeight: 45,
  },
  rare: {
    label: "Rzadki",
    color: "#5b8fd0",
    mult: 1.5,
    weight: 7,
    bossWeight: 38,
  },
  epic: {
    label: "Epicki",
    color: "#a47bd6",
    mult: 2,
    weight: 0.9,
    bossWeight: 14,
  },
  legendary: {
    label: "Legendarny",
    color: "#e0953c",
    mult: 3,
    weight: 0.1,
    bossWeight: 3,
  },
  mythic: {
    label: "Mityczny",
    color: "#d0605a",
    mult: 5,
    weight: 0,
    bossWeight: 0,
  },
};

const itemNames = {
  weapon: ["Miecz", "Topór", "Sztylet", "Kostur"],
  armor: ["Pancerz", "Kaftan", "Napierśnik", "Płaszcz"],
  amulet: ["Amulet", "Talizman", "Medalion", "Wisior"],
};
const rarityAdjectives = {
  common: ["Drewniany", "Żelazny", "Zniszczony", "Prosty"],
  uncommon: ["Stalowy", "Hartowany", "Wzmocniony", "Szlifowany"],
  rare: ["Srebrny", "Runiczny", "Błękitny", "Trójkątny"],
  epic: ["Kryształowy", "Pentagonalny", "Zaklęty", "Heksagonalny"],
  legendary: ["Izometryczny", "Płomienny", "Burzowy", "Starożytny"],
  mythic: ["Pradawny", "Niebiański", "Doskonały", "Sześcienny"],
};

const statLabels = { dmg: "DMG", hp: "HP", reduction: "redukcji" };

const slotNames = { weapon: "Broń", armor: "Zbroja", amulet: "Amulet" };
const slotIcons = {
  weapon:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" x2="19" y1="19" y2="13"/><line x1="16" x2="20" y1="16" y2="20"/></svg>',
  armor:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5l4-2c1 1.5 2.5 2 4 2s3-.5 4-2l4 2-2 5-2-1v12H8V9l-2 1z"/></svg>',
  amulet:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="15" r="5"/><path d="M8 3l4 7 4-7"/></svg>',
};
