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

function updateWaveNumber() {
  ui.enemyWaveNumber.textContent =
    "Przeciwnik " + state.enemyNumber + "/" + config.maxEnemyWave;
}

function updateStage() {
  ui.stageNumber.textContent = "Stage " + state.stage;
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
