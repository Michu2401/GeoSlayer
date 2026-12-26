const balanceTargets = { stage1: 2, stage20: 6 };
const costKeys = {
  dmg: "dmgBaseUpgradeCost",
  hp: "hpBaseUpgradeCost",
  reduction: "reductionBaseUpgradeCost",
  auto: "autoBaseCost",
};

function targetMinutes(stage) {
  const t = Math.min(1, (stage - 1) / 19);
  return roundTo2(
    balanceTargets.stage1 + (balanceTargets.stage20 - balanceTargets.stage1) * t,
  );
}

function withBuild(build, fn) {
  const saved = {
    levels: state.levels,
    skills: state.skills,
    equipped: state.equipped,
  };
  state.levels = build.levels;
  state.skills = build.skills;
  state.equipped = build.equipped;
  try {
    return fn();
  } finally {
    state.levels = saved.levels;
    state.skills = saved.skills;
    state.equipped = saved.equipped;
  }
}

function makeBuild(levels, skills) {
  return {
    levels: { dmg: 0, hp: 0, reduction: 0, auto: 0, ...levels },
    skills: { dmg: 0, hp: 0, reduction: 0, ...skills },
    equipped: { weapon: null, armor: null, amulet: null },
  };
}

function readBuildStats(build) {
  return withBuild(build, () => ({
    dmg: getHeroDmg(),
    maxHp: getHeroMaxHp(),
    reduction: getReduction(),
    autoDmg: build.levels.auto > 0 ? getAutoDmg() : 0,
    autoMs: getAutoInterval() + config.droneAttackTime,
  }));
}

function calcDps(stats, cps) {
  const click = stats.dmg * cps;
  const drone = stats.autoDmg > 0 ? stats.autoDmg / (stats.autoMs / 1000) : 0;
  return roundTo2(click + drone);
}

function cheapestUpgrade(build) {
  let best = Infinity;
  for (const name of Object.keys(upgrades)) {
    const level = build.levels[name];
    if (level >= upgrades[name].maxLevel) {
      continue;
    }
    best = Math.min(best, calcUpgradeCost(config[costKeys[name]], level));
  }
  return best;
}

function balanceStage(stage, build, cps = 3) {
  const stats = readBuildStats(build);
  const dps = calcDps(stats, cps);
  const rows = {};
  for (const boss of [false, true]) {
    const hp = calcEnemyMaxHp(stage, boss);
    const perHit = roundTo2(calcEnemyDmg(stage, boss) * (1 - stats.reduction / 100));
    const attackSec = calcAttackInterval(stage, boss) / 1000;
    const ttk = dps > 0 ? hp / dps : Infinity;
    const hitsToDie = perHit > 0 ? Math.ceil(stats.maxHp / perHit) : Infinity;
    const dieSec = hitsToDie * attackSec;
    rows[boss ? "boss" : "zwykły"] = {
      HP: hp,
      "czas zabicia (s)": roundTo2(ttk),
      "obrażenia na cios": perHit,
      "ciosów do śmierci": hitsToDie,
      "czas do śmierci (s)": roundTo2(dieSec),
      zapas: roundTo2(dieSec / ttk),
      "nagroda GP": calcReward(boss, stage),
      "nagroda XP": calcXpReward(boss, stage),
    };
  }
  console.table(rows);

  const probe = { ...build, stage: stage, gold: 0, xp: 0, level: 1, points: 0, time: 0 };
  const run = simRunStage(probe, { cps: cps, first: [] }, false);
  if (run.cleared) {
    const perSec = probe.gold / run.seconds;
    const cost = cheapestUpgrade(build);
    console.log(
      "Cały etap: " + roundTo2(run.seconds) + " s, zarobek " + probe.gold +
        " GP (" + roundTo2(perSec) + " GP/s). Najtańsze ulepszenie: " + cost +
        " GP, czyli co " + roundTo2(cost / perSec) + " s.",
    );
  } else {
    console.log("Ten bohater nie przeżyje całego etapu " + stage + ".");
  }
  return rows;
}

function simLevelUp(sim) {
  while (sim.xp >= calcXpToNext(sim.level)) {
    sim.xp = sim.xp - calcXpToNext(sim.level);
    sim.level = sim.level + 1;
    sim.points = sim.points + 1;
  }
  while (sim.points >= calcSkillCost()) {
    const name = withBuild(sim, getNextSkill);
    sim.points = sim.points - calcSkillCost();
    sim.skills[name] = sim.skills[name] + 1;
  }
}

function simBuy(sim, name) {
  const level = sim.levels[name];
  if (level >= upgrades[name].maxLevel) {
    return false;
  }
  const cost = calcUpgradeCost(config[costKeys[name]], level);
  if (cost > sim.gold) {
    return false;
  }
  sim.gold = sim.gold - cost;
  sim.levels[name] = level + 1;
  return true;
}

function simBuyBest(sim, first) {
  let bought = true;
  while (bought) {
    bought = false;
    for (const name of first) {
      if (simBuy(sim, name)) {
        bought = true;
        break;
      }
    }
    if (bought) {
      continue;
    }
    let best = null;
    let bestCost = Infinity;
    for (const name of Object.keys(upgrades)) {
      const level = sim.levels[name];
      if (level >= upgrades[name].maxLevel) {
        continue;
      }
      const cost = calcUpgradeCost(config[costKeys[name]], level);
      if (cost <= sim.gold && cost < bestCost) {
        best = name;
        bestCost = cost;
      }
    }
    if (best !== null) {
      simBuy(sim, best);
      bought = true;
    }
  }
}

function simRunStage(sim, opt, buy) {
  const start = sim.time;
  if (buy) {
    simLevelUp(sim);
    simBuyBest(sim, opt.first);
  }
  let hp = readBuildStats(sim).maxHp;
  for (let n = 1; n <= config.maxEnemyWave; n++) {
    const stats = readBuildStats(sim);
    const dps = calcDps(stats, opt.cps);
    if (dps <= 0) {
      return { cleared: false, seconds: Infinity };
    }
    const boss = isBoss(n);
    const ttk = calcEnemyMaxHp(sim.stage, boss) / dps;
    const attackSec = calcAttackInterval(sim.stage, boss) / 1000;
    const perHit = roundTo2(calcEnemyDmg(sim.stage, boss) * (1 - stats.reduction / 100));
    const hits = Math.floor(ttk / attackSec);
    if (perHit * hits >= hp) {
      sim.time = sim.time + Math.ceil(hp / perHit) * attackSec;
      return { cleared: false, seconds: sim.time - start };
    }
    hp = hp - perHit * hits;
    sim.time = sim.time + ttk + config.cooldownTime / 1000;
    sim.gold = sim.gold + calcReward(boss, sim.stage);
    sim.xp = sim.xp + calcXpReward(boss, sim.stage);
    if (buy) {
      simLevelUp(sim);
      simBuyBest(sim, opt.first);
    }
  }
  return { cleared: true, seconds: sim.time - start };
}

function simDescribe(sim, before, deathsBefore, cleared) {
  const seconds = sim.time - before;
  const target = targetMinutes(sim.stage);
  const stats = readBuildStats(sim);
  let rating = "ok";
  if (!cleared) {
    rating = "ZABLOKOWANY";
  } else if (seconds / 60 < target * 0.5) {
    rating = "za szybko";
  } else if (seconds / 60 > target * 2) {
    rating = "za wolno";
  }
  return {
    etap: sim.stage,
    "czas (min)": roundTo2(seconds / 60),
    "cel (min)": target,
    ocena: rating,
    zgony: sim.deaths - deathsBefore,
    "razem (min)": roundTo2(sim.time / 60),
    poziom: sim.level,
    "D/H/R/A": [sim.levels.dmg, sim.levels.hp, sim.levels.reduction, sim.levels.auto].join("/"),
    DMG: stats.dmg,
    maxHP: stats.maxHp,
    "red %": roundTo2(stats.reduction),
  };
}

function simulate(options) {
  const opt = {
    cps: 3,
    toStage: 20,
    maxMinutes: 600,
    respawnSeconds: 2,
    maxDeaths: 40,
    startGold: 0,
    first: ["auto"],
    startLevels: {},
    startSkills: {},
    ...options,
  };
  const sim = {
    ...makeBuild(opt.startLevels, opt.startSkills),
    stage: 1,
    gold: opt.startGold,
    xp: 0,
    level: 1,
    points: 0,
    time: 0,
    deaths: 0,
  };
  const rows = [];
  while (sim.stage <= opt.toStage && sim.time < opt.maxMinutes * 60) {
    const before = sim.time;
    const deathsBefore = sim.deaths;
    let cleared = false;
    while (!cleared && sim.deaths - deathsBefore <= opt.maxDeaths) {
      cleared = simRunStage(sim, opt, true).cleared;
      if (!cleared) {
        sim.deaths = sim.deaths + 1;
        sim.time = sim.time + opt.respawnSeconds;
      }
    }
    rows.push(simDescribe(sim, before, deathsBefore, cleared));
    if (!cleared) {
      break;
    }
    sim.stage = sim.stage + 1;
  }
  console.table(rows);
  return sim;
}

function tryConfig(changes, options) {
  const saved = {};
  for (const key of Object.keys(changes)) {
    saved[key] = config[key];
    config[key] = changes[key];
  }
  try {
    return simulate(options);
  } finally {
    for (const key of Object.keys(saved)) {
      config[key] = saved[key];
    }
  }
}