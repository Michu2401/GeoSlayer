function popNumber(wrap, text, kind, dx, dy) {
  const node = document.createElement("div");
  node.className = "pop " + kind;
  node.textContent = text;
  node.style.setProperty("--dx", dx + "px");
  node.style.setProperty("--dy", dy + "px");
  wrap.appendChild(node);
  node.addEventListener("animationend", () => node.remove());
  return node;
}

function showDmg(dmg, kind) {
  popNumber(ui.enemyWrap, "-" + dmg, kind, randomBetween(-40, 40), -70);
}

function showHeroDmg(dmg) {
  const angle = randomBetween(0, Math.PI * 2);
  const radius = randomBetween(60, 85);
  popNumber(
    ui.hero,
    "-" + dmg,
    "theirs",
    Math.cos(angle) * radius,
    Math.sin(angle) * radius,
  );
  ui.heroBody.classList.remove("shake");
  void ui.heroBody.offsetWidth;
  ui.heroBody.classList.add("shake");
}

function flashEnemy() {
  ui.enemy.classList.remove("enemy-hit");
  void ui.enemy.offsetWidth;
  ui.enemy.classList.add("enemy-hit");
}

const enemyWaveA = "M0 4Q10 0 20 4T40 4T60 4T80 4T100 4T120 4T140 4V130H0Z";
const enemyWaveB = "M0 8Q10 12 20 8T40 8T60 8T80 8T100 8T120 8T140 8V130H0Z";

function buildEnemySvg(def, liquid, level, boss) {
  const bubbles =
    '<circle class="fx-bubble" cx="34" cy="54" r="3"/>' +
    '<circle class="fx-bubble" cx="54" cy="54" r="2.2" style="animation-delay:-1.1s"/>' +
    '<circle class="fx-bubble" cx="68" cy="54" r="3.4" style="animation-delay:-2.2s"/>';
  let extras = "";
  if (boss) {
    const shard = '<polygon points="50,-8 55,-2 50,4 45,-2"';
    extras =
      '<g class="aura" fill="none" stroke="#d4a24c" stroke-width="3" ' +
      'transform="translate(50 50) scale(1.08) translate(-50 -50)">' + def.outline + "</g>" +
      '<g class="boss-orbit" fill="#ffd966">' + shard + "/>" +
      shard + ' transform="rotate(120 50 50)"/>' +
      shard + ' transform="rotate(240 50 50)"/></g>';
  }
  return (
    '<svg viewBox="0 0 100 100" fill="currentColor">' +
    '<defs><clipPath id="enemy-clip">' + def.outline + "</clipPath></defs>" +
    '<g class="react"><g class="body ' + def.idle + '">' +
    '<g class="shell">' + def.outline + "</g>" +
    '<g clip-path="url(#enemy-clip)">' +
    '<g style="transform:translateY(' + level + 'px)">' +
    '<path class="fx-wave-a" fill="' + liquid + '" d="' + enemyWaveA + '"/>' +
    '<path class="fx-wave-b" fill="#fff" fill-opacity=".22" d="' + enemyWaveB + '"/>' +
    bubbles + "</g>" + def.shade +
    '<ellipse cx="34" cy="30" rx="16" ry="7" fill="#fff" fill-opacity=".28" transform="rotate(-35 34 30)"/>' +
    "</g>" +
    '<g fill="none" stroke="#000" stroke-opacity=".3" stroke-width="2.5" stroke-linejoin="round">' +
    def.outline + "</g>" + extras + "</g></g></svg>"
  );
}

function applyEnemyLook(boss, forcedShape) {
  const shapeKey = forcedShape || pickRandom(Object.keys(enemyShapes));
  const def = enemyShapes[shapeKey];
  const palette = pickRandom(enemyPalettes);
  const size = boss ? pickRandom(bossSizes) : pickRandom(enemySizes);
  state.enemyShape = shapeKey;
  state.enemyExits = boss ? bossExits : def.exits;
  ui.enemy.className = "enemy";
  ui.enemy.innerHTML = buildEnemySvg(def, palette.liquid, randomBetween(32, 46), boss);
  ui.enemy.style.cssText =
    "width:" + size + "px;height:" + size + "px;color:" + palette.shell + ";--glow:" + palette.glow;
  ui.enemy.classList.toggle("boss", boss);
  void ui.enemy.offsetWidth;
  ui.enemy.classList.add(pickRandom(boss ? bossEntries : def.entries));
  ui.enemyName.textContent = boss ? config.bossName : config.enemyName;
  ui.enemyName.classList.toggle("boss-name", boss);
}

function playEnemyAttack() {
  if (reduceMotion) {
    return;
  }
  ui.enemy.classList.remove("enemy-attack");
  void ui.enemy.offsetWidth;
  ui.enemy.classList.add("enemy-attack");
}

function playLevelUp() {
  popNumber(ui.levelPanel, "Poziom " + state.level + "!", "levelup", 0, 46);
  if (reduceMotion) {
    return;
  }
  gsap
    .timeline()
    .to(ui.levelPanel, { scale: 1.12, duration: 0.15, ease: "power2.out" })
    .to(ui.levelPanel, {
      scale: 1,
      duration: 0.6,
      ease: "elastic.out(1, 0.4)",
    });
}

function shakeScreen() {
  if (reduceMotion) {
    return;
  }
  gsap.fromTo(
    ui.clickReceiver,
    { x: -6 },
    {
      x: 6,
      duration: 0.05,
      repeat: 5,
      yoyo: true,
      ease: "none",
      clearProps: "x",
    },
  );
}

function showDrop(item, soldFor) {
  const rarity = rarities[item.rarity];
  let text =
    rarity.label + " | " + item.name + " (" + formatItemStat(item) + ")";
  if (soldFor !== null) {
    text = "Plecak pełny, sprzedano: " + text + " +" + soldFor + " GP";
  }
  const node = popNumber(
    ui.enemyWrap,
    text,
    "drop drop-" + item.rarity,
    0,
    -110,
  );
  node.style.color = rarity.color;
}

let activeParticles = 0;

function addParticle(className, x, y, style, seconds) {
  const node = document.createElement("span");
  node.className = "particle " + className;
  node.style.cssText = "left:" + x + "px;top:" + y + "px;animation-duration:" + seconds + "s;" + style;
  ui.fxLayer.appendChild(node);
  activeParticles = activeParticles + 1;
  node.addEventListener("animationend", () => {
    node.remove();
    activeParticles = activeParticles - 1;
  });
}

function spawnBurst(x, y, kind) {
  const def = burstKinds[kind];
  if (reduceMotion || activeParticles > config.maxParticles) {
    return;
  }
  if (def.ring) {
    addParticle("ring", x, y, "color:" + def.color + ";", 0.45);
  }
  for (let i = 0; i < def.count; i++) {
    const angle = randomBetween(0, Math.PI * 2);
    const dist = randomBetween(def.distMin, def.distMax);
    const size = randomBetween(def.sizeMin, def.sizeMax);
    const style =
      "width:" + size + "px;height:" + size + "px;color:" + def.color +
      ";--dx:" + Math.cos(angle) * dist + "px;--dy:" + Math.sin(angle) * dist +
      "px;--rot:" + randomBetween(-200, 200) + "deg;";
    addParticle(def.shape, x, y, style, def.seconds);
  }
}

function spawnClickFx(event) {
  const arena = ui.clickReceiver.getBoundingClientRect();
  spawnBurst(event.clientX - arena.left, event.clientY - arena.top, "click");
}

function spawnDroneFx() {
  const arena = ui.clickReceiver.getBoundingClientRect();
  const enemy = ui.enemy.getBoundingClientRect();
  spawnBurst(
    enemy.left + enemy.width / 2 - arena.left,
    enemy.top + enemy.height / 2 - arena.top,
    "drone",
  );
}