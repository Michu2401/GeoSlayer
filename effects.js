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

function applyEnemyLook(boss) {
  const size = boss
    ? pickRandom(enemyLooks.bossSizes)
    : pickRandom(enemyLooks.sizes);
  const shape = enemyLooks.shapes[pickRandom(Object.keys(enemyLooks.shapes))];
  ui.enemy.className = "enemy";
  ui.enemy.innerHTML =
    '<svg viewBox="0 0 100 100" fill="currentColor">' + shape + "</svg>";
  ui.enemy.style.cssText =
    "width:" +
    size +
    "px;height:" +
    size +
    "px;color:" +
    pickRandom(enemyLooks.colors);
  ui.enemy.classList.toggle("boss", boss);
  void ui.enemy.offsetWidth;
  ui.enemy.classList.add(pickRandom(enemyLooks.entries));
  ui.enemyName.textContent = boss ? config.bossName : config.enemyName;
  ui.enemyName.classList.toggle("boss-name", boss);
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