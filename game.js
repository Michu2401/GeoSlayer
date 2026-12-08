let itemSerial = 0;

function checkLevelUp() {
  while (state.xp >= calcXpToNext(state.level)) {
    state.xp = state.xp - calcXpToNext(state.level);
    state.level = state.level + 1;
    state.skillPoints = state.skillPoints + 1;
  }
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

function enemyAttack() {
  if (document.hidden || state.isCoolingDown || state.isDefeated) {
    return;
  }
  playEnemyAttack();
  const damageTaken = roundTo2(state.enemyDmg * (1 - getReduction() / 100));
  state.heroHp = roundTo2(state.heroHp - damageTaken);
  state.heroHp = Math.max(0, state.heroHp);
  updateHeroHp();
  showHeroDmg(damageTaken);
  if (state.heroHp <= 0) {
    heroDefeated();
  }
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
  updateDrone();
  saveGame();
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

function dealDamage(dmg, kind = "mine") {
  if (state.isCoolingDown || state.isDefeated) {
    return;
  }
  state.enemyHp = roundTo2(Math.max(0, state.enemyHp - dmg));
  flashEnemy();
  showDmg(dmg, kind);
  updateHpStatus();
  if (state.enemyHp <= 0) {
    handleEnemyDefeated();
  }
}

function handleEnemyDefeated() {
  state.isCoolingDown = true;
  const boss = isBoss(state.enemyNumber);
  // Czas animacji wyjscia (0.45s w CSS) musi byc krotszy niz cooldownTime
  ui.enemy.classList.add(pickRandom(state.enemyExits));
  if (boss) {
    shakeScreen();
  }
  state.xp = state.xp + calcXpReward(boss, state.stage);
  state.currency = state.currency + calcReward(boss, state.stage);
  handleDrop(rollItem(state.stage, boss));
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

function makeItemId() {
  itemSerial = itemSerial + 1;
  return Date.now().toString(36) + "-" + itemSerial.toString(36);
}

function makeItemName(slot, rarity) {
  return (
    pickRandom(rarityAdjectives[rarity]) + " " + pickRandom(itemNames[slot])
  );
}

function createItem(slot, level, rarity) {
  return {
    id: makeItemId(),
    name: makeItemName(slot, rarity),
    slot: slot,
    rarity: rarity,
    level: level,
    stat: slotStat[slot],
    value: calcItemValue(slot, level, rarity),
  };
}

function rollItem(stage, boss) {
  if (!boss && Math.random() >= config.dropChance) {
    return null;
  }
  const rarity = rollWeighted(getRarityWeights(boss));
  const slot = pickRandom(equipSlots);
  return createItem(slot, stage, rarity);
}

function addToInventory(item) {
  if (state.inventory.length >= config.inventoryCapacity) {
    return false;
  }
  state.inventory.push(item);
  updateEquipmentPanel();
  return true;
}

function findInventoryIndex(id) {
  return state.inventory.findIndex((item) => item.id === id);
}

function afterEquipmentChange() {
  const maxHp = getHeroMaxHp();
  state.heroHp = Math.min(state.heroHp, maxHp);
  updateShop();
  updateHeroHp();
  saveGame();
}

function equipItem(id) {
  const index = findInventoryIndex(id);
  if (index === -1) {
    return false;
  }
  const item = state.inventory[index];
  const old = state.equipped[item.slot];
  state.inventory.splice(index, 1);
  if (old !== null) {
    state.inventory.push(old);
  }
  state.equipped[item.slot] = item;
  afterEquipmentChange();
  return true;
}

function unequipItem(slot) {
  const item = state.equipped[slot];
  if (item === null) {
    return false;
  }
  if (!addToInventory(item)) {
    return false;
  }
  state.equipped[slot] = null;
  afterEquipmentChange();
  return true;
}

function sellItem(id) {
  const index = findInventoryIndex(id);
  if (index === -1) {
    return false;
  }
  const item = state.inventory[index];
  state.currency = state.currency + calcSellPrice(item);
  state.inventory.splice(index, 1);
  updateCurrency();
  updateShop();
  saveGame();
  return true;
}

function handleDrop(item) {
  if (item === null) {
    return;
  }
  if (addToInventory(item)) {
    showDrop(item, null);
    return;
  }
  const price = calcSellPrice(item);
  state.currency = state.currency + price;
  showDrop(item, price);
  if (!ui.eqPanel.classList.contains("side-panel-open")) {
    ui.eqToggle.classList.add("has-new");
  }
}

function handleEquipmentAction(action, id, slot) {
  eqNote = "";
  if (action === "select-bag") {
    selected = { source: "bag", id: id };
    sellArmedId = null;
  } else if (action === "select-slot") {
    selected =
      state.equipped[slot] !== null ? { source: "slot", slot: slot } : null;
    sellArmedId = null;
  } else if (action === "equip") {
    const item = getSelectedItem();
    if (item !== null && equipItem(item.id)) {
      selected = { source: "slot", slot: item.slot };
    }
    sellArmedId = null;
  } else if (action === "unequip") {
    if (selected !== null && unequipItem(selected.slot)) {
      selected = null;
    } else {
      eqNote = "Plecak jest pełny";
    }
  } else if (action === "sell") {
    const item = getSelectedItem();
    if (item !== null && sellArmedId !== item.id) {
      sellArmedId = item.id;
    } else if (item !== null) {
      sellItem(item.id);
      selected = null;
      sellArmedId = null;
    }
  } else if (action === "close-detail") {
    selected = null;
    sellArmedId = null;
  }
  updateEquipmentPanel();
}

function togglePanel(panel) {
  const willOpen = !panel.classList.contains("side-panel-open");
  ui.skillPanel.classList.remove("side-panel-open");
  ui.eqPanel.classList.remove("side-panel-open");
  if (willOpen) {
    panel.classList.add("side-panel-open");
  }
  if (panel === ui.eqPanel && willOpen) {
    ui.eqToggle.classList.remove("has-new");
  }
}

function checkOffline() {
  const seconds = (Date.now() - state.lastPlayed) / 1000;
  if (seconds < config.offlineMinSeconds) {
    return;
  }
  if (state.levels.auto < 1) {
    saveGame();
    return;
  }
  const reward = calcOfflineReward(seconds);
  if (reward === null) {
    saveGame();
    showOfflinePopup(seconds, null, 0);
    return;
  }
  const levelBefore = state.level;
  state.currency = state.currency + reward.gold;
  state.xp = state.xp + reward.xp;
  checkLevelUp();
  updateCurrency();
  updateXp();
  updateShop();
  saveGame();
  showOfflinePopup(seconds, reward, state.level - levelBefore);
}
