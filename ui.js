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
  eqToggle: document.querySelector(".eq-toggle"),
  eqPanel: document.querySelector(".eq-panel"),
  eqClose: document.querySelector(".eq-panel .panel-close"),
  eqSlots: document.querySelector(".eq-slots"),
  eqGrid: document.querySelector(".eq-grid"),
  eqCount: document.querySelector(".eq-count"),
  eqDetail: document.querySelector(".eq-detail"),
  autoUpgrade: document.querySelector(".auto-upgrade"),
  drone: document.querySelector(".drone"),
  offlinePopup: document.querySelector(".offline-popup"),
  offlineText: document.querySelector(".offline-text"),
  offlineOk: document.querySelector(".offline-ok"),
  sky: document.querySelector(".sky"),
  skyExtra: document.querySelector(".sky-extra"),
  fxLayer: document.querySelector(".fx-layer"),
};

function mountBar(bar) {
  bar.innerHTML =
    '<div class="ghost"></div><div class="fill"><div class="wave w1"></div><div class="wave w2"></div></div><span class="num"></span>';
}

function drawBar(bar, current, max) {
  const percent = Math.min(100, (current / max) * 100);
  bar.querySelector(".fill").style.width = percent + "%";
  bar.querySelector(".ghost").style.width = percent + "%";
  bar.querySelector(".num").textContent = roundTo2(current);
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
  applyWorld();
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

function updateAutoButton() {
  const level = state.levels.auto;
  if (level >= config.autoMaxLevel) {
    ui.autoUpgrade.disabled = true;
    ui.autoUpgrade.textContent =
      "Dron: MAX, co " + roundTo2(getAutoInterval() / 1000) + " s";
    return;
  }
  const cost = calcUpgradeCost(config.autoBaseCost, level);
  ui.autoUpgrade.disabled = state.currency < cost;
  if (level === 0) {
    ui.autoUpgrade.textContent = "Dron: odblokuj, koszt " + cost;
  } else {
    ui.autoUpgrade.textContent =
      "Dron: co " + roundTo2(getAutoInterval() / 1000) + " s, koszt " + cost;
  }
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
  updateAutoButton();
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

function formatItemStat(item) {
  const suffix = item.stat === "reduction" ? "%" : "";
  return "+" + item.value + suffix + " " + statLabels[item.stat];
}

let selected = null;
let sellArmedId = null;
let eqNote = "";

function makeEl(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

function makeIcon(slot) {
  const icon = makeEl("span", "eq-icon");
  icon.innerHTML = slotIcons[slot];
  return icon;
}

function getSelectedItem() {
  if (selected === null) {
    return null;
  }
  if (selected.source === "slot") {
    return state.equipped[selected.slot];
  }
  const index = findInventoryIndex(selected.id);
  return index === -1 ? null : state.inventory[index];
}

function renderSlots() {
  ui.eqSlots.replaceChildren();
  for (const slot of equipSlots) {
    const item = state.equipped[slot];
    const button = makeEl("button", "eq-slot");
    button.dataset.action = "select-slot";
    button.dataset.slot = slot;
    button.disabled = item === null;
    button.appendChild(makeIcon(slot));
    button.appendChild(makeEl("span", "eq-slot-name", slotNames[slot]));
    if (item !== null) {
      button.style.color = rarities[item.rarity].color;
      button.appendChild(makeEl("span", "eq-slot-stat", formatItemStat(item)));
    }
    if (
      selected !== null &&
      selected.source === "slot" &&
      selected.slot === slot
    ) {
      button.classList.add("eq-selected");
    }
    ui.eqSlots.appendChild(button);
  }
}

function renderGrid() {
  ui.eqGrid.replaceChildren();
  for (let i = 0; i < config.inventoryCapacity; i++) {
    const item = state.inventory[i];
    if (item === undefined) {
      ui.eqGrid.appendChild(makeEl("div", "eq-empty"));
      continue;
    }
    const rarity = rarities[item.rarity];
    const button = makeEl("button", "eq-item");
    button.dataset.action = "select-bag";
    button.dataset.id = item.id;
    button.style.color = rarity.color;
    button.title = item.name;
    button.setAttribute("aria-label", rarity.label + " " + item.name);
    button.appendChild(makeIcon(item.slot));
    button.appendChild(makeEl("span", "eq-level", item.level));
    if (
      selected !== null &&
      selected.source === "bag" &&
      selected.id === item.id
    ) {
      button.classList.add("eq-selected");
    }
    ui.eqGrid.appendChild(button);
  }
}

function makeAction(label, action, extraClass) {
  const button = makeEl("button", "eq-action " + extraClass, label);
  button.dataset.action = action;
  return button;
}

function formatDiff(item) {
  const current = state.equipped[item.slot];
  if (current === null) {
    return { text: "Slot jest pusty", className: "eq-better" };
  }
  const diff = roundTo2(item.value - current.value);
  const suffix = item.stat === "reduction" ? "%" : "";
  const sign = diff > 0 ? "+" : "";
  let className = "eq-detail-meta";
  if (diff > 0) {
    className = "eq-better";
  } else if (diff < 0) {
    className = "eq-worse";
  }
  return {
    text:
      sign +
      diff +
      suffix +
      " " +
      statLabels[item.stat] +
      " względem założonego",
    className: className,
  };
}

function renderDetail() {
  ui.eqDetail.replaceChildren();
  const item = getSelectedItem();
  if (item === null) {
    const hint =
      eqNote !== "" ? eqNote : "Wybierz przedmiot, żeby zobaczyć szczegóły.";
    ui.eqDetail.appendChild(makeEl("p", "eq-hint", hint));
    return;
  }
  const rarity = rarities[item.rarity];
  const title = makeEl("p", "eq-detail-name", item.name);
  title.style.color = rarity.color;
  ui.eqDetail.appendChild(title);
  ui.eqDetail.appendChild(
    makeEl(
      "p",
      "eq-detail-meta",
      rarity.label + " | poziom " + item.level + " | " + slotNames[item.slot],
    ),
  );
  ui.eqDetail.appendChild(makeEl("p", "eq-detail-stat", formatItemStat(item)));

  const actions = makeEl("div", "eq-actions");
  if (selected.source === "bag") {
    const diff = formatDiff(item);
    ui.eqDetail.appendChild(makeEl("p", diff.className, diff.text));
    actions.appendChild(makeAction("Załóż", "equip", ""));
    const price = calcSellPrice(item);
    const armed = sellArmedId === item.id;
    actions.appendChild(
      makeAction(
        armed ? "Na pewno? +" + price + " GP" : "Sprzedaj (+" + price + " GP)",
        "sell",
        armed ? "danger" : "secondary",
      ),
    );
  } else {
    actions.appendChild(makeAction("Zdejmij", "unequip", ""));
  }
  actions.appendChild(makeAction("Zamknij", "close-detail", "secondary"));
  ui.eqDetail.appendChild(actions);
  if (eqNote !== "") {
    ui.eqDetail.appendChild(makeEl("p", "eq-worse", eqNote));
  }
}

function updateEquipmentPanel() {
  renderSlots();
  renderGrid();
  renderDetail();
  ui.eqCount.textContent =
    "Plecak: " + state.inventory.length + " / " + config.inventoryCapacity;
}

function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return hours + " h " + minutes + " min";
  }
  return minutes + " min";
}

function showOfflinePopup(seconds, reward, levelsGained) {
  const used = Math.min(seconds, config.offlineMaxSeconds);
  let text = "Nieobecność: " + formatDuration(used);
  if (seconds > config.offlineMaxSeconds) {
    text = text + " (limit " + formatDuration(config.offlineMaxSeconds) + ")";
  }
  if (reward === null) {
    text =
      text +
      "\nBohater nie przetrwałby walki na tym etapie, więc dron nic nie zarobił. Wzmocnij bohatera.";
  } else {
    text =
      text +
      "\nDron zarobił:\n+" +
      reward.gold +
      " Geo-Points\n+" +
      reward.xp +
      " XP";
    if (levelsGained > 0) {
      text = text + "\nAwans: poziom " + state.level;
    }
  }
  ui.offlineText.textContent = text;
  ui.offlinePopup.classList.remove("komunikat-hidden");
}

let worldStage = 0;
let lastLook = { sky: -1, grass: -1, earth: -1, extra: -1 };

function pickDifferent(count, last) {
  let index = Math.floor(randomBetween(0, count));
  if (index === last) {
    index = (index + 1) % count;
  }
  return index;
}

function paintWorld(look) {
  const sky = skies[look.sky];
  const style = ui.clickReceiver.style;
  style.setProperty("--sky-base", sky.upper);
  style.setProperty(
    "--sky",
    "linear-gradient(" + sky.top + " 0%, " + sky.upper + " 38%, " + sky.lower + " 70%, " + sky.horizon + " 100%)",
  );
  style.setProperty("--sun", "radial-gradient(circle at 84% 8%, " + sky.sun + "cc, transparent 40%)");
  style.setProperty("--cloud", sky.cloud);
  style.setProperty("--grass", grasses[look.grass].color);
  style.setProperty("--earth", earths[look.earth].color);
  ui.skyExtra.className = "sky-extra extra-" + extras[look.extra].key;
}

function applyWorld() {
  if (state.stage === worldStage) {
    return;
  }
  const first = worldStage === 0;
  worldStage = state.stage;
  lastLook = {
    sky: pickDifferent(skies.length, lastLook.sky),
    grass: pickDifferent(grasses.length, lastLook.grass),
    earth: pickDifferent(earths.length, lastLook.earth),
    extra: pickDifferent(extras.length, lastLook.extra),
  };
  paintWorld(lastLook);
  if (!first && !reduceMotion) {
    gsap.fromTo(ui.sky, { opacity: 0.15 }, { opacity: 1, duration: 1.2, ease: "power1.out" });
  }
}

function getTimeOfDay() {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 10) {
    return "morning";
  }
  if (hour >= 10 && hour < 17) {
    return "day";
  }
  if (hour >= 17 && hour < 21) {
    return "evening";
  }
  return "night";
}

function applyTimeOfDay() {
  ui.clickReceiver.dataset.time = getTimeOfDay();
}