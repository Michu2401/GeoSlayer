document.querySelectorAll(".bar").forEach(mountBar);
loadGame();
const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
requestAnimationFrame(tick);
const shown = { currency: state.currency };
// Start Gry
setupEnemy();
updateHpStatus();
updateWaveNumber();
updateStage();
updateHeroHp();
updateCurrency();
updateShop();
updateXp();
updateEquipmentPanel();
updateDrone();
checkOffline();
applyTimeOfDay();
setInterval(applyTimeOfDay, 5 * 60 * 1000);
ui.clickReceiver.addEventListener("click", (event) => {
  if (state.isCoolingDown || state.isDefeated) {
    return;
  }
  ui.hero.classList.add("hero-attack-animation");
  spawnClickFx(event);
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
  if (event.animationName === "react-attack") {
    ui.enemy.classList.remove("enemy-attack");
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
ui.autoUpgrade.addEventListener("click", () => buyUpgrade("auto"));
ui.skillToggle.addEventListener("click", () => togglePanel(ui.skillPanel));
ui.skillClose.addEventListener("click", () =>
  ui.skillPanel.classList.remove("side-panel-open"),
);
ui.skillBuy.addEventListener("click", buySkill);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    saveGame();
  } else {
    checkOffline();
    applyTimeOfDay();
  }
});
ui.offlineOk.addEventListener("click", () => {
  ui.offlinePopup.classList.add("komunikat-hidden");
});
ui.eqToggle.addEventListener("click", () => togglePanel(ui.eqPanel));
ui.eqClose.addEventListener("click", () =>
  ui.eqPanel.classList.remove("side-panel-open"),
);
ui.eqPanel.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (target === null) {
    return;
  }
  handleEquipmentAction(
    target.dataset.action,
    target.dataset.id,
    target.dataset.slot,
  );
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((error) => {
      console.warn("Nie udało się zarejestrować service workera", error);
    });
  });
}