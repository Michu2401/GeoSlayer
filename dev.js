function testDrops(rolls, boss) {
  const counts = { none: 0 };
  for (const key of rarityOrder) {
    counts[key] = 0;
  }
  for (let i = 0; i < rolls; i++) {
    const item = rollItem(1, boss);
    const key = item === null ? "none" : item.rarity;
    counts[key] = counts[key] + 1;
  }
  console.table(counts);
}

function testIds(count) {
  const ids = new Set();
  for (let i = 0; i < count; i++) {
    ids.add(createItem("weapon", 1, "common").id);
  }
  return ids.size;
}

function giveItem(slot, level, rarity) {
  const item = createItem(slot, level, rarity);
  if (!addToInventory(item)) {
    console.warn("Plecak pełny");
    return null;
  }
  saveGame();
  return item;
}

function showInventory() {
  console.table(state.inventory);
  console.table(state.equipped);
}

function autoKill(ms) {
  config.enemyBaseDmg = 0;
  return setInterval(() => dealDamage(99999), ms);
}

function fakeAbsence(seconds) {
  state.lastPlayed = Date.now() - seconds * 1000;
  checkOffline();
}
function previewEnemy(shape, boss) {
  applyEnemyLook(boss === true, shape);
}

function previewWorld(sky, grass, earth, extra) {
  paintWorld({ sky: sky, grass: grass, earth: earth, extra: extra });
}

function previewTime(name) {
  ui.clickReceiver.dataset.time = name;
}

function burstTest(kind) {
  const arena = ui.clickReceiver.getBoundingClientRect();
  spawnBurst(arena.width / 2, arena.height / 2, kind);
}
