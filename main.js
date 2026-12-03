document.querySelectorAll(".bar").forEach(mountBar);
loadGame();
const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const shown = { currency: state.currency };
// Start Gry
setupEnemy();
// Start Gry
setupEnemy();
updateHpStatus();
updateWaveNumber();
updateStage();
updateHeroHp();
updateCurrency();
updateShop();
updateXp();

ui.clickReceiver.addEventListener("click", () => {
  if (state.isCoolingDown || state.isDefeated) {
    return;
  }
  ui.hero.classList.add("hero-attack-animation");
  dealDamage(getHeroDmg());
});

ui.hero.addEventListener("animationend", (event) => {
  if (event.animationName === "hero-attack") {
    ui.hero.classList.remove("hero-attack-animation");
  }

  if (event.animationName === "hero-exit") {
    if (state.dontShowAgain) {
      setTimeout(respawnHero, config.heroRespawnTime);
    } else {
      ui.komunikat.classList.remove("komunikat-hidden");
    }
  }

  if (event.animationName === "hero-return") {
    ui.hero.classList.remove("hero-return");
    state.isDefeated = false;
  }
});

ui.enemy.addEventListener("animationend", (event) => {
  if (event.animationName === "enemy-hit") {
    ui.enemy.classList.remove("enemy-hit");
  }
});

ui.okButton.addEventListener("click", () => {
  state.dontShowAgain = ui.check.checked;
  saveGame();
  ui.komunikat.classList.add("komunikat-hidden");
  respawnHero();
});

ui.dmgUpgrade.addEventListener("click", () => buyUpgrade("dmg"));
ui.hpUpgrade.addEventListener("click", () => buyUpgrade("hp"));
ui.reductionUpgrade.addEventListener("click", () => buyUpgrade("reduction"));
ui.skillToggle.addEventListener("click", () => {
  ui.skillPanel.classList.toggle("side-panel-open");
});
ui.skillClose.addEventListener("click", () => {
  ui.skillPanel.classList.remove("side-panel-open");
});
ui.skillBuy.addEventListener("click", buySkill);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    saveGame();
  }
});