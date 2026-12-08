let droneAngle = 0;
let droneBusy = false;
let autoTimer = 0;
let lastTick = 0;

function orbitPoint(angle) {
  const x = Math.cos(angle) * config.droneRadiusX;
  const y = Math.sin(angle) * config.droneRadiusY;
  const heading = Math.atan2(
    Math.cos(angle) * config.droneRadiusY,
    -Math.sin(angle) * config.droneRadiusX,
  );
  return { x: x, y: y, rotation: (heading * 180) / Math.PI + 90 };
}

function placeDrone() {
  gsap.set(ui.drone, orbitPoint(droneAngle));
}

function updateDrone() {
  const unlocked = state.levels.auto > 0;
  ui.drone.classList.toggle("drone-on", unlocked);
  if (unlocked) {
    placeDrone();
  }
}

function droneAttack() {
  droneBusy = true;
  if (reduceMotion) {
    dealDamage(getAutoDmg(), "auto");
    droneBusy = false;
    return;
  }
  const heroBox = ui.hero.getBoundingClientRect();
  const enemyBox = ui.enemy.getBoundingClientRect();
  const dx =
    enemyBox.left + enemyBox.width / 2 - (heroBox.left + heroBox.width / 2);
  const dy =
    enemyBox.top + enemyBox.height / 2 - (heroBox.top + heroBox.height / 2);
  const aim = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  const home = orbitPoint(droneAngle);
  gsap
    .timeline({
      onComplete: () => {
        droneBusy = false;
      },
    })
    .to(ui.drone, {
      x: dx * 0.85,
      y: dy * 0.85,
      rotation: aim,
      duration: 0.18,
      ease: "power2.in",
    })
    .call(() => {
      dealDamage(getAutoDmg(), "auto");
      spawnDroneFx();
    })
    .to(ui.drone, {
      x: home.x,
      y: home.y,
      rotation: home.rotation,
      duration: 0.35,
      ease: "power2.out",
    });
}

function tick(now) {
  if (lastTick === 0) {
    lastTick = now;
  }
  const dt = Math.min(now - lastTick, 100);
  lastTick = now;

  if (state.levels.auto > 0 && !droneBusy) {
    if (!reduceMotion) {
      droneAngle = droneAngle + config.droneSpeed * dt;
      placeDrone();
    }
    if (!state.isCoolingDown && !state.isDefeated) {
      autoTimer = autoTimer + dt;
      if (autoTimer >= getAutoInterval()) {
        autoTimer = 0;
        droneAttack();
      }
    }
  }
  requestAnimationFrame(tick);
}
