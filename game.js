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

function dealDamage(dmg) {
  if (state.isCoolingDown || state.isDefeated) {
    return;
  }
  state.enemyHp = Math.max(0, state.enemyHp - dmg);
  flashEnemy();
  showDmg(dmg);
  updateHpStatus();
  if (state.enemyHp <= 0) {
    handleEnemyDefeated();
  }
}

function handleEnemyDefeated() {
  state.isCoolingDown = true;
  ui.enemy.classList.add(pickRandom(enemyLooks.exits));
  const boss = isBoss(state.enemyNumber);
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