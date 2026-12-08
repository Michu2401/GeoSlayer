const config = {
  baseHP: 80,
  heroBaseHp: 10,
  hpGrowth: 1.15,
  cooldownTime: 500,
  enemyCooldownTime: 1000,
  maxEnemyWave: 10,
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
  skillCost: 1,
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
  maxParticles: 80,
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

const enemyShapes = {
  circle: {
    outline: '<circle cx="50" cy="50" r="46"/>',
    shade: "",
    idle: "idle-squish",
    entries: ["in-drop", "in-rise"],
    exits: ["out-splat"],
  },
  square: {
    outline: '<rect x="6" y="6" width="88" height="88" rx="6"/>',
    shade: "",
    idle: "idle-heavy",
    entries: ["in-drop", "in-left"],
    exits: ["out-crash"],
  },
  triangle: {
    outline: '<polygon points="50,6 95,92 5,92"/>',
    shade: "",
    idle: "idle-twitch",
    entries: ["in-left", "in-right"],
    exits: ["out-shatter"],
  },
  pentagon: {
    outline: '<polygon points="50,4 96,38 78,94 22,94 4,38"/>',
    shade: "",
    idle: "idle-float",
    entries: ["in-zoom", "in-rise"],
    exits: ["out-burst"],
  },
  hexagon: {
    outline: '<polygon points="26,6 74,6 98,50 74,94 26,94 2,50"/>',
    shade: "",
    idle: "idle-float",
    entries: ["in-zoom", "in-left"],
    exits: ["out-burst"],
  },
  cube: {
    outline: '<polygon points="50,4 94,27 94,73 50,96 6,73 6,27"/>',
    shade:
      '<polygon points="50,4 94,27 50,50 6,27" fill="#fff" fill-opacity=".3"/>' +
      '<polygon points="94,27 50,50 50,96 94,73" fill="#000" fill-opacity=".26"/>',
    idle: "idle-heavy",
    entries: ["in-drop"],
    exits: ["out-crash"],
  },
};
const enemyPalettes = [
  { shell: "#b0463f", liquid: "#ffc46b", glow: "#ff7b5c" },
  { shell: "#c98a3a", liquid: "#6fd3c4", glow: "#ffd27a" },
  { shell: "#7f9a45", liquid: "#d7f08a", glow: "#c5ee6a" },
  { shell: "#3f9a8a", liquid: "#8fd3ff", glow: "#65e6e0" },
  { shell: "#7a62a8", liquid: "#f08fc0", glow: "#c9a8ff" },
  { shell: "#4f79a8", liquid: "#7ee0a0", glow: "#7fb7ff" },
];
const enemySizes = [88, 104, 120, 136];
const bossSizes = [150, 170, 190];
const bossEntries = ["in-drop", "in-zoom"];
const bossExits = ["out-burst", "out-shrink"];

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

const skies = [
  {
    name: "Poranek",
    top: "#64bceb",
    upper: "#8ed8f5",
    lower: "#a7e6e0",
    horizon: "#fff0ce",
    sun: "#fff0ce",
    cloud: "#ffffff",
  },
  {
    name: "Różowy zmierzch",
    top: "#7f7fd5",
    upper: "#b49be0",
    lower: "#f2a7c3",
    horizon: "#ffd9b8",
    sun: "#ffe9c7",
    cloud: "#ffe6f0",
  },
  {
    name: "Złoty zachód",
    top: "#4a6fa5",
    upper: "#e0a17a",
    lower: "#f6c177",
    horizon: "#ffe2a6",
    sun: "#fff3c4",
    cloud: "#ffe9cf",
  },
  {
    name: "Lawenda",
    top: "#5b4fb0",
    upper: "#8f7fe0",
    lower: "#c4b1f2",
    horizon: "#f3e3ff",
    sun: "#efe3ff",
    cloud: "#e8defa",
  },
  {
    name: "Turkus",
    top: "#1f7a8c",
    upper: "#3fb0b7",
    lower: "#8de0cf",
    horizon: "#e2fff2",
    sun: "#e2fff2",
    cloud: "#e3fbf5",
  },
  {
    name: "Głęboki błękit",
    top: "#2f6fc8",
    upper: "#5aa2ee",
    lower: "#9ccaf5",
    horizon: "#e1f1ff",
    sun: "#fffbe0",
    cloud: "#ffffff",
  },
  {
    name: "Burza",
    top: "#3b4a63",
    upper: "#5d7192",
    lower: "#8aa0bd",
    horizon: "#c3d0e0",
    sun: "#dfe8f5",
    cloud: "#aebbd0",
  },
  {
    name: "Zorza",
    top: "#0f2b46",
    upper: "#1d5b6b",
    lower: "#2f9a8a",
    horizon: "#86e0b8",
    sun: "#c4ffe6",
    cloud: "#5fa9a0",
  },
  {
    name: "Noc",
    top: "#0a0e2c",
    upper: "#172055",
    lower: "#2a3678",
    horizon: "#46509a",
    sun: "#f4f1d8",
    cloud: "#4b5594",
  },
  {
    name: "Wulkan",
    top: "#24152a",
    upper: "#4e2338",
    lower: "#a64035",
    horizon: "#ee8a4a",
    sun: "#ffa046",
    cloud: "#7a4252",
  },
];
const grasses = [
  { name: "Szałwia", color: "#9dbd91" },
  { name: "Soczysta", color: "#7fbf6a" },
  { name: "Oliwka", color: "#b5c76a" },
  { name: "Morska", color: "#6fb39c" },
  { name: "Lodowa", color: "#9cc3e0" },
  { name: "Piaskowa", color: "#d8c07a" },
  { name: "Różowy mech", color: "#c99ac0" },
  { name: "Śnieg", color: "#e8e6dc" },
  { name: "Leśna", color: "#5f9e6e" },
  { name: "Rdzawa", color: "#d9855a" },
];
const earths = [
  { name: "Szaro-fiolet", color: "#827d91" },
  { name: "Brąz", color: "#8a7766" },
  { name: "Łupek", color: "#6f7f8f" },
  { name: "Fiolet", color: "#7d6f9a" },
  { name: "Terakota", color: "#9a6a5a" },
  { name: "Turkusowy kamień", color: "#5f7a7a" },
  { name: "Piaskowiec", color: "#8f8a7a" },
  { name: "Granat", color: "#4a4f66" },
  { name: "Śliwka", color: "#7a5f6f" },
  { name: "Węgiel", color: "#5a5a5a" },
];
const extras = [
  { key: "stars", name: "Gwiazdy" },
  { key: "birds", name: "Ptaki" },
  { key: "fireflies", name: "Świetliki" },
  { key: "rocks", name: "Unoszące się kamienie" },
  { key: "rays", name: "Promienie światła" },
  { key: "shooting", name: "Spadające gwiazdki" },
  { key: "petals", name: "Płatki" },
  { key: "bubbles", name: "Bańki" },
  { key: "embers", name: "Iskry" },
  { key: "snow", name: "Śnieg" },
];

const burstKinds = {
  click: { count: 7, color: "#f7c96b", shape: "shard-square", distMin: 28, distMax: 56, sizeMin: 5, sizeMax: 9, seconds: 0.5, ring: true },
  drone: { count: 9, color: "#65e6e0", shape: "shard-tri", distMin: 34, distMax: 72, sizeMin: 6, sizeMax: 11, seconds: 0.6, ring: false },
};