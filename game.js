const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const gameApp = document.querySelector("#game-app");
const mainMenu = document.querySelector("#main-menu");
const levelView = document.querySelector("#level-view");
const missionView = document.querySelector("#mission-view");
const exitView = document.querySelector("#exit-view");
const gameDialog = document.querySelector("#game-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogKicker = document.querySelector("#dialog-kicker");
const dialogContent = document.querySelector("#dialog-content");
const puzzleTitle = document.querySelector("#filament-puzzle-title");
const puzzleInstructions = document.querySelector("#puzzle-instructions");
const puzzleProgress = document.querySelector("#puzzle-progress");
const puzzleTimer = document.querySelector("#puzzle-timer");
const filamentSources = document.querySelector("#filament-sources");
const pyrometerReceivers = document.querySelector("#pyrometer-receivers");
const puzzleConnections = document.querySelector("#puzzle-connections");
const filamentFeedback = document.querySelector("#filament-feedback");
const levelStatus = document.querySelector("#level-status");
const levelSector = document.querySelector("#level-sector");
const levelKicker = document.querySelector("#level-kicker");
const levelTitle = document.querySelector("#level-title");
const levelObjective = document.querySelector("#level-objective");
const levelFooterSector = document.querySelector("#level-footer-sector");
const frostHazardStatus = document.querySelector("#frost-hazard-status");
const securityStatus = document.querySelector("#security-status");
const hudCoreCard = document.querySelector(".hud-core");
const hudCoreStability = document.querySelector("#hud-core-stability");
const hudCoreMeter = document.querySelector("#hud-core-meter");
const hudCoreStatus = document.querySelector("#hud-core-status");
const hudKilnCard = document.querySelector(".hud-kiln");
const hudKilnTemperature = document.querySelector("#hud-kiln-temperature");
const hudKilnStatus = document.querySelector("#hud-kiln-status");
const hudPuzzleMeter = document.querySelector("#hud-puzzle-meter");
const hudPuzzleStatus = document.querySelector("#hud-puzzle-status");
const pauseButton = document.querySelector("#pause-button");
const pauseOverlay = document.querySelector("#pause-overlay");
const pauseResumeButton = pauseOverlay.querySelector('[data-action="toggle-pause"]');
const inventoryButton = document.querySelector("#inventory-button");
const inventoryCounter = document.querySelector("#inventory-counter");
const saveStatus = document.querySelector("#save-status");
const interactionPrompt = document.querySelector("#interaction-prompt");
const interactionFeedback = document.querySelector("#interaction-feedback");
const filamentPuzzlePanel = document.querySelector(".filament-puzzle");
const kilnBank = document.querySelector(".kiln-bank");
const bumperControl = document.querySelector(".bumper-control");
const environmentStatus = document.querySelector(".level-footer span:last-child strong");
const kilnZonesContainer = document.querySelector("#kiln-zones");
const kilnArrayCount = document.querySelector("#kiln-array-count");
const kilnBankStatus = document.querySelector("#kiln-bank-status");
const kilnZoneProgress = document.querySelector("#kiln-zone-progress");
const reboundCanvas = document.querySelector("#rebound-canvas");
const reboundContext = reboundCanvas.getContext("2d");
const bumperAngleInput = document.querySelector("#bumper-angle");
const bumperAngleReadout = document.querySelector("#bumper-angle-readout");
const launchProjectileButton = document.querySelector("#launch-projectile");
const reboundStatus = document.querySelector("#rebound-status");
const totalScoreReadout = document.querySelector("#total-score");
const levelScoreReadout = document.querySelector("#level-score");
let levelActive = false;
const settings = loadSettings();
let motionEnabled = !settings.reduceMotion;
let gamePaused = false;
let lastFrameTime = 0;
let levelElapsedTime = 0;
let frostHazardStatusText = "";
let nearbyInteractable = null;
let interactionPromptText = "";
let interactionFeedbackTimer = null;
let storageDoorOpen = false;
let activePuzzle = null;
let activeLevelConfig = null;
let activeScoreRun = null;
let securityFeedbackTimer = 0;
let inventoryPausedGame = false;
const collectibleEffects = [];
let progressStorageAvailable = true;
const levelConfigurations = window.CRYOGENIC_LEVELS;
const securitySystem = new window.CryogenicSecuritySystem();
const interactionHighlightTimers = new Map();
const camera = { x: 0 };
const pressedKeys = new Set();
const reboundGame = {
  angle: 0,
};
const movementKeys = new Set(["ArrowLeft", "KeyA", "ArrowRight", "KeyD"]);
const jumpKeys = new Set(["Space", "ArrowUp", "KeyW"]);
const interactionKey = "KeyE";
const player = {
  x: 0,
  y: 0,
  width: 46,
  height: 68,
  velocityX: 0,
  velocityY: 0,
  facing: 1,
  grounded: true,
  animationTime: 0,
};
const physicsConfig = {
  horizontalAcceleration: 1600,
  horizontalFriction: 1900,
  maximumHorizontalSpeed: 300,
  gravity: 1400,
  jumpSpeed: 640,
};
const filamentColors = {
  red: { label: "RED", hex: "#ff5b63", glow: "rgba(255, 91, 99, 0.72)" },
  blue: { label: "BLUE", hex: "#56b9ff", glow: "rgba(86, 185, 255, 0.72)" },
  green: { label: "GREEN", hex: "#65e98b", glow: "rgba(101, 233, 139, 0.72)" },
  yellow: { label: "YELLOW", hex: "#ffd15c", glow: "rgba(255, 209, 92, 0.72)" },
};
const collectibleTypeDetails = {
  "energy-crystal": { label: "ENERGY CRYSTALS", icon: "EC", color: "#6de9ff" },
  "access-card": { label: "ACCESS CARDS", icon: "AC", color: "#ffd06d" },
  "repair-component": { label: "REPAIR COMPONENTS", icon: "RC", color: "#9ce5a4" },
  "frozen-data-chip": { label: "FROZEN DATA CHIPS", icon: "DC", color: "#bca2ff" },
  "special-power-cell": { label: "SPECIAL POWER CELLS", icon: "PC", color: "#ff91c9" },
};
const scoreRules = {
  filamentConnection: 100,
  kilnRegulation: 200,
  coreStabilization: 150,
  puzzleCompletion: 250,
  levelCompletion: 250,
  efficiencyBonus: 300,
  coreStabilityThreshold: 70,
};
const achievementDefinitions = [
  { id: "operation-clear", label: "OPERATION CLEAR", description: "Complete a facility level." },
  { id: "circuit-ace", label: "CIRCUIT ACE", description: "Activate every receiver with matching filaments." },
  { id: "thermal-guardian", label: "THERMAL GUARDIAN", description: "Regulate every active kiln zone." },
  { id: "core-keeper", label: "CORE KEEPER", description: "Stabilize every active energy core." },
  { id: "efficient-operator", label: "EFFICIENT OPERATOR", description: "Earn at least 180 efficiency bonus points." },
];
const kilnAmbientTemperature = -184.6;
const kilnZoneConfig = [
  { id: "kiln-01", label: "KILN 01", receiverId: "receiver-01", color: "green", required: 180 },
  { id: "kiln-02", label: "KILN 02", receiverId: "receiver-02", color: "yellow", required: 240 },
  { id: "kiln-03", label: "KILN 03", receiverId: "receiver-03", color: "red", required: 300 },
  { id: "kiln-04", label: "KILN 04", receiverId: "receiver-04", color: "blue", required: 360 },
  { id: "kiln-05", label: "KILN 05", receiverId: "receiver-05", color: "green", required: 420 },
  { id: "kiln-06", label: "KILN 06", receiverId: "receiver-06", color: "yellow", required: 480 },
];
const kilnZones = kilnZoneConfig.map((zone) => ({
  ...zone,
  safeMin: zone.required - 12,
  safeMax: zone.required + 12,
  current: kilnAmbientTemperature,
  circuitActive: false,
  manualCooling: false,
  phase: "locked",
  coreCondition: 100,
  elements: null,
}));
let kilnDisplayTimer = 0;
const progressStorageKey = "cryogenic-progress";
let loadedProgress = loadProgressData();
const scoreProfile = loadedProgress ? loadedProgress.scoreProfile : loadScoreProfile();
const completedLevelIds = new Set(
  loadedProgress
    ? loadedProgress.completedLevels
    : Object.keys(scoreProfile.levels).map(Number)
);
let playerProgress = loadedProgress ? loadedProgress.playerProgress : null;
let continueLevelId = loadedProgress ? loadedProgress.continueLevelId : null;
const collectedItemIds = new Set(loadedProgress ? loadedProgress.inventoryItems : []);
const unlockedStorageAreaIds = new Set(
  loadedProgress ? loadedProgress.unlockedStorageAreas : []
);
const unlockImpliedByCompletion = completedLevelIds.size
  ? Math.max(...completedLevelIds) + 1
  : 1;
let highestUnlockedLevel = loadedProgress
  ? loadedProgress.unlockedLevel
  : Math.min(levelConfigurations.length, unlockImpliedByCompletion);
let progressAutosaveElapsed = 0;

class EnergyProjectile {
  constructor(color, targetReceiverId, origin, speed = 360) {
    const definition = filamentColors[color];
    if (!definition) throw new Error(`Unknown energy projectile color: ${color}`);
    if (!targetReceiverId) throw new Error("Energy projectiles require a target receiver.");
    if (!Number.isFinite(speed) || speed <= 0) {
      throw new RangeError("Energy projectile speed must be greater than zero.");
    }

    this.color = color;
    this.colorHex = definition.hex;
    this.glow = definition.glow;
    this.targetReceiverId = targetReceiverId;
    this.x = origin.x;
    this.y = origin.y;
    this.velocityX = speed;
    this.velocityY = 0;
    this.speed = speed;
    this.bounced = false;
    this.active = true;
    this.trail = [];
  }

  addTrailPoint(point) {
    this.trail.push({ x: point.x, y: point.y, life: 1 });
  }
}

class EnergyProjectileSystem {
  constructor() {
    this.projectiles = [];
    this.sparks = [];
    this.impacts = [];
  }

  get hasActiveProjectiles() {
    return this.projectiles.some((projectile) => projectile.active);
  }

  get activeProjectile() {
    return this.projectiles.find((projectile) => projectile.active) || null;
  }

  launch(color, targetReceiverId, origin, speed = 360) {
    const projectile = new EnergyProjectile(color, targetReceiverId, origin, speed);
    this.projectiles.push(projectile);
    return projectile;
  }

  reset() {
    this.projectiles = [];
    this.sparks = [];
    this.impacts = [];
  }

  addImpactSparks(point, color) {
    const definition = filamentColors[color];
    for (let index = 0; index < 14; index += 1) {
      const angle = index * Math.PI / 7;
      const speed = 34 + index % 4 * 13;
      this.sparks.push({
        x: point.x,
        y: point.y,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        life: 1,
        size: 1.1 + (index % 3) * 0.45,
        color: definition.hex,
        glow: definition.glow,
      });
    }
    this.impacts.push({ x: point.x, y: point.y, life: 1, color: definition.hex, glow: definition.glow });
    if (this.sparks.length > 168) this.sparks.splice(0, this.sparks.length - 168);
    if (this.impacts.length > 18) this.impacts.splice(0, this.impacts.length - 18);
  }

  update(delta, layout, onReceiverHit, onMiss) {
    for (const projectile of this.projectiles) {
      projectile.trail = projectile.trail.filter((particle) => {
        particle.life -= delta * 1.35;
        return particle.life > 0;
      });
    }
    this.projectiles = this.projectiles.filter(
      (projectile) => projectile.active || projectile.trail.length > 0
    );
    for (const spark of this.sparks) {
      spark.life -= delta * 1.8;
      spark.x += spark.velocityX * delta;
      spark.y += spark.velocityY * delta;
    }
    this.sparks = this.sparks.filter((spark) => spark.life > 0);
    for (const impact of this.impacts) impact.life -= delta * 2.4;
    this.impacts = this.impacts.filter((impact) => impact.life > 0);

    if (delta <= 0) return;
    for (const projectile of this.projectiles) {
      if (!projectile.active) continue;

      let remainingDistance = projectile.speed * delta;
      let collisions = 0;
      while (remainingDistance > 0.01 && collisions < 8 && projectile.active) {
        const speed = Math.hypot(projectile.velocityX, projectile.velocityY);
        const direction = {
          x: projectile.velocityX / speed,
          y: projectile.velocityY / speed,
        };
        const start = { x: projectile.x, y: projectile.y };
        let nearestBumperHit = null;
        for (const bumper of layout.bumpers) {
          const hit = raySegmentIntersection(
            start,
            direction,
            bumper.first,
            bumper.second
          );
          if (hit && hit.distance > 0.001
            && (!nearestBumperHit || hit.distance < nearestBumperHit.distance)) {
            nearestBumperHit = { ...hit, bumper };
          }
        }

        const stepDistance = nearestBumperHit
          ? Math.min(remainingDistance, nearestBumperHit.distance)
          : remainingDistance;
        const end = {
          x: start.x + direction.x * stepDistance,
          y: start.y + direction.y * stepDistance,
        };
        let nearestReceiverHit = null;
        for (const receiver of layout.receivers) {
          const hit = segmentCircleIntersection(start, end, receiver);
          if (hit && (!nearestReceiverHit || hit.fraction < nearestReceiverHit.fraction)) {
            nearestReceiverHit = { ...hit, receiver };
          }
        }
        if (nearestReceiverHit) {
          projectile.x = nearestReceiverHit.point.x;
          projectile.y = nearestReceiverHit.point.y;
          projectile.addTrailPoint(nearestReceiverHit.point);
          projectile.active = false;
          this.addImpactSparks(nearestReceiverHit.point, projectile.color);
          onReceiverHit(nearestReceiverHit.receiver, projectile);
          break;
        }

        projectile.x = end.x;
        projectile.y = end.y;
        projectile.addTrailPoint(end);
        if (nearestBumperHit && nearestBumperHit.distance <= remainingDistance) {
          remainingDistance -= nearestBumperHit.distance;
          const bumperAngle = nearestBumperHit.bumper.angle;
          const reflected = reflectDirection(direction, bumperAngle);
          projectile.velocityX = reflected.x * projectile.speed;
          projectile.velocityY = reflected.y * projectile.speed;
          projectile.bounced = true;
          gameAudio.playBumperHit();
          this.addImpactSparks(nearestBumperHit.point, projectile.color);
          collisions += 1;
          continue;
        }
        remainingDistance = 0;
      }

      if (projectile.active
        && (projectile.x > layout.width || projectile.y < 0 || projectile.y > layout.height)) {
        projectile.active = false;
        onMiss(projectile);
      }
    }
  }

  draw(ctx) {
    for (const impact of this.impacts) {
      const progress = 1 - impact.life;
      ctx.globalAlpha = impact.life * 0.76;
      ctx.beginPath();
      ctx.arc(impact.x, impact.y, 5 + progress * 28, 0, Math.PI * 2);
      ctx.strokeStyle = impact.color;
      ctx.lineWidth = Math.max(0.8, impact.life * 2.4);
      ctx.shadowColor = impact.glow;
      ctx.shadowBlur = 12 * impact.life;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(impact.x, impact.y, 2 + impact.life * 3, 0, Math.PI * 2);
      ctx.fillStyle = "#efffff";
      ctx.fill();
    }
    for (const projectile of this.projectiles) {
      for (const particle of projectile.trail) {
        ctx.globalAlpha = particle.life * 0.7;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, 2 + particle.life * 2, 0, Math.PI * 2);
        ctx.fillStyle = projectile.colorHex;
        ctx.shadowColor = projectile.glow;
        ctx.shadowBlur = 9;
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (const spark of this.sparks) {
      ctx.globalAlpha = spark.life;
      ctx.fillStyle = spark.color;
      ctx.shadowColor = spark.glow;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(spark.x, spark.y, spark.size * spark.life, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    for (const projectile of this.projectiles) {
      if (!projectile.active) continue;
      ctx.beginPath();
      ctx.arc(projectile.x, projectile.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = projectile.colorHex;
      ctx.shadowColor = projectile.glow;
      ctx.shadowBlur = 16;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(projectile.x, projectile.y, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = "#efffff";
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }
}

const energyProjectileSystem = new EnergyProjectileSystem();

class GameAudio {
  constructor() {
    this.context = null;
    this.masterGain = null;
    this.effectsGain = null;
    this.musicBus = null;
    this.musicNodes = [];
    this.soundVolume = settings.soundVolume;
    this.musicVolume = settings.musicVolume;
    this.muted = settings.audioMuted;
    this.paused = false;
    this.musicStarted = false;
    this.unavailable = false;
    this.stepElapsed = 0;
    this.lastWarningAt = -Infinity;
  }

  get isAvailable() {
    return !this.unavailable
      && (!this.context || this.context.state !== "closed")
      && typeof (window.AudioContext || window.webkitAudioContext) === "function";
  }

  ensureContext() {
    if (this.context || this.unavailable) return this.context;
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (typeof AudioContextConstructor !== "function") {
      this.unavailable = true;
      updateAudioControls();
      return null;
    }

    try {
      this.context = new AudioContextConstructor();
      this.masterGain = this.context.createGain();
      this.effectsGain = this.context.createGain();
      this.effectsGain.gain.value = this.soundVolume;
      this.effectsGain.connect(this.masterGain);
      this.masterGain.connect(this.context.destination);
      this.updateMasterGain();
      return this.context;
    } catch (error) {
      this.unavailable = true;
      updateAudioControls();
      console.warn("Web Audio is unavailable; continuing without sound.", error);
      return null;
    }
  }

  resumeContext() {
    const context = this.ensureContext();
    if (!context) return null;
    if (context.state === "closed") {
      this.unavailable = true;
      updateAudioControls();
      return null;
    }
    if (context.state !== "suspended") return context;
    try {
      context.resume().catch((error) => {
        this.unavailable = true;
        updateAudioControls();
        console.warn("Web Audio could not start; continuing without sound.", error);
      });
    } catch (error) {
      this.unavailable = true;
      updateAudioControls();
      console.warn("Web Audio could not start; continuing without sound.", error);
      return null;
    }
    return context;
  }

  updateMasterGain() {
    if (!this.masterGain || !this.context) return;
    const target = this.muted || this.paused ? 0 : 1;
    const now = this.context.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, 0.04);
  }

  setSoundVolume(volume) {
    this.soundVolume = Math.max(0, Math.min(1, volume));
    if (!this.effectsGain || !this.context) return;
    const now = this.context.currentTime;
    this.effectsGain.gain.cancelScheduledValues(now);
    this.effectsGain.gain.setTargetAtTime(this.soundVolume, now, 0.04);
  }

  setMusicVolume(volume) {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    if (!this.musicBus || !this.context) return;
    const now = this.context.currentTime;
    this.musicBus.gain.cancelScheduledValues(now);
    this.musicBus.gain.setTargetAtTime(0.48 * this.musicVolume, now, 0.04);
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this.updateMasterGain();
  }

  setPaused(paused) {
    this.paused = Boolean(paused);
    if (this.paused) this.stepElapsed = 0;
    this.updateMasterGain();
  }

  startMusic() {
    const context = this.resumeContext();
    if (!context || this.musicStarted) return;

    const musicBus = context.createGain();
    const padFilter = context.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 460;
    padFilter.Q.value = 0.55;
    padFilter.connect(musicBus);
    musicBus.connect(this.masterGain);
    musicBus.gain.setValueAtTime(0.0001, context.currentTime);
    musicBus.gain.setTargetAtTime(0.48 * this.musicVolume, context.currentTime, 1.2);
    this.musicBus = musicBus;

    const oscillators = [];
    for (const [frequency, detune] of [[55, 0], [82.41, -4], [110, 3], [164.81, 0]]) {
      const oscillator = context.createOscillator();
      const voiceGain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      oscillator.detune.value = detune;
      voiceGain.gain.value = frequency === 55 ? 0.1 : 0.055;
      oscillator.connect(voiceGain);
      voiceGain.connect(padFilter);
      oscillator.start();
      oscillators.push(oscillator);
    }

    const lfo = context.createOscillator();
    const lfoGain = context.createGain();
    lfo.frequency.value = 0.065;
    lfoGain.gain.value = 145;
    lfo.connect(lfoGain);
    lfoGain.connect(padFilter.frequency);
    lfo.start();
    oscillators.push(lfo);

    const noiseBuffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let index = 0; index < noiseData.length; index += 1) {
      noiseData[index] = Math.random() * 2 - 1;
    }
    const noise = context.createBufferSource();
    const noiseFilter = context.createBiquadFilter();
    const noiseGain = context.createGain();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    noiseFilter.type = "lowpass";
    noiseFilter.frequency.value = 170;
    noiseGain.gain.value = 0.012;
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(musicBus);
    noise.start();
    this.musicNodes = [...oscillators, noise];
    this.musicStarted = true;
  }

  stopMusic() {
    if (!this.musicStarted || !this.context || !this.musicBus) return;
    const nodes = this.musicNodes;
    const musicBus = this.musicBus;
    this.musicNodes = [];
    this.musicBus = null;
    this.musicStarted = false;
    musicBus.gain.setTargetAtTime(0.0001, this.context.currentTime, 0.15);
    window.setTimeout(() => {
      for (const node of nodes) {
        try {
          node.stop();
          node.disconnect();
        } catch (error) {
          if (error.name !== "InvalidStateError") {
            console.warn("A background audio node could not be stopped.", error);
          }
        }
      }
      musicBus.disconnect();
    }, 700);
  }

  playTone(startFrequency, endFrequency, duration, waveform, volume, delay = 0) {
    const context = this.resumeContext();
    if (!context || this.muted || this.paused || this.soundVolume === 0) return;

    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(Math.max(1, startFrequency), start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope);
    envelope.connect(this.effectsGain);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  updateFootsteps(isMoving, delta) {
    if (!isMoving) {
      this.stepElapsed = 0;
      return;
    }
    this.stepElapsed += delta;
    if (this.stepElapsed >= 0.36) {
      this.stepElapsed = 0;
      this.playTone(82, 48, 0.085, "triangle", 0.1);
    }
  }

  playJump() {
    this.playTone(155, 310, 0.17, "sine", 0.075);
  }

  playCollect() {
    this.playTone(520, 920, 0.19, "sine", 0.075);
    this.playTone(740, 1120, 0.14, "triangle", 0.045, 0.05);
  }

  playProjectileLaunch() {
    this.playTone(175, 690, 0.24, "sawtooth", 0.05);
    this.playTone(320, 610, 0.16, "sine", 0.035);
  }

  playBumperHit() {
    this.playTone(640, 210, 0.12, "triangle", 0.12);
    this.playTone(980, 460, 0.075, "sine", 0.045);
  }

  playReceiverActivation() {
    this.playTone(440, 440, 0.2, "sine", 0.07);
    this.playTone(554.37, 554.37, 0.22, "sine", 0.06, 0.07);
    this.playTone(659.25, 659.25, 0.25, "sine", 0.055, 0.14);
  }

  playWarning() {
    const context = this.resumeContext();
    if (!context || this.muted || this.paused || this.soundVolume === 0) return;
    const now = context.currentTime;
    if (now - this.lastWarningAt < 0.6) return;
    this.lastWarningAt = now;
    this.playTone(740, 540, 0.16, "square", 0.055);
    this.playTone(740, 540, 0.16, "square", 0.045, 0.2);
  }

  playLevelComplete() {
    this.playTone(523.25, 523.25, 0.34, "sine", 0.065);
    this.playTone(659.25, 659.25, 0.36, "sine", 0.06, 0.13);
    this.playTone(783.99, 783.99, 0.42, "sine", 0.055, 0.26);
    this.playTone(1046.5, 1046.5, 0.52, "sine", 0.05, 0.42);
  }
}

const gameAudio = new GameAudio();

function createFilamentPuzzle(config, timeLimit = 0) {
  const filamentSet = new Set(config.filaments);
  const receiverIdSet = new Set(config.receivers.map((receiver) => receiver.id));
  const sequenceSet = new Set(config.sequence || []);
  const validConfig = config.filaments.length > 0
    && filamentSet.size === config.filaments.length
    && config.filaments.every((color) => Object.prototype.hasOwnProperty.call(filamentColors, color))
    && config.receivers.length >= config.filaments.length
    && receiverIdSet.size === config.receivers.length
    && config.receivers.every((receiver) => receiver.id && receiver.label && filamentSet.has(receiver.color))
    && config.filaments.every((color) => config.receivers.some((receiver) => receiver.color === color))
    && (!config.sequence
      || (config.sequence.length === config.receivers.length
        && sequenceSet.size === config.receivers.length
        && config.sequence.every((receiverId) => receiverIdSet.has(receiverId))));

  if (!validConfig) throw new Error("Invalid filament puzzle configuration.");

  return {
    config,
    timeLimit,
    timeRemaining: timeLimit,
    timerStarted: false,
    timedOut: false,
    lastTimerDisplay: null,
    selectedColor: null,
    selectedReceiverId: null,
    connections: new Map(),
    warningConnections: new Map(),
    warningTimers: new Map(),
    sourceButtons: new Map(),
    receiverButtons: new Map(),
  };
}

function hasAvailableReceiverForColor(puzzle, color) {
  return puzzle.config.receivers.some((receiver) => (
    receiver.color === color && !puzzle.connections.has(receiver.id)
  ));
}

function getExpectedReceiverId(puzzle) {
  return puzzle.config.sequence
    ? puzzle.config.sequence[puzzle.connections.size] || null
    : null;
}

function getCoreSafeRange(zone) {
  return zone.circuitActive
    ? { min: zone.required - 6, max: zone.required + 6 }
    : { min: kilnAmbientTemperature - 6, max: kilnAmbientTemperature + 6 };
}

function createKilnZoneCard(zone) {
  const definition = filamentColors[zone.color];
  const card = document.createElement("article");
  card.className = "kiln-zone";
  card.dataset.kiln = zone.id;
  card.dataset.state = zone.phase;
  card.style.setProperty("--kiln-color", definition.hex);

  const heading = document.createElement("header");
  heading.className = "kiln-zone-heading";
  const name = document.createElement("h4");
  name.className = "kiln-zone-name";
  name.textContent = zone.label;
  const circuit = document.createElement("span");
  circuit.className = "kiln-zone-circuit";
  circuit.textContent = `${definition.label} CIRCUIT`;
  heading.append(name, circuit);

  const state = document.createElement("p");
  state.className = "kiln-zone-state";

  const temperatureRow = document.createElement("div");
  temperatureRow.className = "kiln-temperature-row";
  const currentBlock = document.createElement("div");
  currentBlock.className = "kiln-current-block";
  const currentLabel = document.createElement("span");
  currentLabel.className = "kiln-value-label";
  currentLabel.textContent = "CURRENT";
  const current = document.createElement("strong");
  current.className = "kiln-current-temperature";
  const currentValue = document.createElement("span");
  const unit = document.createElement("small");
  unit.textContent = "°C";
  current.append(currentValue, unit);
  currentBlock.append(currentLabel, current);
  const required = document.createElement("span");
  required.className = "kiln-required-temperature";
  required.append(document.createTextNode("REQUIRED"));
  const requiredValue = document.createElement("strong");
  requiredValue.textContent = `${zone.required}°C`;
  required.append(requiredValue);
  temperatureRow.append(currentBlock, required);

  const meter = document.createElement("div");
  meter.className = "kiln-meter";
  meter.setAttribute("role", "meter");
  meter.setAttribute("aria-label", `${zone.label} current temperature`);
  const meterMin = -200;
  const meterMax = zone.required + 30;
  meter.setAttribute("aria-valuemin", String(meterMin));
  meter.setAttribute("aria-valuemax", String(meterMax));
  const safeBand = document.createElement("span");
  safeBand.className = "kiln-meter-safe-band";
  safeBand.setAttribute("aria-hidden", "true");
  safeBand.style.left = `${((zone.safeMin - meterMin) / (meterMax - meterMin)) * 100}%`;
  safeBand.style.width = `${((zone.safeMax - zone.safeMin) / (meterMax - meterMin)) * 100}%`;
  const fill = document.createElement("span");
  fill.className = "kiln-meter-fill";
  fill.setAttribute("aria-hidden", "true");
  meter.append(safeBand, fill);

  const requirements = document.createElement("div");
  requirements.className = "kiln-requirement-row";
  const safeRange = document.createElement("span");
  safeRange.className = "kiln-safe-range";
  safeRange.textContent = `SAFE ${zone.safeMin}–${zone.safeMax}°C`;
  const heaterRange = document.createElement("span");
  heaterRange.textContent = `AUTO COOL ${zone.safeMax}°C`;
  requirements.append(safeRange, heaterRange);

  const core = document.createElement("section");
  core.className = "kiln-core";
  core.dataset.state = "cryo-stable";
  const coreIcon = document.createElement("span");
  coreIcon.className = "kiln-core-icon";
  coreIcon.setAttribute("aria-hidden", "true");
  const coreOrb = document.createElement("span");
  coreOrb.className = "kiln-core-orb";
  coreIcon.append(coreOrb);

  const coreDetails = document.createElement("div");
  coreDetails.className = "kiln-core-details";
  const coreHeading = document.createElement("div");
  coreHeading.className = "kiln-core-heading";
  const coreName = document.createElement("strong");
  coreName.textContent = "ENERGY CORE";
  const coreCondition = document.createElement("span");
  coreCondition.className = "kiln-core-condition";
  const coreState = document.createElement("p");
  coreState.className = "kiln-core-state";
  const coreMeter = document.createElement("div");
  coreMeter.className = "kiln-core-meter";
  coreMeter.setAttribute("role", "meter");
  coreMeter.setAttribute("aria-label", `${zone.label} energy core condition`);
  coreMeter.setAttribute("aria-valuemin", "0");
  coreMeter.setAttribute("aria-valuemax", "100");
  const coreMeterFill = document.createElement("span");
  coreMeterFill.setAttribute("aria-hidden", "true");
  coreMeter.append(coreMeterFill);
  coreHeading.append(coreName, coreCondition);
  const coreSensitivity = document.createElement("p");
  coreSensitivity.className = "kiln-core-sensitivity";
  coreSensitivity.textContent = "HIGH SENSITIVITY // ±6°C TOLERANCE";
  const coreSafeRange = document.createElement("p");
  coreSafeRange.className = "kiln-core-safe-range";
  coreDetails.append(coreHeading, coreState, coreMeter, coreSensitivity, coreSafeRange);
  const coreWarning = document.createElement("p");
  coreWarning.className = "kiln-core-warning";
  coreWarning.setAttribute("role", "status");
  coreWarning.setAttribute("aria-live", "polite");
  coreWarning.hidden = true;
  core.append(coreIcon, coreDetails, coreWarning);

  const warning = document.createElement("p");
  warning.className = "kiln-overheat-warning";
  warning.textContent = "OVERHEATING // AUTO COOLING ENGAGED";
  warning.hidden = true;
  const cooling = document.createElement("p");
  cooling.className = "kiln-cooling-status";
  card.append(heading, state, temperatureRow, meter, requirements, core, warning, cooling);

  zone.elements = {
    card,
    state,
    currentValue,
    meter,
    fill,
    warning,
    cooling,
    core,
    coreCondition,
    coreState,
    coreMeter,
    coreMeterFill,
    coreSafeRange,
    coreWarning,
  };
  return card;
}

function renderKilnZones() {
  const activeZoneIds = new Set(activeLevelConfig ? activeLevelConfig.kilnReceiverIds : []);
  const visibleZones = kilnZones.filter((zone) => activeZoneIds.has(zone.receiverId));
  for (const zone of kilnZones) zone.elements = null;
  kilnZonesContainer.replaceChildren(...visibleZones.map(createKilnZoneCard));
  refreshKilnZoneReadouts();
}

function getActiveKilnZones() {
  if (!activeLevelConfig || !activeLevelConfig.features.kilns) return [];
  const activeReceiverIds = new Set(activeLevelConfig.kilnReceiverIds);
  return kilnZones.filter((zone) => activeReceiverIds.has(zone.receiverId));
}

function refreshKilnZoneReadouts() {
  let activeCount = 0;
  let regulatedCount = 0;
  let overheatingCount = 0;

  for (const zone of kilnZones) {
    const elements = zone.elements;
    if (!elements) continue;
    const wasOverheating = !elements.warning.hidden;
    const wasCoreWarning = !elements.coreWarning.hidden;
    const meterMin = -200;
    const meterMax = zone.required + 30;
    const temperatureRatio = Math.max(
      0,
      Math.min(1, (zone.current - meterMin) / (meterMax - meterMin))
    );
    const overheating = zone.current > zone.safeMax;
    const coreRange = getCoreSafeRange(zone);
    const coreInRange = zone.current >= coreRange.min && zone.current <= coreRange.max;
    const coreOverheating = zone.circuitActive && zone.current > coreRange.max;
    const coreState = !zone.circuitActive && coreInRange
      ? "cryo-stable"
      : coreOverheating
        ? "overheating"
        : coreInRange
          ? "stable"
          : "unstable";
    const coolingLabel = zone.manualCooling
      ? "MANUAL COOLING // SAFETY HOLD ENABLED"
      : overheating
        ? "AUTO COOLING // OVER SAFE LIMIT"
        : zone.phase === "locked"
          ? "COOLING // CIRCUIT LOCKED"
          : zone.phase === "heating"
            ? "HEATING // REGULATOR ACTIVE"
            : zone.phase === "cooling"
              ? "AUTO COOLING // RESTORING SETPOINT"
              : "REGULATED // SAFE-RANGE HOLD";
    const phaseLabel = zone.manualCooling
      ? zone.current > zone.required
        ? "MANUAL COOLING"
        : zone.current < zone.required
          ? "SETPOINT HOLD // HEATING"
          : "SETPOINT HOLD"
      : overheating
        ? "OVERHEAT WARNING"
        : zone.phase === "locked"
          ? "CIRCUIT OFF"
          : zone.phase === "heating"
            ? "HEATING"
            : zone.phase === "cooling"
              ? "COOLING"
              : "REGULATED";

    elements.card.dataset.state = overheating ? "overheating" : zone.phase;
    elements.state.textContent = phaseLabel;
    elements.currentValue.textContent = zone.current.toFixed(1);
    elements.fill.style.width = `${temperatureRatio * 100}%`;
    elements.warning.hidden = !overheating;
    elements.cooling.dataset.state = zone.phase;
    elements.cooling.textContent = coolingLabel;
    elements.meter.setAttribute("aria-valuenow", zone.current.toFixed(1));
    elements.meter.setAttribute(
      "aria-valuetext",
      `${zone.current.toFixed(1)} degrees Celsius; required ${zone.required}; safe range ${zone.safeMin} to ${zone.safeMax}`
    );
    elements.core.dataset.state = coreState;
    elements.coreCondition.textContent = `${Math.round(zone.coreCondition)}% CONDITION`;
    elements.coreState.textContent = coreState === "cryo-stable"
      ? "CRYO-STABLE"
      : coreState === "stable"
        ? "STABLE"
        : coreState === "overheating"
          ? "UNSTABLE // OVERHEATING"
          : zone.current < coreRange.min
            ? "UNSTABLE // BELOW SAFE RANGE"
            : "UNSTABLE // ABOVE SAFE RANGE";
    elements.coreMeterFill.style.width = `${zone.coreCondition}%`;
    elements.coreMeter.setAttribute("aria-valuenow", zone.coreCondition.toFixed(1));
    elements.coreMeter.setAttribute("aria-valuetext", `${Math.round(zone.coreCondition)} percent condition`);
    elements.coreSafeRange.textContent = `CORE SAFE ${coreRange.min.toFixed(1)}–${coreRange.max.toFixed(1)}°C`;
    elements.coreWarning.hidden = coreState === "cryo-stable" || coreState === "stable";
    const coreWarningText = coreOverheating
      ? "CORE DAMAGE WARNING // TEMPERATURE ABOVE SAFE RANGE."
      : coreState === "unstable"
        ? `CORE DAMAGE WARNING // TEMPERATURE ${zone.current < coreRange.min ? "BELOW" : "ABOVE"} SAFE RANGE.`
        : "";
    if (elements.coreWarning.textContent !== coreWarningText) {
      elements.coreWarning.textContent = coreWarningText;
    }
    if ((overheating && !wasOverheating)
      || (Boolean(coreWarningText) && !wasCoreWarning)) gameAudio.playWarning();

    if (zone.circuitActive) {
      activeCount += 1;
      if (zone.phase === "regulated") regulatedCount += 1;
      if (overheating) overheatingCount += 1;
    }
  }

  const zoneCount = getActiveKilnZones().length;
  const minimumCoreCondition = activeLevelConfig
    ? activeLevelConfig.minimumCoreCondition || 0
    : 0;
  const recoveringCoreCount = getActiveKilnZones()
    .filter((zone) => zone.coreCondition < minimumCoreCondition).length;
  const waitingForCoreRecovery = minimumCoreCondition > 0
    && regulatedCount === zoneCount
    && recoveringCoreCount > 0;
  kilnZoneProgress.textContent = `${regulatedCount} / ${zoneCount} REGULATED`;
  kilnBankStatus.textContent = activeCount === 0
    ? "NO FILAMENT CIRCUITS ACTIVE // KILNS AT CRYO STANDBY."
    : waitingForCoreRecovery
      ? `${zoneCount} KILNS REGULATED // ${recoveringCoreCount} CORE${recoveringCoreCount === 1 ? "" : "S"} RECOVERING TO SAFE CONDITION.`
      : `${regulatedCount} / ${zoneCount} ZONES REGULATED // ${activeCount} CIRCUIT${activeCount === 1 ? "" : "S"} ACTIVE${overheatingCount ? ` // ${overheatingCount} OVERHEATING` : ""}.`;
  environmentStatus.textContent = activeCount === 0
    ? "STANDBY"
    : waitingForCoreRecovery
      ? "CORE RECOVERY"
      : zoneCount > 0 && regulatedCount === zoneCount
      ? "ONLINE"
      : overheatingCount
        ? "COOLING"
        : "REGULATING";
  updateHudTelemetry();
}

function updateHudTelemetry() {
  const zones = getActiveKilnZones();
  if (zones.length === 0) {
    delete hudCoreCard.dataset.state;
    delete hudKilnCard.dataset.state;
    hudCoreStability.textContent = "—";
    hudCoreMeter.style.width = "0%";
    hudCoreMeter.parentElement.setAttribute("aria-valuenow", "0");
    hudCoreMeter.parentElement.setAttribute("aria-valuetext", "No monitored cores");
    hudCoreStatus.textContent = "NO ACTIVE CORES";
    hudKilnTemperature.textContent = "—";
    hudKilnStatus.textContent = "NO ACTIVE KILN ARRAY";
    return;
  }

  const averageCondition = Math.round(
    zones.reduce((total, zone) => total + zone.coreCondition, 0) / zones.length
  );
  const stableCoreCount = zones.filter((zone) => {
    const safeRange = getCoreSafeRange(zone);
    return zone.coreCondition >= scoreRules.coreStabilityThreshold
      && zone.current >= safeRange.min
      && zone.current <= safeRange.max;
  }).length;
  const activeZones = zones.filter((zone) => zone.circuitActive);
  const temperatureZones = activeZones.length > 0 ? activeZones : zones;
  const warmestZone = temperatureZones.reduce(
    (warmest, zone) => zone.current > warmest.current ? zone : warmest,
    temperatureZones[0]
  );
  const kilnState = !warmestZone.circuitActive
    ? "CRYO STANDBY"
    : warmestZone.current > warmestZone.safeMax
      ? "OVERHEATING"
      : warmestZone.phase === "regulated"
        ? "REGULATED"
        : warmestZone.phase === "cooling"
          ? "COOLING"
          : "HEATING";

  hudCoreCard.dataset.state = averageCondition < scoreRules.coreStabilityThreshold
    ? "warning"
    : "stable";
  hudKilnCard.dataset.state = kilnState === "OVERHEATING" ? "warning" : "stable";
  hudCoreStability.textContent = `${averageCondition}%`;
  hudCoreMeter.style.width = `${averageCondition}%`;
  hudCoreMeter.parentElement.setAttribute("aria-valuenow", String(averageCondition));
  hudCoreMeter.parentElement.setAttribute(
    "aria-valuetext",
    `${averageCondition} percent average core condition`
  );
  hudCoreStatus.textContent = `${stableCoreCount}/${zones.length} CORES IN SAFE RANGE`;
  hudKilnTemperature.textContent = `${warmestZone.current.toFixed(1)}°C`;
  hudKilnStatus.textContent = `${warmestZone.label} // ${kilnState}`;
}

function resetKilnZones() {
  for (const zone of kilnZones) {
    zone.current = kilnAmbientTemperature;
    zone.circuitActive = false;
    zone.manualCooling = false;
    zone.phase = "locked";
    zone.coreCondition = 100;
  }
  kilnDisplayTimer = 0;
  renderKilnZones();
}

function activateKilnZone(receiverId) {
  const zone = getActiveKilnZones().find((item) => item.receiverId === receiverId);
  if (!zone || zone.circuitActive) return;
  zone.circuitActive = true;
  zone.phase = "heating";
  refreshKilnZoneReadouts();
}

function updateKilnZones(delta) {
  const step = Math.max(0, Math.min(delta, 0.04));
  for (const zone of getActiveKilnZones()) {
    if (!zone.circuitActive) {
      zone.current = approach(zone.current, kilnAmbientTemperature, 14 * step);
    } else if (zone.manualCooling) {
      zone.current = zone.current > zone.required
        ? Math.max(zone.required, zone.current - 32 * step)
        : approach(zone.current, zone.required, 65 * step);
      zone.phase = zone.current > zone.required
        ? "cooling"
        : zone.current < zone.required
          ? "heating"
          : "regulated";
    } else if (zone.phase === "heating") {
      zone.current += 65 * step;
      if (zone.current > zone.safeMax) zone.phase = "cooling";
    } else if (zone.phase === "cooling") {
      zone.current = Math.max(zone.required, zone.current - 24 * step);
      if (zone.current <= zone.required) zone.phase = "regulated";
    } else {
      zone.current = approach(zone.current, zone.required, 8 * step);
    }

    const coreRange = getCoreSafeRange(zone);
    const coreInRange = zone.current >= coreRange.min && zone.current <= coreRange.max;
    if (isAbilityActive("coreStabilization")) {
      zone.coreCondition = Math.min(100, zone.coreCondition + 6 * step);
    } else if (zone.circuitActive && !coreInRange) {
      zone.coreCondition = Math.max(
        0,
        zone.coreCondition - (zone.current > coreRange.max ? 8 : 2.5) * step
      );
    } else {
      zone.coreCondition = Math.min(100, zone.coreCondition + 4 * step);
    }

    if (zone.circuitActive && zone.phase === "regulated"
      && Math.abs(zone.current - zone.required) <= 6) {
      awardLevelPoints("regulations", scoreRules.kilnRegulation, `regulation:${zone.id}`);
      if (coreInRange && zone.coreCondition >= scoreRules.coreStabilityThreshold) {
        awardLevelPoints("cores", scoreRules.coreStabilization, `core:${zone.id}`);
      }
    }
  }

  kilnDisplayTimer += step;
  if (kilnDisplayTimer >= 0.06) {
    kilnDisplayTimer = 0;
    refreshKilnZoneReadouts();
  }
}

function createPuzzleLabel(tagName, className, text) {
  const label = document.createElement(tagName);
  label.className = className;
  label.textContent = text;
  return label;
}

function createFilamentButton(color) {
  const definition = filamentColors[color];
  const button = document.createElement("button");
  button.type = "button";
  button.className = "filament-control filament-source";
  button.dataset.filament = color;
  button.dataset.state = "idle";
  button.setAttribute("aria-label", `${definition.label} filament`);
  button.setAttribute("aria-pressed", "false");
  button.style.setProperty("--filament-color", definition.hex);
  button.style.setProperty("--filament-glow", definition.glow);

  const fiber = document.createElement("span");
  fiber.className = "filament-fiber";
  fiber.setAttribute("aria-hidden", "true");
  const label = document.createElement("span");
  label.className = "puzzle-control-label";
  label.append(
    createPuzzleLabel("strong", "", definition.label),
    createPuzzleLabel("small", "", "FILAMENT")
  );
  button.append(fiber, label);
  return button;
}

function createReceiverButton(receiver) {
  const definition = filamentColors[receiver.color];
  const button = document.createElement("button");
  button.type = "button";
  button.className = "filament-control pyrometer-receiver";
  button.dataset.receiver = receiver.id;
  button.dataset.state = "idle";
  button.setAttribute("aria-label", `${receiver.label}, ${definition.label} receiver`);
  button.style.setProperty("--filament-color", definition.hex);
  button.style.setProperty("--filament-glow", definition.glow);

  const sensor = document.createElement("span");
  sensor.className = "receiver-sensor";
  sensor.setAttribute("aria-hidden", "true");
  const label = document.createElement("span");
  label.className = "puzzle-control-label";
  label.append(
    createPuzzleLabel("strong", "", definition.label),
    createPuzzleLabel("small", "", receiver.label)
  );
  const indicator = document.createElement("span");
  indicator.className = "receiver-indicator";
  indicator.setAttribute("aria-hidden", "true");
  button.append(sensor, label, indicator);
  return button;
}

function renderFilamentPuzzle(puzzle) {
  puzzleTitle.textContent = puzzle.config.title;
  puzzleInstructions.textContent = puzzle.config.instructions;
  puzzleTimer.hidden = !puzzle.timeLimit;
  puzzleTimer.dataset.state = "ready";
  puzzleTimer.textContent = puzzle.timeLimit ? formatPuzzleTime(puzzle.timeLimit) : "";
  filamentSources.replaceChildren();
  pyrometerReceivers.replaceChildren();
  puzzle.sourceButtons.clear();
  puzzle.receiverButtons.clear();

  for (const color of puzzle.config.filaments) {
    const button = createFilamentButton(color);
    puzzle.sourceButtons.set(color, button);
    filamentSources.append(button);
  }
  for (const receiver of puzzle.config.receivers) {
    const button = createReceiverButton(receiver);
    puzzle.receiverButtons.set(receiver.id, button);
    pyrometerReceivers.append(button);
  }

  filamentFeedback.dataset.state = "idle";
  filamentFeedback.textContent = "Select a filament to begin matching.";
  updateFilamentPuzzleDisplay(puzzle);
}

function updateFilamentPuzzleDisplay(puzzle) {
  const projectileActive = energyProjectileSystem.hasActiveProjectiles;
  const expectedReceiverId = getExpectedReceiverId(puzzle);
  for (const [color, button] of puzzle.sourceButtons) {
    const connected = !hasAvailableReceiverForColor(puzzle, color);
    const selected = puzzle.selectedColor === color;
    button.disabled = connected || projectileActive;
    button.dataset.state = connected ? "active" : selected ? "selected" : "idle";
    button.setAttribute("aria-pressed", String(selected));
  }

  for (const receiver of puzzle.config.receivers) {
    const button = puzzle.receiverButtons.get(receiver.id);
    const connected = puzzle.connections.has(receiver.id);
    button.disabled = connected || projectileActive;
    if (connected) button.dataset.state = "active";
    else if (button.dataset.state === "warning") button.dataset.state = "warning";
    else if (puzzle.selectedReceiverId === receiver.id) button.dataset.state = "target";
    else if (expectedReceiverId === receiver.id) button.dataset.state = "next";
    else button.dataset.state = "idle";
  }

  const completedCount = puzzle.connections.size;
  const receiverCount = puzzle.config.receivers.length;
  const progressPercent = Math.round(completedCount / receiverCount * 100);
  puzzleProgress.textContent = `${completedCount} / ${receiverCount}`;
  puzzleProgress.setAttribute(
    "aria-label",
    `${completedCount} of ${receiverCount} receivers activated`
  );
  hudPuzzleMeter.style.width = `${progressPercent}%`;
  hudPuzzleMeter.parentElement.setAttribute("aria-valuenow", String(progressPercent));
  hudPuzzleStatus.textContent = completedCount === receiverCount
    ? "ALL RECEIVERS ONLINE"
    : `${receiverCount - completedCount} RECEIVER${receiverCount - completedCount === 1 ? "" : "S"} REMAINING`;
  hudPuzzleMeter.parentElement.setAttribute(
    "aria-valuetext",
    `${completedCount} of ${receiverCount} receivers online`
  );
  renderFilamentConnections(puzzle);
}

function resetPuzzleHud() {
  puzzleProgress.textContent = "—";
  puzzleProgress.setAttribute("aria-label", "No puzzle required in this level");
  hudPuzzleMeter.style.width = "0%";
  hudPuzzleMeter.parentElement.setAttribute("aria-valuenow", "0");
  hudPuzzleMeter.parentElement.setAttribute("aria-valuetext", "No puzzle in this level");
  hudPuzzleStatus.textContent = "NO ACTIVE PUZZLE";
}

function renderFilamentConnections(puzzle) {
  puzzleConnections.replaceChildren();
  const boardBounds = document.querySelector("#filament-board").getBoundingClientRect();
  if (!boardBounds.width || !boardBounds.height) return;

  puzzleConnections.setAttribute("viewBox", `0 0 ${boardBounds.width} ${boardBounds.height}`);

  function appendConnection(receiverId, color, state) {
    const sourceButton = puzzle.sourceButtons.get(color);
    const receiverButton = puzzle.receiverButtons.get(receiverId);
    if (!sourceButton || !receiverButton) return;

    const sourceBounds = sourceButton.getBoundingClientRect();
    const receiverBounds = receiverButton.getBoundingClientRect();
    const startX = sourceBounds.right - boardBounds.left;
    const startY = sourceBounds.top + sourceBounds.height / 2 - boardBounds.top;
    const endX = receiverBounds.left - boardBounds.left;
    const endY = receiverBounds.top + receiverBounds.height / 2 - boardBounds.top;
    const curveX = (startX + endX) / 2;
    const waypointY = (startY + endY) / 2 + (startY < endY ? -18 : 18);
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const definition = filamentColors[color];
    path.classList.add("circuit-wire");
    path.dataset.state = state;
    path.setAttribute("d", `M ${startX} ${startY} L ${curveX} ${waypointY} L ${endX} ${endY}`);
    path.style.setProperty("--wire-color", state === "warning" ? "#ff6a63" : definition.hex);
    path.style.setProperty(
      "--wire-glow",
      state === "warning" ? "rgba(255, 78, 70, 0.9)" : definition.glow
    );
    puzzleConnections.append(path);

    for (const [x, y] of [[startX, startY], [curveX, waypointY], [endX, endY]]) {
      const terminal = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      terminal.classList.add("circuit-terminal");
      terminal.dataset.state = state;
      terminal.setAttribute("cx", String(x));
      terminal.setAttribute("cy", String(y));
      terminal.setAttribute("r", x === curveX ? "2.5" : "3");
      terminal.style.setProperty("--wire-color", state === "warning" ? "#ff6a63" : definition.hex);
      terminal.style.setProperty(
        "--wire-glow",
        state === "warning" ? "rgba(255, 78, 70, 0.9)" : definition.glow
      );
      puzzleConnections.append(terminal);
    }
  }

  for (const [receiverId, color] of puzzle.connections) {
    appendConnection(receiverId, color, "active");
  }
  for (const [receiverId, color] of puzzle.warningConnections) {
    appendConnection(receiverId, color, "warning");
  }
}

function selectFilament(color) {
  if (!activePuzzle || !hasAvailableReceiverForColor(activePuzzle, color)
    || energyProjectileSystem.hasActiveProjectiles) return;
  activePuzzle.selectedColor = activePuzzle.selectedColor === color ? null : color;
  if (!activePuzzle.selectedColor) activePuzzle.selectedReceiverId = null;
  if (activePuzzle.selectedColor && activePuzzle.timeLimit > 0) {
    activePuzzle.timerStarted = true;
  }
  updateFilamentPuzzleDisplay(activePuzzle);
  updateReboundControls();

  if (activePuzzle.selectedColor) {
    filamentFeedback.dataset.state = "idle";
    filamentFeedback.textContent = `${filamentColors[color].label} filament selected. Choose its matching receiver, then guide the shot with the bumper.`;
    reboundStatus.dataset.state = "idle";
    reboundStatus.textContent = `SELECT THE ${filamentColors[color].label} PYROMETER RECEIVER.`;
  } else {
    filamentFeedback.dataset.state = "idle";
    filamentFeedback.textContent = "Filament selection cleared.";
    reboundStatus.dataset.state = "idle";
    reboundStatus.textContent = "SELECT A FILAMENT AND RECEIVER TO BEGIN AIMING.";
  }
  savePlayerProgress();
}

function formatPuzzleTime(seconds) {
  const totalSeconds = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(totalSeconds / 60);
  const remainder = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

function updatePuzzleTimer(delta) {
  if (!activePuzzle || !activePuzzle.timeLimit || !activePuzzle.timerStarted
    || activePuzzle.timedOut) return;

  activePuzzle.timeRemaining = Math.max(0, activePuzzle.timeRemaining - delta);
  const displaySeconds = Math.ceil(activePuzzle.timeRemaining);
  if (displaySeconds !== activePuzzle.lastTimerDisplay) {
    activePuzzle.lastTimerDisplay = displaySeconds;
    puzzleTimer.textContent = formatPuzzleTime(activePuzzle.timeRemaining);
    puzzleTimer.dataset.state = displaySeconds <= 10
      ? "critical"
      : displaySeconds <= 30
        ? "warning"
        : "ready";
  }

  if (activePuzzle.timeRemaining <= 0) {
    activePuzzle.timedOut = true;
    failTimedChallenge();
  }
}

function getAutomaticBumperAngle(receiverId) {
  const bounds = reboundCanvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return 0;
  const layout = getReboundLayout(bounds.width, bounds.height);
  const receiver = layout.receivers.find((item) => item.id === receiverId);
  const bumper = layout.bumpers.find((item) => item.adjustable) || layout.bumpers[0];
  if (!receiver || !bumper) return 0;
  return Math.atan2(receiver.y - bumper.center.y, receiver.x - bumper.center.x)
    * 90 / Math.PI;
}

function routeFilament(receiverId) {
  if (!activePuzzle || energyProjectileSystem.hasActiveProjectiles) return;
  const receiver = activePuzzle.config.receivers.find((item) => item.id === receiverId);
  if (!receiver || activePuzzle.connections.has(receiverId)) return;
  if (!activePuzzle.selectedColor) {
    filamentFeedback.dataset.state = "warning";
    filamentFeedback.textContent = "Select a filament before choosing a receiver.";
    return;
  }

  const expectedReceiverId = getExpectedReceiverId(activePuzzle);
  if (expectedReceiverId && receiverId !== expectedReceiverId) {
    const expectedReceiver = activePuzzle.config.receivers.find(
      (item) => item.id === expectedReceiverId
    );
    filamentFeedback.dataset.state = "warning";
    filamentFeedback.textContent = `COLOR SEQUENCE // ROUTE ${filamentColors[expectedReceiver.color].label} ${expectedReceiver.label} NEXT.`;
    reboundStatus.dataset.state = "warning";
    reboundStatus.textContent = `ORDER LOCKED // ${expectedReceiver.label} IS NEXT IN THE COMBINATION.`;
    return;
  }

  activePuzzle.selectedReceiverId = receiverId;
  if (!activeLevelConfig.features.manualBumper) {
    reboundGame.angle = getAutomaticBumperAngle(receiverId);
    bumperAngleReadout.textContent = `${reboundGame.angle.toFixed(1)}°`;
  }
  updateFilamentPuzzleDisplay(activePuzzle);
  updateReboundControls();
  const definition = filamentColors[receiver.color];
  reboundStatus.dataset.state = "idle";
  reboundStatus.textContent = `AIM THE ${filamentColors[activePuzzle.selectedColor].label} FILAMENT AT ${definition.label} RECEIVER.`;
  filamentFeedback.dataset.state = "idle";
  filamentFeedback.textContent = activeLevelConfig.features.manualBumper
    ? `${receiver.label} selected. Rotate the bumper until the trajectory preview locks on.`
    : `${receiver.label} selected. The bumper is auto-aimed for this color test.`;
  setReboundAimStatus();
  savePlayerProgress();
}

function completeFilamentRoute(receiverId, projectileColor, targetReceiverId) {
  if (!activePuzzle || !Object.prototype.hasOwnProperty.call(filamentColors, projectileColor)) return;
  const receiver = activePuzzle.config.receivers.find((item) => item.id === receiverId);
  if (!receiver || activePuzzle.connections.has(receiverId)) return;
  const color = projectileColor;
  const receiverButton = activePuzzle.receiverButtons.get(receiverId);
  if (receiver.color !== color || receiverId !== targetReceiverId) {
    gameAudio.playWarning();
    receiverButton.dataset.state = "warning";
    activePuzzle.warningConnections.set(receiverId, color);
    reboundStatus.dataset.state = "warning";
    reboundStatus.textContent = receiver.color !== color
      ? `${receiver.label} REJECTED THE ${filamentColors[color].label} FILAMENT. SELECT ITS MATCHING RECEIVER.`
      : `SHOT REACHED ${receiver.label} INSTEAD OF THE SELECTED TARGET. RETUNE AND RETRY.`;
    filamentFeedback.dataset.state = "warning";
    filamentFeedback.textContent = receiver.color !== color
      ? `${filamentColors[color].label} filament rejected. This receiver requires ${filamentColors[receiver.color].label}.`
      : `Projectile reached ${receiver.label} instead of the selected receiver.`;
    clearTimeout(activePuzzle.warningTimers.get(receiverId));
    const puzzle = activePuzzle;
    const timer = setTimeout(() => {
      if (activePuzzle === puzzle && receiverButton.dataset.state === "warning") {
        receiverButton.dataset.state = puzzle.selectedReceiverId === receiverId ? "target" : "idle";
        puzzle.warningConnections.delete(receiverId);
        renderFilamentConnections(puzzle);
      }
      puzzle.warningTimers.delete(receiverId);
    }, 850);
    activePuzzle.warningTimers.set(receiverId, timer);
    renderFilamentConnections(activePuzzle);
    return;
  }

  activePuzzle.connections.set(receiverId, color);
  gameAudio.playReceiverActivation();
  activePuzzle.warningConnections.delete(receiverId);
  awardLevelPoints("connections", scoreRules.filamentConnection, `connection:${receiverId}`);
  activateKilnZone(receiverId);
  if (activePuzzle.selectedColor === color) activePuzzle.selectedColor = null;
  activePuzzle.selectedReceiverId = null;
  clearTimeout(activePuzzle.warningTimers.get(receiverId));
  updateFilamentPuzzleDisplay(activePuzzle);

  const completed = activePuzzle.connections.size;
  const total = activePuzzle.config.receivers.length;
  reboundStatus.dataset.state = "success";
  if (completed === total) {
    awardLevelPoints("puzzleCompletion", scoreRules.puzzleCompletion, "puzzle-completion");
    filamentFeedback.dataset.state = "success";
    filamentFeedback.textContent = "MATCH CONFIRMED // PYROMETER ARRAY ONLINE";
    reboundStatus.textContent = `ALL ${total} RECEIVERS ONLINE // REBOUND ARRAY RESTORED.`;
    levelStatus.textContent = `All ${total} receiver circuits are active.`;
  } else {
    filamentFeedback.dataset.state = "success";
    filamentFeedback.textContent = `${filamentColors[color].label} matched. Circuit active (${completed}/${total}).`;
    reboundStatus.textContent = `${filamentColors[color].label} ENERGY RECEIVED AFTER REBOUND.`;
    levelStatus.textContent = `${completed} of ${total} filament circuits active.`;
  }
  updateReboundControls();
  if (completed === total && activeLevelConfig.goal === "connect-filaments") {
    completeActiveLevel();
  } else {
    savePlayerProgress();
  }
}

function handleFilamentPuzzleClick(event) {
  if (gamePaused || !levelActive || !activePuzzle || !(event.target instanceof Element)) return;
  const sourceButton = event.target.closest("[data-filament]");
  if (sourceButton && filamentSources.contains(sourceButton)) {
    selectFilament(sourceButton.dataset.filament);
    return;
  }

  const receiverButton = event.target.closest("[data-receiver]");
  if (receiverButton && pyrometerReceivers.contains(receiverButton)) {
    routeFilament(receiverButton.dataset.receiver);
  }
}

function getReboundLayout(width, height) {
  const bumperConfigs = activePuzzle.config.bumpers || [
    { id: "PRIMARY", x: 0.47, y: 0.5, halfLength: 0.09, adjustable: true },
  ];
  const bumpers = bumperConfigs.map((bumperConfig) => {
    const angleDegrees = bumperConfig.adjustable ? reboundGame.angle : bumperConfig.angle;
    const angle = angleDegrees * Math.PI / 180;
    const center = {
      x: width * bumperConfig.x,
      y: height * bumperConfig.y,
    };
    const halfLength = Math.min(width * bumperConfig.halfLength, 41);
    const offsetX = Math.cos(angle) * halfLength;
    const offsetY = Math.sin(angle) * halfLength;
    return {
      ...bumperConfig,
      center,
      first: { x: center.x - offsetX, y: center.y - offsetY },
      second: { x: center.x + offsetX, y: center.y + offsetY },
      angle,
    };
  });
  const receiverRows = [0.23, 0.41, 0.59, 0.77];
  const receiverRowsForFallback = activePuzzle.config.receivers.length > receiverRows.length
    ? activePuzzle.config.receivers.map((receiver, index, receivers) => (
      Number.isFinite(receiver.row)
        ? receiver.row
        : 0.18 + index / Math.max(1, receivers.length - 1) * 0.64
    ))
    : receiverRows;
  return {
    width,
    height,
    source: { x: width * 0.09, y: height * 0.5 },
    bumper: bumpers.find((bumper) => bumper.adjustable) || bumpers[0],
    bumpers,
    maxBounces: activePuzzle.config.maxBounces || bumpers.length,
    receivers: activePuzzle.config.receivers.map((receiver, index) => ({
      ...receiver,
      x: width * 0.91,
      y: height * (Number.isFinite(receiver.row) ? receiver.row : receiverRowsForFallback[index]),
      radius: 9,
    })),
  };
}

function crossProduct(first, second) {
  return first.x * second.y - first.y * second.x;
}

function raySegmentIntersection(origin, direction, first, second) {
  const segment = { x: second.x - first.x, y: second.y - first.y };
  const offset = { x: first.x - origin.x, y: first.y - origin.y };
  const denominator = crossProduct(direction, segment);
  if (Math.abs(denominator) < 0.0001) return null;

  const distance = crossProduct(offset, segment) / denominator;
  const position = crossProduct(offset, direction) / denominator;
  if (distance < 0 || position < 0 || position > 1) return null;
  return {
    distance,
    point: {
      x: origin.x + direction.x * distance,
      y: origin.y + direction.y * distance,
    },
  };
}

function reflectDirection(direction, angle) {
  const normal = { x: -Math.sin(angle), y: Math.cos(angle) };
  const projection = 2 * (direction.x * normal.x + direction.y * normal.y);
  return {
    x: direction.x - projection * normal.x,
    y: direction.y - projection * normal.y,
  };
}

function getRayReceiverHit(origin, direction, receivers) {
  let nearestHit = null;
  for (const receiver of receivers) {
    const offset = { x: origin.x - receiver.x, y: origin.y - receiver.y };
    const projection = offset.x * direction.x + offset.y * direction.y;
    const discriminant = projection * projection
      - (offset.x * offset.x + offset.y * offset.y - receiver.radius * receiver.radius);
    if (discriminant < 0) continue;

    const distance = -projection - Math.sqrt(discriminant);
    if (distance < 0 || (nearestHit && distance >= nearestHit.distance)) continue;
    nearestHit = {
      distance,
      receiver,
      point: {
        x: origin.x + direction.x * distance,
        y: origin.y + direction.y * distance,
      },
    };
  }
  return nearestHit;
}

function getRayBoundary(origin, direction, width, height) {
  const candidates = [];
  if (direction.x > 0) candidates.push((width - 5 - origin.x) / direction.x);
  else if (direction.x < 0) candidates.push((5 - origin.x) / direction.x);
  if (direction.y > 0) candidates.push((height - 5 - origin.y) / direction.y);
  else if (direction.y < 0) candidates.push((5 - origin.y) / direction.y);
  const distance = Math.min(...candidates.filter((candidate) => candidate > 0.001));
  return {
    x: origin.x + direction.x * distance,
    y: origin.y + direction.y * distance,
  };
}

function getReboundTrace(width, height) {
  const layout = getReboundLayout(width, height);
  const points = [layout.source];
  let origin = layout.source;
  let direction = { x: 1, y: 0 };
  let bounced = false;
  let targetHit = null;

  for (let bounceCount = 0; bounceCount <= layout.maxBounces; bounceCount += 1) {
    let nearestBumperHit = null;
    for (const bumper of layout.bumpers) {
      const hit = raySegmentIntersection(origin, direction, bumper.first, bumper.second);
      if (hit && hit.distance > 0.001
        && (!nearestBumperHit || hit.distance < nearestBumperHit.distance)) {
        nearestBumperHit = { ...hit, bumper };
      }
    }

    const receiverHit = getRayReceiverHit(origin, direction, layout.receivers);
    if (bounced && receiverHit
      && (!nearestBumperHit || receiverHit.distance < nearestBumperHit.distance)) {
      targetHit = receiverHit;
      points.push(receiverHit.point);
      break;
    }

    if (nearestBumperHit && bounceCount < layout.maxBounces) {
      points.push(nearestBumperHit.point);
      origin = nearestBumperHit.point;
      direction = reflectDirection(direction, nearestBumperHit.bumper.angle);
      bounced = true;
      continue;
    }

    points.push(getRayBoundary(origin, direction, width, height));
    break;
  }
  return { layout, points, bounced, direction, targetHit };
}

function resizeReboundCanvas() {
  const bounds = reboundCanvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const pixelRatio = window.devicePixelRatio || 1;
  reboundCanvas.width = Math.round(bounds.width * pixelRatio);
  reboundCanvas.height = Math.round(bounds.height * pixelRatio);
  reboundContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  drawReboundPuzzle();
}

function drawReboundPuzzle() {
  if (!activePuzzle) return;
  const bounds = reboundCanvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const width = bounds.width;
  const height = bounds.height;
  const ctx = reboundContext;
  const trace = getReboundTrace(width, height);
  const selectedReceiver = activePuzzle.config.receivers.find(
    (receiver) => receiver.id === activePuzzle.selectedReceiverId
  );
  const matchingTarget = trace.targetHit
    && trace.targetHit.receiver.id === activePuzzle.selectedReceiverId;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#061722";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "rgba(102, 184, 203, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 20; x < width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 16; y < height; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  for (const receiver of trace.layout.receivers) {
    const definition = filamentColors[receiver.color];
    const selected = receiver.id === activePuzzle.selectedReceiverId;
    ctx.beginPath();
    ctx.arc(receiver.x, receiver.y, selected ? 13 : 10, 0, Math.PI * 2);
    ctx.fillStyle = selected ? "rgba(214, 249, 255, 0.12)" : "rgba(9, 29, 40, 0.9)";
    ctx.fill();
    ctx.lineWidth = selected ? 2 : 1;
    ctx.strokeStyle = definition.hex;
    ctx.shadowColor = definition.glow;
    ctx.shadowBlur = selected ? 12 : 5;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = definition.hex;
    ctx.font = "7px 'DM Mono', monospace";
    ctx.textAlign = "right";
    ctx.fillText(receiver.label.replace("RECEIVER ", "R"), receiver.x - 15, receiver.y + 3);
    if (activePuzzle.connections.has(receiver.id)) {
      ctx.beginPath();
      ctx.arc(receiver.x, receiver.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const source = trace.layout.source;
  const emitterGlow = ctx.createRadialGradient(source.x, source.y, 1, source.x, source.y, 25);
  emitterGlow.addColorStop(0, "rgba(102, 244, 255, 0.6)");
  emitterGlow.addColorStop(1, "rgba(45, 196, 226, 0)");
  ctx.fillStyle = emitterGlow;
  ctx.fillRect(source.x - 25, source.y - 25, 50, 50);
  ctx.beginPath();
  ctx.arc(source.x, source.y, 6, 0, Math.PI * 2);
  ctx.fillStyle = "#d8fcff";
  ctx.shadowColor = "#55e6f4";
  ctx.shadowBlur = 14;
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.setLineDash([5, 6]);
  ctx.lineWidth = 2;
  const selectedColor = activePuzzle.selectedColor
    ? filamentColors[activePuzzle.selectedColor]
    : null;
  ctx.strokeStyle = matchingTarget ? "#7cf2a1" : selectedColor ? selectedColor.hex : "#6ce4f2";
  ctx.shadowColor = matchingTarget ? "#71f29a" : selectedColor ? selectedColor.glow : "#48d9ec";
  ctx.shadowBlur = 9;
  ctx.beginPath();
  trace.points.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.stroke();
  ctx.restore();

  trace.layout.bumpers.forEach((bumper, index) => {
    const adjustable = Boolean(bumper.adjustable);
    const bumperColor = adjustable ? "#8ee9f0" : "#e4bd7b";
    ctx.lineCap = "round";
    ctx.lineWidth = 12;
    ctx.strokeStyle = adjustable ? "rgba(53, 176, 199, 0.18)" : "rgba(228, 189, 123, 0.16)";
    ctx.shadowColor = adjustable ? "#4ddbed" : "#e4bd7b";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(bumper.first.x, bumper.first.y);
    ctx.lineTo(bumper.second.x, bumper.second.y);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.strokeStyle = bumperColor;
    ctx.shadowBlur = 4;
    ctx.stroke();
    ctx.shadowBlur = 0;
    for (const point of [bumper.first, bumper.second]) {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = adjustable ? "#d8fcff" : "#ffe5b6";
      ctx.fill();
    }
    ctx.fillStyle = bumperColor;
    ctx.font = "6px 'DM Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(adjustable ? "A" : `B${index}`, bumper.center.x, bumper.center.y - 7);
  });

  energyProjectileSystem.draw(ctx);

  ctx.fillStyle = "rgba(160, 198, 208, 0.68)";
  ctx.font = "7px 'DM Mono', monospace";
  ctx.textAlign = "left";
  ctx.fillText(
    trace.bounced
      ? `${trace.layout.bumpers.length} SURFACES // REBOUND TRACE`
      : "NO REBOUND // ROTATE BUMPER",
    10,
    14
  );
  ctx.textAlign = "right";
  ctx.fillStyle = matchingTarget ? "#9af0b2" : "rgba(160, 198, 208, 0.68)";
  ctx.fillText(
    selectedReceiver
      ? matchingTarget ? "TARGET LOCKED" : "ADJUST ANGLE TO LOCK"
      : "SELECT A RECEIVER",
    width - 10,
    14
  );
}

function updateReboundControls() {
  if (!activePuzzle) return;
  bumperAngleInput.disabled = energyProjectileSystem.hasActiveProjectiles;
  launchProjectileButton.disabled = energyProjectileSystem.hasActiveProjectiles
    || !activePuzzle.selectedColor
    || !activePuzzle.selectedReceiverId;
  bumperAngleReadout.textContent = `${reboundGame.angle}°`;
  drawReboundPuzzle();
}

function setReboundAimStatus() {
  if (!activePuzzle || !activePuzzle.selectedReceiverId) return;
  const bounds = reboundCanvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const trace = getReboundTrace(bounds.width, bounds.height);
  const locked = trace.targetHit
    && trace.targetHit.receiver.id === activePuzzle.selectedReceiverId;
  const receiver = activePuzzle.config.receivers.find(
    (item) => item.id === activePuzzle.selectedReceiverId
  );
  reboundStatus.dataset.state = locked ? "locked" : "idle";
  reboundStatus.textContent = locked
    ? `TRAJECTORY LOCKED // ${receiver.label} // REBOUND CONFIRMED.`
    : "TRAJECTORY MISALIGNED // ROTATE THE BUMPER UNTIL THE PREVIEW HITS YOUR RECEIVER.";
}

function segmentCircleIntersection(start, end, receiver) {
  const segment = { x: end.x - start.x, y: end.y - start.y };
  const offset = { x: start.x - receiver.x, y: start.y - receiver.y };
  const lengthSquared = segment.x * segment.x + segment.y * segment.y;
  if (!lengthSquared) return null;
  const projection = -(offset.x * segment.x + offset.y * segment.y) / lengthSquared;
  const closest = Math.max(0, Math.min(1, projection));
  const closestX = start.x + segment.x * closest;
  const closestY = start.y + segment.y * closest;
  if (Math.hypot(closestX - receiver.x, closestY - receiver.y) > receiver.radius) return null;

  const discriminant = projection * projection
    - (offset.x * offset.x + offset.y * offset.y - receiver.radius * receiver.radius) / lengthSquared;
  const fraction = Math.max(0, projection - Math.sqrt(Math.max(0, discriminant)));
  if (fraction > 1) return null;
  return {
    fraction,
    point: { x: start.x + segment.x * fraction, y: start.y + segment.y * fraction },
  };
}

function finishProjectileAtReceiver(receiver, projectile) {
  if (!activePuzzle) return;
  if (!projectile.bounced) {
    gameAudio.playWarning();
    reboundStatus.dataset.state = "warning";
    reboundStatus.textContent = "DIRECT CONTACT REJECTED // THE PROJECTILE MUST REBOUND FIRST.";
    filamentFeedback.dataset.state = "warning";
    filamentFeedback.textContent = "Receiver interlock requires an indirect rebound.";
  } else {
    completeFilamentRoute(receiver.id, projectile.color, projectile.targetReceiverId);
  }
  updateFilamentPuzzleDisplay(activePuzzle);
  updateReboundControls();
}

function updateEnergyProjectiles(delta) {
  const bounds = reboundCanvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const layout = getReboundLayout(bounds.width, bounds.height);
  energyProjectileSystem.update(
    delta,
    layout,
    (receiver, projectile) => finishProjectileAtReceiver(receiver, projectile),
    () => {
      gameAudio.playWarning();
      reboundStatus.dataset.state = "warning";
      reboundStatus.textContent = "SHOT MISSED // RETUNE THE BUMPER AND TRY AGAIN.";
      if (activePuzzle) updateFilamentPuzzleDisplay(activePuzzle);
      updateReboundControls();
    }
  );
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;

  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  if (levelActive) {
    const worldWidth = getLevelWorldWidth(bounds.width);
    player.x = Math.min(player.x, worldWidth - player.width);
    camera.x = Math.min(camera.x, worldWidth - bounds.width);
  }

  drawVaultScene(context, bounds.width, bounds.height);
  if (activePuzzle) renderFilamentConnections(activePuzzle);
  resizeReboundCanvas();
}

function drawVaultScene(ctx, width, height, timestamp = 0) {
  if (levelActive) {
    const worldWidth = getLevelWorldWidth(width);
    drawSideScrollingLevel(ctx, width, height, timestamp);
    ctx.save();
    ctx.translate(-camera.x, 0);
    drawWalkways(ctx, width, height, worldWidth, timestamp);
    drawWorldInteractables(ctx, width, height, worldWidth, timestamp);
    drawCollectibleEffects(ctx);
    securitySystem.draw(ctx, width, height, worldWidth, timestamp);
    drawPlayer(ctx, timestamp);
    ctx.restore();
    return;
  }

  const horizon = height * 0.68;
  const centerX = width * 0.5;
  const unit = Math.min(width, height);

  const background = ctx.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, "#102a38");
  background.addColorStop(0.58, "#0b202d");
  background.addColorStop(1, "#07131c");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  drawWallPanels(ctx, width, horizon, unit);
  drawEnergyPipes(ctx, width, horizon, unit);
  drawFrost(ctx, width, horizon, unit, timestamp);
  drawCryoChamber(ctx, width * 0.19, horizon, unit, "POD 01", timestamp);
  drawCryoChamber(ctx, width * 0.81, horizon, unit, "POD 02", timestamp);
  drawVaultDoor(ctx, centerX, horizon, unit, timestamp);
  drawFloor(ctx, width, height, horizon, timestamp);
  drawMachinery(ctx, width, height, horizon, unit, timestamp);
  drawEnvironmentalLighting(ctx, width, height, timestamp);
  drawIceParticles(ctx, width, height, timestamp);
}

function drawSideScrollingLevel(ctx, width, height, timestamp) {
  const floorY = height * 0.7;
  const unit = Math.min(width, height);
  const environment = activeLevelConfig && activeLevelConfig.environment;
  const background = ctx.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, environment ? environment.sky : "#0c2533");
  background.addColorStop(0.58, environment ? environment.mid : "#102b38");
  background.addColorStop(1, "#07131c");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  drawSideWallPanels(ctx, width, height, camera.x * 0.06);
  drawSideMachinery(ctx, width, height, camera.x * 0.12, timestamp);
  drawSideCryoChambers(ctx, width, height, camera.x * 0.2, timestamp);
  drawSidePipes(ctx, width, height, camera.x * 0.27);
  drawSideStorageContainers(ctx, width, floorY, camera.x * 0.34);
  drawLevelEnvironment(ctx, width, height, timestamp, environment);
  drawFrost(ctx, width, floorY, unit, timestamp);
  drawSideMetalFloor(ctx, width, height, floorY, camera.x, timestamp);
  drawEnvironmentalLighting(ctx, width, height, timestamp);
  drawIceParticles(ctx, width, height, timestamp);
}

function drawLevelEnvironment(ctx, width, height, timestamp, environment) {
  if (!environment) return;

  const bayWidth = Math.max(180, width * 0.42);
  const offset = (camera.x * 0.14) % bayWidth;
  const bayHeight = height * 0.48;
  const top = height * 0.12;
  const secondary = environment.secondary;

  ctx.save();
  for (let index = -1; index < Math.ceil(width / bayWidth) + 1; index += 1) {
    const x = index * bayWidth - offset + width * 0.08;
    const centerX = x + bayWidth / 2;
    const centerY = top + bayHeight / 2;
    const pulse = 0.72 + Math.sin(timestamp * 0.0015 + index) * 0.16;
    ctx.globalAlpha = 0.58;
    ctx.strokeStyle = environment.accent;
    ctx.fillStyle = environment.accent;
    ctx.lineWidth = 2;
    ctx.shadowColor = environment.accent;
    ctx.shadowBlur = 7;

    if (environment.theme === "reactor") {
      ctx.strokeRect(centerX - bayWidth * 0.16, top, bayWidth * 0.32, bayHeight);
      ctx.globalAlpha = 0.1;
      ctx.fillRect(centerX - bayWidth * 0.12, top + 8, bayWidth * 0.24, bayHeight - 16);
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.arc(centerX, centerY, bayWidth * 0.1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillRect(centerX - 2, top + 12, 4, bayHeight - 24);
      ctx.strokeStyle = secondary;
      ctx.beginPath();
      ctx.moveTo(centerX - bayWidth * 0.22, top + bayHeight * 0.18);
      ctx.lineTo(centerX - bayWidth * 0.16, top + bayHeight * 0.18);
      ctx.moveTo(centerX + bayWidth * 0.16, top + bayHeight * 0.82);
      ctx.lineTo(centerX + bayWidth * 0.22, top + bayHeight * 0.82);
      ctx.stroke();
    } else if (environment.theme === "laboratory") {
      ctx.globalAlpha = 0.28;
      ctx.strokeRect(x + bayWidth * 0.12, top + 8, bayWidth * 0.76, bayHeight - 16);
      const filamentColors = ["#60e7b5", "#ffd166", "#ff6f73", "#68a8ff"];
      filamentColors.forEach((color, colorIndex) => {
        const beamX = x + bayWidth * (0.25 + colorIndex * 0.16);
        ctx.globalAlpha = 0.52 + Math.sin(timestamp * 0.002 + colorIndex) * 0.14;
        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.beginPath();
        ctx.moveTo(beamX, top + bayHeight * 0.18);
        ctx.lineTo(beamX, top + bayHeight * 0.8);
        ctx.stroke();
        ctx.fillRect(beamX - 3, top + bayHeight * 0.48, 6, 3);
      });
    } else if (environment.theme === "thermal") {
      ctx.globalAlpha = 0.24;
      ctx.fillRect(x + bayWidth * 0.18, top + bayHeight * 0.56, bayWidth * 0.64, bayHeight * 0.28);
      ctx.strokeRect(x + bayWidth * 0.18, top + bayHeight * 0.56, bayWidth * 0.64, bayHeight * 0.28);
      ctx.globalAlpha = 0.56;
      ctx.strokeStyle = secondary;
      for (let vent = 0; vent < 4; vent += 1) {
        const ventX = x + bayWidth * (0.3 + vent * 0.13);
        ctx.beginPath();
        ctx.moveTo(ventX, top + bayHeight * 0.76);
        ctx.quadraticCurveTo(
          ventX + Math.sin(timestamp * 0.002 + vent) * 5,
          top + bayHeight * 0.48,
          ventX,
          top + bayHeight * 0.22
        );
        ctx.stroke();
      }
    } else if (environment.theme === "ice-passage") {
      ctx.globalAlpha = 0.17;
      ctx.beginPath();
      ctx.moveTo(x + bayWidth * 0.08, top);
      ctx.lineTo(x + bayWidth * 0.25, top + bayHeight * 0.58);
      ctx.lineTo(x + bayWidth * 0.35, top + bayHeight * 0.3);
      ctx.lineTo(x + bayWidth * 0.5, top + bayHeight * 0.76);
      ctx.lineTo(x + bayWidth * 0.68, top + bayHeight * 0.24);
      ctx.lineTo(x + bayWidth * 0.9, top + bayHeight * 0.68);
      ctx.lineTo(x + bayWidth * 0.94, top);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 0.48;
      ctx.beginPath();
      ctx.moveTo(centerX, top + bayHeight * 0.18);
      ctx.lineTo(centerX - 8, top + bayHeight * 0.38);
      ctx.lineTo(centerX + 5, top + bayHeight * 0.54);
      ctx.lineTo(centerX - 12, top + bayHeight * 0.82);
      ctx.stroke();
    } else if (environment.theme === "ultimate-core") {
      const coreRadius = bayWidth * 0.13;
      const coreGlow = ctx.createRadialGradient(centerX, centerY, 1, centerX, centerY, coreRadius * 2.8);
      coreGlow.addColorStop(0, environment.accent);
      coreGlow.addColorStop(1, "rgba(80, 190, 225, 0)");
      ctx.globalAlpha = 0.38;
      ctx.fillStyle = coreGlow;
      ctx.fillRect(centerX - coreRadius * 3, centerY - coreRadius * 3, coreRadius * 6, coreRadius * 6);
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = secondary;
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, coreRadius * 1.8, coreRadius * 0.72, -0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = environment.accent;
      ctx.beginPath();
      ctx.arc(centerX, centerY, coreRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = environment.accent;
      ctx.fillRect(centerX - 2, centerY - coreRadius * 0.55, 4, coreRadius * 1.1);
    }

    ctx.globalAlpha = 0.48;
    ctx.shadowBlur = 0;
    ctx.fillStyle = environment.accent;
    ctx.font = "700 7px 'DM Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(environment.label, centerX, top + bayHeight + 10);
  }
  ctx.restore();
}

function drawSideWallPanels(ctx, width, height, parallaxOffset) {
  const panelWidth = Math.max(130, Math.min(210, width * 0.17));
  const offset = parallaxOffset % panelWidth;

  for (let panelIndex = -1; panelIndex < Math.ceil(width / panelWidth) + 1; panelIndex += 1) {
    const panelX = panelIndex * panelWidth - offset;
    ctx.fillStyle = panelIndex % 2 === 0 ? "#102b38" : "#0c222f";
    ctx.fillRect(panelX, 0, panelWidth - 2, height * 0.7);
    ctx.strokeStyle = "rgba(157, 202, 215, 0.2)";
    ctx.lineWidth = 1;
    ctx.strokeRect(panelX + 8, 12, panelWidth - 18, height * 0.66);

    ctx.fillStyle = "rgba(151, 196, 209, 0.45)";
    ctx.fillRect(panelX + 14, height * 0.08, 3, 3);
    ctx.fillRect(panelX + panelWidth - 20, height * 0.08, 3, 3);

    ctx.strokeStyle = "rgba(154, 224, 238, 0.22)";
    ctx.beginPath();
    ctx.moveTo(panelX + panelWidth * 0.22, height * 0.36);
    ctx.lineTo(panelX + panelWidth * 0.29, height * 0.41);
    ctx.lineTo(panelX + panelWidth * 0.25, height * 0.46);
    ctx.moveTo(panelX + panelWidth * 0.76, height * 0.28);
    ctx.lineTo(panelX + panelWidth * 0.7, height * 0.33);
    ctx.lineTo(panelX + panelWidth * 0.75, height * 0.38);
    ctx.stroke();

    if (panelIndex % 2 === 0) {
      const fractureX = panelX + panelWidth * 0.53;
      ctx.strokeStyle = "rgba(188, 232, 244, 0.34)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(fractureX, height * 0.15);
      ctx.lineTo(fractureX - 6, height * 0.2);
      ctx.lineTo(fractureX + 3, height * 0.25);
      ctx.lineTo(fractureX - 8, height * 0.32);
      ctx.lineTo(fractureX - 5, height * 0.39);
      ctx.moveTo(fractureX + 2, height * 0.25);
      ctx.lineTo(fractureX + 12, height * 0.28);
      ctx.lineTo(fractureX + 16, height * 0.34);
      ctx.moveTo(fractureX - 7, height * 0.31);
      ctx.lineTo(fractureX - 18, height * 0.34);
      ctx.stroke();
    }
  }

  const coldGlow = ctx.createLinearGradient(0, 0, width, height * 0.6);
  coldGlow.addColorStop(0, "rgba(84, 191, 219, 0.04)");
  coldGlow.addColorStop(0.52, "rgba(62, 184, 211, 0.12)");
  coldGlow.addColorStop(1, "rgba(8, 23, 33, 0.02)");
  ctx.fillStyle = coldGlow;
  ctx.fillRect(0, 0, width, height * 0.7);
}

function drawSideMachinery(ctx, width, height, parallaxOffset, timestamp) {
  const spacing = Math.max(220, width * 0.34);
  const machineWidth = Math.max(92, width * 0.15);
  const offset = parallaxOffset % spacing;

  for (let machineIndex = -1; machineIndex < Math.ceil(width / spacing) + 1; machineIndex += 1) {
    const machineX = machineIndex * spacing + width * 0.11 - offset;
    const machineY = height * 0.39;
    const machineHeight = height * 0.16;

    ctx.fillStyle = "rgba(4, 17, 26, 0.78)";
    drawRoundRect(ctx, machineX, machineY, machineWidth, machineHeight, 5);
    ctx.fill();
    ctx.strokeStyle = "rgba(138, 187, 200, 0.4)";
    ctx.lineWidth = 2;
    drawRoundRect(ctx, machineX, machineY, machineWidth, machineHeight, 5);
    ctx.stroke();

    ctx.fillStyle = "#1c3947";
    ctx.fillRect(machineX + 9, machineY + 10, machineWidth - 18, machineHeight * 0.48);
    ctx.fillStyle = "rgba(63, 206, 232, 0.35)";
    ctx.fillRect(machineX + 13, machineY + 14, machineWidth - 26, 3);

    for (let ventIndex = 0; ventIndex < 4; ventIndex += 1) {
      ctx.fillStyle = "rgba(151, 187, 195, 0.45)";
      ctx.fillRect(machineX + 12 + ventIndex * 12, machineY + machineHeight * 0.74, 7, 2);
    }

    const indicatorPulse = 0.52 + Math.sin(timestamp * 0.0016 + machineIndex) * 0.2;
    ctx.fillStyle = machineIndex % 2 === 0
      ? `rgba(95, 229, 242, ${indicatorPulse})`
      : `rgba(229, 173, 104, ${indicatorPulse})`;
    ctx.shadowColor = machineIndex % 2 === 0 ? "#5fe5f2" : "#e5ad68";
    ctx.shadowBlur = 5 + indicatorPulse * 5;
    ctx.fillRect(machineX + machineWidth - 14, machineY + machineHeight - 14, 4, 4);
    ctx.shadowBlur = 0;
  }
}

function drawSideCryoChambers(ctx, width, height, parallaxOffset, timestamp) {
  const spacing = Math.max(150, width * 0.37);
  const chamberWidth = Math.max(56, Math.min(112, width * 0.12));
  const chamberHeight = height * 0.42;
  const offset = parallaxOffset % spacing;

  for (let chamberIndex = -1; chamberIndex < Math.ceil(width / spacing) + 1; chamberIndex += 1) {
    const chamberX = chamberIndex * spacing + width * 0.14 - offset;
    drawSideCryoChamber(
      ctx,
      chamberX,
      height * 0.14,
      chamberWidth,
      chamberHeight,
      chamberIndex,
      timestamp
    );
  }
}

function drawSideCryoChamber(ctx, x, y, width, height, chamberIndex, timestamp) {
  const centerX = x + width / 2;
  const radius = width * 0.22;
  const glow = ctx.createRadialGradient(centerX, y + height * 0.48, 0, centerX, y + height * 0.48, width * 1.15);
  glow.addColorStop(0, "rgba(64, 217, 240, 0.2)");
  glow.addColorStop(1, "rgba(64, 217, 240, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - width * 0.7, y, width * 2.4, height);

  const casing = ctx.createLinearGradient(x, 0, x + width, 0);
  casing.addColorStop(0, "#617b84");
  casing.addColorStop(0.18, "#263f4c");
  casing.addColorStop(0.82, "#172f3d");
  casing.addColorStop(1, "#789097");
  ctx.fillStyle = casing;
  drawRoundRect(ctx, x, y, width, height, radius);
  ctx.fill();
  ctx.strokeStyle = "rgba(207, 238, 242, 0.7)";
  ctx.lineWidth = 1.5;
  drawRoundRect(ctx, x, y, width, height, radius);
  ctx.stroke();

  const glassX = x + width * 0.14;
  const glassY = y + height * 0.08;
  const glassWidth = width * 0.72;
  const glassHeight = height * 0.75;
  const glass = ctx.createLinearGradient(glassX, glassY, glassX + glassWidth, glassY + glassHeight);
  glass.addColorStop(0, "rgba(55, 168, 197, 0.78)");
  glass.addColorStop(0.55, "rgba(12, 64, 89, 0.92)");
  glass.addColorStop(1, "rgba(8, 33, 51, 0.96)");
  ctx.fillStyle = glass;
  drawRoundRect(ctx, glassX, glassY, glassWidth, glassHeight, radius * 0.7);
  ctx.fill();

  const coreCenterY = glassY + glassHeight * 0.52;
  const corePulse = 0.91 + Math.sin(timestamp * 0.002 + chamberIndex) * 0.09;
  const core = ctx.createRadialGradient(
    centerX,
    coreCenterY,
    1,
    centerX,
    coreCenterY,
    glassWidth * 0.58 * corePulse
  );
  core.addColorStop(0, "rgba(171, 251, 255, 0.96)");
  core.addColorStop(0.3, "rgba(51, 200, 232, 0.58)");
  core.addColorStop(1, "rgba(25, 115, 150, 0)");
  ctx.fillStyle = core;
  drawRoundRect(ctx, glassX, glassY, glassWidth, glassHeight, radius * 0.7);
  ctx.fill();
  if (chamberIndex % 2 === 0) {
    drawGlassReflection(ctx, glassX, glassY, glassWidth, glassHeight, timestamp, 0.25);
  }

  const orbitAngle = timestamp * 0.0011 + chamberIndex * 1.7;
  ctx.beginPath();
  ctx.arc(
    centerX + Math.cos(orbitAngle) * glassWidth * 0.16,
    coreCenterY + Math.sin(orbitAngle) * glassHeight * 0.13,
    1.5,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = "#dcfcff";
  ctx.shadowColor = "#62e8f5";
  ctx.shadowBlur = 8;
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = "rgba(210, 243, 246, 0.56)";
  ctx.lineWidth = 1;
  for (let bandIndex = 1; bandIndex < 5; bandIndex += 1) {
    const bandY = glassY + (glassHeight * bandIndex) / 5;
    ctx.beginPath();
    ctx.moveTo(glassX + 2, bandY);
    ctx.lineTo(glassX + glassWidth - 2, bandY);
    ctx.stroke();
  }

  ctx.fillStyle = "#859ca3";
  ctx.fillRect(x + width * 0.25, y + height * 0.88, width * 0.5, height * 0.06);
  ctx.fillStyle = "#62edf3";
  ctx.fillRect(x + width * 0.78, y + height * 0.83, 3, 4);
  ctx.fillStyle = "rgba(221, 245, 248, 0.76)";
  ctx.font = `${Math.max(7, width * 0.11)}px monospace`;
  ctx.textAlign = "center";
  ctx.fillText(`CORE 0${Math.abs(chamberIndex) + 1}`, centerX, y - 7);
}

function drawSidePipes(ctx, width, height, parallaxOffset) {
  const pipeRows = [height * 0.11, height * 0.62];
  const shift = parallaxOffset % Math.max(160, width * 0.24);

  ctx.save();
  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(54, 222, 245, 0.86)";
  ctx.shadowBlur = 12;
  ctx.strokeStyle = "rgba(43, 192, 221, 0.62)";
  ctx.lineWidth = Math.max(6, Math.min(13, width * 0.012));
  ctx.beginPath();
  for (const pipeY of pipeRows) {
    ctx.moveTo(0, pipeY);
    ctx.lineTo(width, pipeY);
  }
  for (let dropIndex = -1; dropIndex < 6; dropIndex += 1) {
    const pipeX = dropIndex * width * 0.24 + width * 0.12 - shift;
    ctx.moveTo(pipeX, pipeRows[0]);
    ctx.lineTo(pipeX, pipeRows[1]);
  }
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#405d68";
  ctx.lineWidth = Math.max(4, Math.min(9, width * 0.008));
  ctx.stroke();
  ctx.strokeStyle = "#74eafa";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawSideStorageContainers(ctx, width, floorY, parallaxOffset) {
  const spacing = Math.max(200, width * 0.46);
  const containerWidth = Math.max(92, Math.min(194, width * 0.16));
  const containerHeight = floorY * 0.17;
  const offset = parallaxOffset % spacing;

  for (let containerIndex = -1; containerIndex < Math.ceil(width / spacing) + 1; containerIndex += 1) {
    const containerX = containerIndex * spacing + width * 0.02 - offset;
    const containerY = floorY - containerHeight;
    const panelInset = containerWidth * 0.12;
    ctx.fillStyle = "#263f4b";
    ctx.fillRect(containerX, containerY, containerWidth, containerHeight);
    ctx.strokeStyle = "rgba(175, 217, 226, 0.62)";
    ctx.lineWidth = 1;
    ctx.strokeRect(containerX, containerY, containerWidth, containerHeight);

    ctx.fillStyle = "#132c38";
    ctx.fillRect(containerX + panelInset, containerY + 9, containerWidth - panelInset * 2, containerHeight * 0.55);
    ctx.strokeStyle = "rgba(123, 194, 210, 0.4)";
    ctx.strokeRect(containerX + panelInset, containerY + 9, containerWidth - panelInset * 2, containerHeight * 0.55);
    ctx.fillStyle = "rgba(89, 219, 239, 0.52)";
    ctx.fillRect(containerX + panelInset + 7, containerY + 16, containerWidth * 0.32, 3);

    for (let ventIndex = 0; ventIndex < 4; ventIndex += 1) {
      ctx.fillStyle = "rgba(171, 199, 205, 0.65)";
      ctx.fillRect(containerX + panelInset + ventIndex * 9, containerY + containerHeight * 0.78, 6, 2);
    }
    ctx.fillStyle = containerIndex % 2 === 0 ? "#67e5ee" : "#e7b46b";
    ctx.fillRect(containerX + containerWidth - 11, containerY + containerHeight - 12, 4, 4);
  }
}

function drawSideMetalFloor(ctx, width, height, floorY, cameraX, timestamp) {
  const floor = ctx.createLinearGradient(0, floorY, 0, height);
  floor.addColorStop(0, "#1b3945");
  floor.addColorStop(0.12, "#112832");
  floor.addColorStop(1, "#07131b");
  ctx.fillStyle = floor;
  ctx.fillRect(0, floorY, width, height - floorY);

  ctx.fillStyle = "rgba(102, 228, 239, 0.68)";
  ctx.fillRect(0, floorY, width, 2);
  ctx.strokeStyle = "rgba(135, 192, 205, 0.2)";
  ctx.lineWidth = 1;

  for (let seamY = 1; seamY <= 3; seamY += 1) {
    const lineY = floorY + ((height - floorY) * seamY) / 4;
    ctx.beginPath();
    ctx.moveTo(0, lineY);
    ctx.lineTo(width, lineY);
    ctx.stroke();
  }
  for (let plateIndex = 1; plateIndex < Math.ceil(width / 110); plateIndex += 1) {
    const plateX = plateIndex * 110 - (cameraX % 110);
    ctx.beginPath();
    ctx.moveTo(plateX, floorY + 8);
    ctx.lineTo(plateX, height);
    ctx.stroke();
    ctx.fillStyle = "rgba(185, 218, 223, 0.48)";
    ctx.fillRect(plateX - 2, floorY + 12, 3, 3);
  }

  drawFloorReflection(ctx, width, floorY, height, timestamp, -cameraX * 0.16);
}

function drawWallPanels(ctx, width, horizon, unit) {
  const panelWidth = width * 0.19;
  const glow = ctx.createLinearGradient(0, 0, width, 0);
  glow.addColorStop(0, "rgba(83, 169, 163, 0.02)");
  glow.addColorStop(0.5, "rgba(103, 207, 194, 0.13)");
  glow.addColorStop(1, "rgba(83, 169, 163, 0.02)");

  ctx.fillStyle = "#0a171c";
  ctx.fillRect(0, 0, width, horizon);
  ctx.fillStyle = glow;
  ctx.fillRect(0, horizon * 0.16, width, horizon * 0.67);

  for (let side = 0; side < 2; side += 1) {
    const x = side === 0 ? 0 : width - panelWidth;
    ctx.fillStyle = side === 0 ? "#0c1a1e" : "#0d1b20";
    ctx.fillRect(x, 0, panelWidth, horizon);
    ctx.strokeStyle = "rgba(134, 194, 185, 0.13)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 12, 18, panelWidth - 24, horizon * 0.68);

    const lightX = side === 0 ? panelWidth - 18 : width - panelWidth + 17;
    ctx.fillStyle = "rgba(130, 231, 217, 0.58)";
    ctx.fillRect(lightX, horizon * 0.19, 2, horizon * 0.34);
    ctx.fillStyle = "rgba(130, 231, 217, 0.08)";
    ctx.fillRect(lightX - 5, horizon * 0.19, 12, horizon * 0.34);
  }

  ctx.fillStyle = "rgba(152, 225, 213, 0.48)";
  ctx.fillRect(width * 0.5 - unit * 0.09, horizon * 0.13, unit * 0.18, 2);
}

function drawEnergyPipes(ctx, width, horizon, unit) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.shadowColor = "#39d8ef";
  ctx.shadowBlur = 12;
  ctx.strokeStyle = "rgba(51, 202, 228, 0.45)";
  ctx.lineWidth = Math.max(5, unit * 0.018);
  ctx.beginPath();
  ctx.moveTo(width * 0.07, horizon * 0.18);
  ctx.lineTo(width * 0.93, horizon * 0.18);
  ctx.moveTo(width * 0.12, horizon * 0.18);
  ctx.lineTo(width * 0.12, horizon * 0.77);
  ctx.moveTo(width * 0.88, horizon * 0.18);
  ctx.lineTo(width * 0.88, horizon * 0.77);
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#435c67";
  ctx.lineWidth = Math.max(3, unit * 0.011);
  ctx.stroke();
  ctx.strokeStyle = "#70e8f4";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawFrost(ctx, width, horizon, unit, timestamp) {
  const shimmer = 0.84 + Math.sin(timestamp * 0.0014) * 0.12;
  ctx.save();
  ctx.globalAlpha = shimmer;
  ctx.strokeStyle = "rgba(190, 235, 244, 0.72)";
  ctx.lineWidth = 1;
  ctx.shadowColor = "rgba(94, 213, 239, 0.55)";
  ctx.shadowBlur = 7 + shimmer * 3;
  ctx.beginPath();
  drawFrostBranch(ctx, width * 0.02, horizon * 0.08, unit * 0.16, Math.PI * 0.24, 3);
  drawFrostBranch(ctx, width * 0.98, horizon * 0.08, unit * 0.16, Math.PI * 0.76, 3);
  drawFrostBranch(ctx, width * 0.02, horizon * 0.72, unit * 0.1, -Math.PI * 0.2, 2);
  ctx.stroke();
  ctx.restore();

  const glintTravel = (timestamp * 0.018) % Math.max(1, horizon * 0.72);
  ctx.save();
  ctx.fillStyle = "#e7fcff";
  ctx.shadowColor = "#8aefff";
  ctx.shadowBlur = 8;
  for (const side of [0, 1]) {
    const glintY = horizon * 0.08 + glintTravel;
    const glintX = side === 0 ? width * 0.02 : width * 0.98;
    ctx.globalAlpha = 0.38 + Math.sin(timestamp * 0.003 + side) * 0.18;
    ctx.beginPath();
    ctx.moveTo(glintX - 2, glintY);
    ctx.lineTo(glintX, glintY - 4);
    ctx.lineTo(glintX + 2, glintY);
    ctx.lineTo(glintX, glintY + 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawFrostBranch(ctx, x, y, length, angle, depth) {
  const endX = x + Math.cos(angle) * length;
  const endY = y + Math.sin(angle) * length;
  ctx.moveTo(x, y);
  ctx.lineTo(endX, endY);
  if (depth === 0) return;

  for (const fraction of [0.48, 0.76]) {
    const branchX = x + (endX - x) * fraction;
    const branchY = y + (endY - y) * fraction;
    drawFrostBranch(ctx, branchX, branchY, length * 0.32, angle - 0.8, depth - 1);
    drawFrostBranch(ctx, branchX, branchY, length * 0.32, angle + 0.8, depth - 1);
  }
}

function drawCryoChamber(ctx, centerX, horizon, unit, label, timestamp) {
  const width = unit * 0.17;
  const height = unit * 0.49;
  const x = centerX - width / 2;
  const y = horizon * 0.16;
  const radius = width * 0.26;

  const glow = ctx.createRadialGradient(centerX, y + height * 0.5, 0, centerX, y + height * 0.5, width * 1.45);
  glow.addColorStop(0, "rgba(34, 207, 238, 0.25)");
  glow.addColorStop(1, "rgba(34, 207, 238, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - width, y, width * 3, height);

  ctx.fillStyle = "#435d68";
  ctx.fillRect(x - 4, y - 3, width + 8, height + 8);
  const shell = ctx.createLinearGradient(x, 0, x + width, 0);
  shell.addColorStop(0, "#516d79");
  shell.addColorStop(0.18, "#183541");
  shell.addColorStop(0.82, "#112c39");
  shell.addColorStop(1, "#66818a");
  ctx.fillStyle = shell;
  drawRoundRect(ctx, x, y, width, height, radius);
  ctx.fill();

  const glassX = x + width * 0.15;
  const glassY = y + height * 0.08;
  const glassWidth = width * 0.7;
  const glassHeight = height * 0.75;
  const glass = ctx.createLinearGradient(glassX, glassY, glassX + glassWidth, glassY + glassHeight);
  glass.addColorStop(0, "rgba(57, 169, 197, 0.72)");
  glass.addColorStop(0.5, "rgba(16, 73, 99, 0.86)");
  glass.addColorStop(1, "rgba(8, 39, 59, 0.96)");
  ctx.fillStyle = glass;
  drawRoundRect(ctx, glassX, glassY, glassWidth, glassHeight, radius * 0.7);
  ctx.fill();

  const coreCenterY = glassY + glassHeight * 0.5;
  const corePulse = 0.9 + Math.sin(timestamp * 0.0018 + centerX) * 0.1;
  const core = ctx.createRadialGradient(
    centerX,
    coreCenterY,
    1,
    centerX,
    coreCenterY,
    glassWidth * 0.6 * corePulse
  );
  core.addColorStop(0, "rgba(166, 250, 255, 0.95)");
  core.addColorStop(0.3, "rgba(58, 205, 235, 0.55)");
  core.addColorStop(1, "rgba(25, 115, 150, 0)");
  ctx.fillStyle = core;
  drawRoundRect(ctx, glassX, glassY, glassWidth, glassHeight, radius * 0.7);
  ctx.fill();
  drawGlassReflection(ctx, glassX, glassY, glassWidth, glassHeight, timestamp, 0.22);

  const orbitAngle = timestamp * 0.0012 + centerX;
  ctx.beginPath();
  ctx.arc(
    centerX + Math.cos(orbitAngle) * glassWidth * 0.16,
    coreCenterY + Math.sin(orbitAngle) * glassHeight * 0.09,
    1.6,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = "#e8fdff";
  ctx.shadowColor = "#69efff";
  ctx.shadowBlur = 9;
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = "rgba(203, 249, 255, 0.46)";
  ctx.fillRect(centerX - 1, glassY + glassHeight * 0.16, 2, glassHeight * 0.62);
  for (let band = 1; band < 5; band += 1) {
    ctx.fillStyle = "rgba(187, 244, 250, 0.24)";
    ctx.fillRect(glassX, glassY + (glassHeight * band) / 5, glassWidth, 1);
  }

  ctx.strokeStyle = "rgba(195, 239, 245, 0.75)";
  ctx.lineWidth = 1;
  drawRoundRect(ctx, glassX, glassY, glassWidth, glassHeight, radius * 0.7);
  ctx.stroke();
  ctx.fillStyle = "#8ca5ad";
  ctx.fillRect(x + width * 0.25, y + height * 0.86, width * 0.5, height * 0.07);
  ctx.fillStyle = "#70f3ec";
  ctx.fillRect(x + width * 0.78, y + height * 0.82, 3, 3);
  ctx.fillStyle = "rgba(225, 246, 249, 0.85)";
  ctx.font = `${Math.max(7, unit * 0.018)}px monospace`;
  ctx.textAlign = "center";
  ctx.fillText(label, centerX, y - 8);
}

function drawRoundRect(ctx, x, y, width, height, radius) {
  const corner = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + corner, y);
  ctx.arcTo(x + width, y, x + width, y + height, corner);
  ctx.arcTo(x + width, y + height, x, y + height, corner);
  ctx.arcTo(x, y + height, x, y, corner);
  ctx.arcTo(x, y, x + width, y, corner);
  ctx.closePath();
}

function drawMachinery(ctx, width, height, horizon, unit, timestamp) {
  for (const side of [0, 1]) {
    const machineWidth = unit * 0.15;
    const machineHeight = unit * 0.15;
    const x = side === 0 ? width * 0.035 : width * 0.965 - machineWidth;
    const y = horizon + (height - horizon) * 0.35;
    ctx.fillStyle = "#263e49";
    ctx.fillRect(x, y, machineWidth, machineHeight);
    ctx.strokeStyle = "rgba(178, 215, 224, 0.65)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, machineWidth, machineHeight);

    ctx.fillStyle = "#081a24";
    ctx.fillRect(x + machineWidth * 0.12, y + machineHeight * 0.12, machineWidth * 0.76, machineHeight * 0.43);
    ctx.fillStyle = "rgba(54, 203, 229, 0.28)";
    ctx.fillRect(x + machineWidth * 0.18, y + machineHeight * 0.2, machineWidth * 0.64, machineHeight * 0.27);
    for (let vent = 0; vent < 4; vent += 1) {
      ctx.fillStyle = "rgba(192, 220, 224, 0.62)";
      ctx.fillRect(x + machineWidth * (0.15 + vent * 0.18), y + machineHeight * 0.68, machineWidth * 0.1, 2);
    }
    const indicatorPulse = 0.62 + Math.sin(timestamp * 0.0018 + side * Math.PI) * 0.2;
    ctx.fillStyle = side === 0
      ? `rgba(114, 244, 237, ${indicatorPulse})`
      : `rgba(233, 173, 94, ${indicatorPulse})`;
    ctx.shadowColor = side === 0 ? "#72f4ed" : "#e9ad5e";
    ctx.shadowBlur = 6 + indicatorPulse * 4;
    ctx.fillRect(x + machineWidth * 0.78, y + machineHeight * 0.79, 3, 3);
    ctx.shadowBlur = 0;
  }
}

function drawVaultDoor(ctx, centerX, horizon, unit, timestamp) {
  const doorWidth = unit * 0.43;
  const doorHeight = horizon * 0.82;
  const doorX = centerX - doorWidth / 2;
  const doorY = horizon - doorHeight;

  ctx.fillStyle = "#13282d";
  ctx.fillRect(doorX - 9, doorY - 7, doorWidth + 18, doorHeight + 10);
  ctx.strokeStyle = "rgba(161, 220, 210, 0.46)";
  ctx.lineWidth = 2;
  ctx.strokeRect(doorX - 5, doorY - 4, doorWidth + 10, doorHeight + 6);

  const doorFill = ctx.createLinearGradient(doorX, 0, doorX + doorWidth, 0);
  doorFill.addColorStop(0, "#12272c");
  doorFill.addColorStop(0.5, "#1c373b");
  doorFill.addColorStop(1, "#102329");
  ctx.fillStyle = doorFill;
  ctx.fillRect(doorX, doorY, doorWidth, doorHeight);

  ctx.strokeStyle = "rgba(137, 209, 198, 0.28)";
  ctx.lineWidth = 1;
  ctx.strokeRect(doorX + 12, doorY + 12, doorWidth - 24, doorHeight - 24);

  ctx.fillStyle = "rgba(5, 15, 20, 0.72)";
  ctx.fillRect(centerX - doorWidth * 0.31, doorY + doorHeight * 0.18, doorWidth * 0.62, doorHeight * 0.47);

  const glassX = centerX - doorWidth * 0.29;
  const glassY = doorY + doorHeight * 0.2;
  const glassWidth = doorWidth * 0.58;
  const glassHeight = doorHeight * 0.43;
  const glass = ctx.createLinearGradient(0, doorY, 0, doorY + doorHeight * 0.7);
  glass.addColorStop(0, "rgba(117, 211, 199, 0.2)");
  glass.addColorStop(1, "rgba(117, 211, 199, 0.015)");
  ctx.fillStyle = glass;
  ctx.fillRect(glassX, glassY, glassWidth, glassHeight);
  drawGlassReflection(ctx, glassX, glassY, glassWidth, glassHeight, timestamp, 0.12);

  ctx.fillStyle = "rgba(164, 232, 220, 0.6)";
  ctx.fillRect(centerX - 2, doorY + doorHeight * 0.22, 4, doorHeight * 0.4);
  ctx.fillStyle = "#e4ad62";
  ctx.fillRect(doorX + doorWidth * 0.76, doorY + doorHeight * 0.73, 4, 4);

  const beaconPulse = 0.42 + Math.sin(timestamp * 0.002) * 0.2;
  ctx.fillStyle = `rgba(122, 216, 202, ${beaconPulse})`;
  ctx.shadowColor = "#7de8dc";
  ctx.shadowBlur = 7 + beaconPulse * 5;
  ctx.fillRect(centerX - doorWidth * 0.14, doorY - 13, doorWidth * 0.28, 2);
  ctx.shadowBlur = 0;
}

function drawFloor(ctx, width, height, horizon, timestamp) {
  const floor = ctx.createLinearGradient(0, horizon, 0, height);
  floor.addColorStop(0, "#172a2c");
  floor.addColorStop(1, "#091316");
  ctx.fillStyle = floor;
  ctx.fillRect(0, horizon, width, height - horizon);

  ctx.strokeStyle = "rgba(135, 205, 193, 0.15)";
  ctx.lineWidth = 1;
  for (let step = 1; step <= 7; step += 1) {
    const progress = step / 7;
    const y = horizon + (height - horizon) * progress * progress;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  for (let step = -5; step <= 5; step += 1) {
    ctx.beginPath();
    ctx.moveTo(width * 0.5 + step * 2, horizon);
    ctx.lineTo(width * 0.5 + step * width * 0.16, height);
    ctx.stroke();
  }

  const coldLight = ctx.createRadialGradient(width * 0.5, horizon, 0, width * 0.5, horizon, width * 0.45);
  coldLight.addColorStop(0, "rgba(116, 218, 204, 0.14)");
  coldLight.addColorStop(1, "rgba(116, 218, 204, 0)");
  ctx.fillStyle = coldLight;
  ctx.fillRect(0, horizon, width, height - horizon);

  drawFloorReflection(ctx, width, horizon, height, timestamp);
}

function drawIceParticles(ctx, width, height, timestamp) {
  ctx.save();
  const particleCount = Math.min(56, Math.max(28, Math.round(width / 23)));
  for (let index = 0; index < particleCount; index += 1) {
    const layer = index % 3;
    const speed = 0.007 + layer * 0.004;
    const baseX = ((index * 67 + 29) % 997) / 997 * width;
    const xDrift = timestamp * (0.0015 + layer * 0.001) + Math.sin(timestamp * 0.001 + index) * 3;
    const x = ((baseX + xDrift) % width + width) % width;
    const baseY = ((index * 43 + 17) % 991) / 991 * height;
    const y = (baseY + timestamp * speed) % height;
    const size = 0.8 + layer * 0.55 + (index % 5 === 0 ? 0.5 : 0);
    ctx.globalAlpha = 0.28 + (index % 4) * 0.11;
    ctx.fillStyle = "#d9f6ff";

    if (layer === 2 && index % 4 === 0) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - size, y + size * 2.4);
      ctx.lineTo(x + size * 0.35, y + size * 2.6);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(x, y, size, size);
    }
  }
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.68;
  ctx.fillStyle = "#98f4ff";
  ctx.shadowColor = "#48dff5";
  ctx.shadowBlur = 4;
  for (let index = 0; index < 6; index += 1) {
    const phase = timestamp * 0.0007 + index * 1.9;
    const baseX = ((index * 137 + 53) % 977) / 977 * width;
    const baseY = ((index * 173 + 71) % 911) / 911 * height * 0.82;
    const x = (baseX + Math.sin(phase) * 7 + width) % width;
    const y = baseY + Math.cos(phase * 0.8) * 5;
    ctx.beginPath();
    ctx.arc(x, y, index % 3 === 0 ? 1.5 : 1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawEnvironmentalLighting(ctx, width, height, timestamp) {
  const sweep = 0.5 + Math.sin(timestamp * 0.00025) * 0.5;
  const beamX = width * (0.12 + sweep * 0.72);
  const pulse = 0.82 + Math.sin(timestamp * 0.00065) * 0.1;
  const beam = ctx.createLinearGradient(
    beamX - width * 0.16,
    0,
    beamX + width * 0.18,
    height * 0.78
  );
  beam.addColorStop(0, "rgba(72, 196, 231, 0)");
  beam.addColorStop(0.42, "rgba(78, 198, 231, 0.025)");
  beam.addColorStop(0.52, `rgba(138, 231, 249, ${0.075 * pulse})`);
  beam.addColorStop(0.62, "rgba(78, 198, 231, 0.025)");
  beam.addColorStop(1, "rgba(72, 196, 231, 0)");

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.fillStyle = beam;
  ctx.fillRect(0, 0, width, height * 0.82);
  ctx.restore();
}

function drawGlassReflection(ctx, x, y, width, height, timestamp, intensity) {
  const travel = (timestamp * 0.035) % (width * 1.8);
  const reflectionX = x - width * 0.45 + travel;

  ctx.save();
  drawRoundRect(ctx, x, y, width, height, Math.min(width, height) * 0.12);
  ctx.clip();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = intensity * 0.4;
  ctx.fillStyle = "#9cefff";
  ctx.beginPath();
  ctx.moveTo(reflectionX, y);
  ctx.lineTo(reflectionX + width * 0.14, y);
  ctx.lineTo(reflectionX + width * 0.48, y + height);
  ctx.lineTo(reflectionX + width * 0.34, y + height);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = intensity * 0.72;
  ctx.fillStyle = "#e8fcff";
  ctx.beginPath();
  ctx.moveTo(reflectionX + width * 0.055, y);
  ctx.lineTo(reflectionX + width * 0.085, y);
  ctx.lineTo(reflectionX + width * 0.42, y + height);
  ctx.lineTo(reflectionX + width * 0.39, y + height);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFloorReflection(ctx, width, floorY, height, timestamp, offset = 0) {
  const travel = ((timestamp * 0.022 + offset) % (width * 1.5)) - width * 0.25;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = "#67dff1";
  ctx.beginPath();
  ctx.moveTo(travel, floorY);
  ctx.lineTo(travel + width * 0.12, floorY);
  ctx.lineTo(travel + width * 0.4, height);
  ctx.lineTo(travel + width * 0.28, height);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = "#c8faff";
  ctx.beginPath();
  ctx.moveTo(travel + width * 0.04, floorY);
  ctx.lineTo(travel + width * 0.065, floorY);
  ctx.lineTo(travel + width * 0.34, height);
  ctx.lineTo(travel + width * 0.315, height);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function getLevelWorldWidth(viewportWidth) {
  return viewportWidth * (activeLevelConfig ? activeLevelConfig.worldWidth : 4);
}

function setSecurityStatus(state, message) {
  if (securityStatus.dataset.state !== state) securityStatus.dataset.state = state;
  if (securityStatus.textContent !== message) securityStatus.textContent = message;
}

function updateSecuritySystem(delta, viewportWidth, viewportHeight, worldWidth) {
  const events = securitySystem.update(
    delta,
    player,
    viewportWidth,
    viewportHeight,
    worldWidth
  );
  if (!activeLevelConfig || !activeLevelConfig.security) return;

  if (events.collision) {
    player.x = Math.max(
      0,
      Math.min(worldWidth - player.width, player.x + events.collision.direction * 18)
    );
    player.velocityX = events.collision.direction * 190;
    player.velocityY = -190;
    player.grounded = false;
    securityFeedbackTimer = 2;
    setSecurityStatus("collision", "IMPACT // SECURITY UNIT PUSHBACK. YOUR PUZZLE PROGRESS IS SAFE.");
    gameAudio.playWarning();
    return;
  }

  if (events.detectedNow) {
    securityFeedbackTimer = 1.8;
    setSecurityStatus("detected", "DETECTED // STAY CLEAR OF RED ALERT CONES AND MOVING UNITS.");
    gameAudio.playWarning();
    return;
  }

  if (securityFeedbackTimer > 0) {
    securityFeedbackTimer = Math.max(0, securityFeedbackTimer - delta);
    if (securityFeedbackTimer > 0) return;
  }

  if (events.detected) {
    setSecurityStatus("detected", "DETECTED // STAY CLEAR OF RED ALERT CONES AND MOVING UNITS.");
  } else if (events.clearedNow) {
    securityFeedbackTimer = 1.5;
    setSecurityStatus("clear", "SCAN CLEAR // USE COVER AND TIME YOUR MOVEMENT.");
  } else {
    setSecurityStatus("safe", "SECURITY GRID ACTIVE // AVOID MOVING UNITS AND AMBER SENSOR CONES.");
  }
}

function getFrostHazardState(walkwayIndex) {
  if (isAbilityActive("frostProtection")) {
    return {
      isHazard: false,
      hazardState: "safe",
      hazardProgress: 0,
      hazardSecondsRemaining: 0,
    };
  }
  const hazardConfig = activeLevelConfig && activeLevelConfig.hazards;
  if (!hazardConfig) {
    return {
      isHazard: false,
      hazardState: "safe",
      hazardProgress: 0,
      hazardSecondsRemaining: 0,
    };
  }

  const hazardOffset = walkwayIndex - hazardConfig.firstWalkwayIndex;
  if (hazardOffset < 0 || hazardOffset % hazardConfig.walkwayInterval !== 0) {
    return {
      isHazard: false,
      hazardState: "safe",
      hazardProgress: 0,
      hazardSecondsRemaining: 0,
    };
  }

  const hazardSlot = hazardOffset / hazardConfig.walkwayInterval;
  const cycleTime = (levelElapsedTime + hazardSlot * hazardConfig.phaseOffset)
    % hazardConfig.cycleDuration;
  let hazardState = "stable";
  let hazardProgress = 0;
  let hazardSecondsRemaining = hazardConfig.warningStart - cycleTime;

  if (cycleTime >= hazardConfig.reformingStart) {
    hazardState = "reforming";
    hazardProgress = (cycleTime - hazardConfig.reformingStart)
      / (hazardConfig.cycleDuration - hazardConfig.reformingStart);
    hazardSecondsRemaining = hazardConfig.cycleDuration - cycleTime;
  } else if (cycleTime >= hazardConfig.unstableStart) {
    hazardState = "unstable";
    hazardProgress = (cycleTime - hazardConfig.unstableStart)
      / (hazardConfig.reformingStart - hazardConfig.unstableStart);
    hazardSecondsRemaining = hazardConfig.reformingStart - cycleTime;
  } else if (cycleTime >= hazardConfig.warningStart) {
    hazardState = "warning";
    hazardProgress = (cycleTime - hazardConfig.warningStart)
      / (hazardConfig.unstableStart - hazardConfig.warningStart);
    hazardSecondsRemaining = hazardConfig.unstableStart - cycleTime;
  }

  return {
    isHazard: true,
    hazardState,
    hazardProgress,
    hazardSecondsRemaining,
  };
}

function getWalkways(width, height, worldWidth) {
  const walkways = [];
  const walkwayWidth = Math.max(72, width * 0.16);
  const walkwaySpacing = width * 0.24;

  for (let walkwayIndex = 0; ; walkwayIndex += 1) {
    const walkwayX = width * 0.22 + walkwayIndex * walkwaySpacing;
    if (walkwayX + walkwayWidth > worldWidth) break;
    walkways.push({
      x: walkwayX,
      y: height * (walkwayIndex % 3 === 1 ? 0.7 : 0.82),
      width: walkwayWidth,
      height: 14,
      ...getFrostHazardState(walkwayIndex),
    });
  }
  return walkways;
}

function drawWalkways(ctx, width, height, worldWidth, timestamp) {
  for (const walkway of getWalkways(width, height, worldWidth)) {
    const isUnavailable = walkway.hazardState === "unstable"
      || walkway.hazardState === "reforming";
    const isWarning = walkway.hazardState === "warning";
    const platformColor = isWarning ? "#7c5541" : "#304c59";
    const indicatorColor = isWarning ? "#ffb25f" : "#65dff0";

    if (isUnavailable) {
      ctx.fillStyle = "rgba(4, 17, 26, 0.52)";
      ctx.fillRect(walkway.x, walkway.y + 3, walkway.width, walkway.height + 8);
      const fractureX = walkway.x + walkway.width * 0.5;
      const shardOffset = walkway.hazardState === "reforming"
        ? 4 * (1 - walkway.hazardProgress)
        : 4 + Math.sin(timestamp * 0.016) * 2;
      ctx.fillStyle = "rgba(255, 170, 95, 0.72)";
      ctx.beginPath();
      ctx.moveTo(walkway.x + 3, walkway.y + 1);
      ctx.lineTo(fractureX - shardOffset, walkway.y + 3);
      ctx.lineTo(fractureX - 8 - shardOffset, walkway.y + walkway.height * 0.7);
      ctx.lineTo(walkway.x + walkway.width * 0.24, walkway.y + 5);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(walkway.x + walkway.width - 3, walkway.y + 1);
      ctx.lineTo(fractureX + shardOffset, walkway.y + 3);
      ctx.lineTo(fractureX + 8 + shardOffset, walkway.y + walkway.height * 0.7);
      ctx.lineTo(walkway.x + walkway.width * 0.76, walkway.y + 5);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(255, 190, 125, 0.85)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(fractureX - 8, walkway.y + 5);
      ctx.lineTo(fractureX - 2, walkway.y + 11);
      ctx.lineTo(fractureX - 5, walkway.y + walkway.height + 7);
      ctx.moveTo(fractureX + 4, walkway.y + 4);
      ctx.lineTo(fractureX + 1, walkway.y + 10);
      ctx.lineTo(fractureX + 7, walkway.y + walkway.height + 9);
      ctx.stroke();

      ctx.fillStyle = "#ffca88";
      ctx.font = "700 7px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(
        walkway.hazardState === "reforming" ? "REFORMING" : "FRACTURE",
        walkway.x + walkway.width / 2,
        walkway.y - 7
      );
      continue;
    }

    ctx.fillStyle = "rgba(4, 17, 26, 0.92)";
    ctx.fillRect(walkway.x, walkway.y, walkway.width, walkway.height + 13);
    ctx.fillStyle = platformColor;
    ctx.fillRect(walkway.x, walkway.y, walkway.width, walkway.height);
    ctx.fillStyle = "rgba(193, 244, 249, 0.56)";
    ctx.fillRect(walkway.x + 3, walkway.y + 2, walkway.width - 6, 2);
    ctx.fillStyle = indicatorColor;
    ctx.fillRect(walkway.x, walkway.y, walkway.width, 2);
    if (walkway.isHazard) {
      const pulse = 0.55 + Math.sin(timestamp * 0.012) * 0.3;
      const crackProgress = isWarning
        ? 0.3 + walkway.hazardProgress * 0.7
        : 0.22;
      drawPlatformCracks(
        ctx,
        walkway,
        crackProgress,
        isWarning
          ? `rgba(255, 181, 100, ${pulse})`
          : "rgba(134, 211, 228, 0.62)"
      );
    }
    for (let frostIndex = 0; frostIndex < 3; frostIndex += 1) {
      const shardX = walkway.x + walkway.width * (0.18 + frostIndex * 0.27);
      ctx.fillStyle = "rgba(186, 239, 248, 0.72)";
      ctx.beginPath();
      ctx.moveTo(shardX - 4, walkway.y + 2);
      ctx.lineTo(shardX, walkway.y - 3 - (frostIndex % 2) * 2);
      ctx.lineTo(shardX + 4, walkway.y + 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "rgba(135, 214, 230, 0.55)";
    ctx.fillRect(walkway.x + 8, walkway.y + walkway.height - 4, walkway.width - 16, 1);
    for (const boltX of [walkway.x + 6, walkway.x + walkway.width - 8]) {
      ctx.fillStyle = "#a4cbd3";
      ctx.fillRect(boltX, walkway.y + 6, 2, 2);
    }

    ctx.fillStyle = isWarning ? "#ffd099" : "#a8eff8";
    ctx.font = "700 7px 'DM Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(
      isWarning
        ? `MOVE ${Math.ceil(walkway.hazardSecondsRemaining)}s`
        : walkway.isHazard
          ? "CRACKED // STABLE"
          : "SAFE",
      walkway.x + walkway.width / 2,
      walkway.y - 7
    );
  }

  const floorY = height - 28;
  ctx.fillStyle = "rgba(95, 220, 239, 0.65)";
  ctx.fillRect(0, floorY, worldWidth, 2);
  ctx.fillStyle = "rgba(145, 231, 244, 0.78)";
  ctx.font = "700 8px 'DM Mono', monospace";
  ctx.textAlign = "left";
  ctx.fillText("SAFE FLOOR", camera.x + 12, floorY - 7);
}

function drawPlatformCracks(ctx, walkway, progress, color) {
  const centerX = walkway.x + walkway.width / 2;
  const branchLength = walkway.width * (0.04 + progress * 0.15);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;
  ctx.shadowColor = color;
  ctx.shadowBlur = 5;
  ctx.beginPath();
  ctx.moveTo(centerX, walkway.y + 1);
  ctx.lineTo(centerX - 3, walkway.y + 5);
  ctx.lineTo(centerX + 2, walkway.y + 8);
  ctx.lineTo(centerX - 2, walkway.y + walkway.height - 1);
  ctx.moveTo(centerX - 2, walkway.y + 6);
  ctx.lineTo(centerX - branchLength, walkway.y + 4);
  ctx.lineTo(centerX - branchLength - 3, walkway.y + 2);
  ctx.moveTo(centerX + 1, walkway.y + 8);
  ctx.lineTo(centerX + branchLength, walkway.y + 6);
  ctx.lineTo(centerX + branchLength + 4, walkway.y + 3);
  ctx.stroke();
  ctx.shadowBlur = 0;
}

function getWorldInteractables(width, height, worldWidth) {
  const floorY = height - 28;
  const interactionY = floorY - 38;
  const objects = [];

  if (activePuzzle) {
    objects.push({
      id: "pyrometer-panel",
      type: "pyrometer-panel",
      label: "PYROMETER CONTROL PANEL",
      marker: "PYROMETER",
      x: width * 0.54,
      y: interactionY,
      color: "#65dff0",
    });
    activePuzzle.config.receivers.forEach((receiver, index) => {
      const baseX = width * (0.96 + index * 0.68);
      const definition = filamentColors[receiver.color];
      objects.push({
        id: receiver.id,
        type: "receiver",
        label: `${definition.label} FILAMENT RECEIVER`,
        marker: `RECEIVER ${index + 1}`,
        receiver,
        x: baseX,
        y: interactionY,
        color: definition.hex,
      });
      if (activeLevelConfig.features.kilns) {
        const zone = kilnZones.find((item) => item.receiverId === receiver.id);
        if (zone) {
          objects.push({
            id: `${receiver.id}-kiln-switch`,
            type: "kiln-switch",
            label: `${zone.label} COOLING SWITCH`,
            marker: zone.label,
            zone,
            x: baseX + width * 0.2,
            y: interactionY,
            color: zone.manualCooling ? "#78e7ae" : "#ffd15c",
          });
          objects.push({
            id: `${receiver.id}-core-monitor`,
            type: "core-monitor",
            label: `${zone.label} ENERGY CORE MONITOR`,
            marker: `CORE ${index + 1}`,
            zone,
            x: baseX + width * 0.4,
            y: interactionY,
            color: "#7dd9f5",
          });
        }
      }
    });
  }

  for (const item of activeLevelConfig.collectibles || []) {
    if (collectedItemIds.has(item.id)) continue;
    objects.push({
      id: item.id,
      type: "collectible",
      item,
      x: worldWidth * item.x,
      y: floorY - 30,
      color: collectibleTypeDetails[item.type].color,
      marker: collectibleTypeDetails[item.type].icon,
    });
  }

  for (const area of activeLevelConfig.secureStorages || []) {
    objects.push({
      id: area.id,
      type: "secure-storage",
      area,
      x: worldWidth * area.x,
      y: floorY - 38,
      color: unlockedStorageAreaIds.has(area.id) ? "#78e7ae" : "#ffd06d",
    });
  }

  if (activeLevelConfig.goal === "reach-door" || activeLevelConfig.goal === "open-vault") {
    objects.push({
      id: "cryogenic-storage-door",
      type: "storage-door",
      label: "CRYOGENIC STORAGE DOOR",
      marker: storageDoorOpen ? "DOOR OPEN" : "STORAGE DOOR",
      x: worldWidth - width * 0.16,
      y: floorY - 52,
      width: 64,
      height: floorY,
      color: storageDoorOpen ? "#78e7ae" : "#ffbd69",
    });
  }
  return objects;
}

function drawWorldInteractables(ctx, width, height, worldWidth, timestamp) {
  const floorY = height - 28;
  for (const object of getWorldInteractables(width, height, worldWidth)) {
    const isNearby = nearbyInteractable && nearbyInteractable.id === object.id;
    if (object.type === "collectible") {
      drawCollectible(ctx, object, isNearby, timestamp);
      continue;
    }
    if (object.type === "secure-storage") {
      drawSecureStorage(ctx, object, isNearby, timestamp);
      continue;
    }
    if (object.type === "storage-door") {
      drawInteractiveStorageDoor(ctx, object, floorY, isNearby, timestamp);
      continue;
    }

    const objectWidth = object.type === "core-monitor" ? 36 : 32;
    const objectHeight = object.type === "pyrometer-panel" ? 46 : 40;
    const left = object.x - objectWidth / 2;
    const top = floorY - objectHeight;
    ctx.save();
    ctx.shadowColor = object.color;
    ctx.shadowBlur = isNearby ? 16 : 6;
    ctx.fillStyle = "#0a1c27";
    drawRoundRect(ctx, left, top, objectWidth, objectHeight, 3);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = isNearby ? "#d9fbff" : object.color;
    ctx.lineWidth = isNearby ? 2 : 1;
    ctx.stroke();
    ctx.fillStyle = "rgba(90, 177, 201, 0.18)";
    ctx.fillRect(left + 4, top + 5, objectWidth - 8, 18);

    if (object.type === "receiver") {
      ctx.beginPath();
      ctx.arc(object.x, top + 14, 6, 0, Math.PI * 2);
      ctx.fillStyle = object.color;
      ctx.shadowColor = object.color;
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    } else if (object.type === "kiln-switch") {
      ctx.fillStyle = object.zone.manualCooling ? "#78e7ae" : "#ffd15c";
      ctx.fillRect(object.x - 4, top + 9, 8, 10);
      ctx.fillStyle = "#152b35";
      ctx.fillRect(object.x - 2, top + (object.zone.manualCooling ? 10 : 14), 4, 3);
    } else {
      ctx.fillStyle = object.color;
      ctx.fillRect(left + 8, top + 10, objectWidth - 16, 2);
      ctx.fillRect(left + 8, top + 15, objectWidth - 12, 1);
      ctx.fillRect(left + 8, top + 19, objectWidth - 18, 1);
    }

    if (object.type === "core-monitor") {
      const conditionWidth = (objectWidth - 10) * object.zone.coreCondition / 100;
      ctx.fillStyle = "rgba(163, 205, 217, 0.25)";
      ctx.fillRect(left + 5, top + 28, objectWidth - 10, 3);
      ctx.fillStyle = object.color;
      ctx.fillRect(left + 5, top + 28, conditionWidth, 3);
    }

    ctx.fillStyle = isNearby ? "#ffffff" : "#c2dfe5";
    ctx.font = "6px 'DM Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(object.marker, object.x, top - 5);
    ctx.restore();
  }
}

function drawCollectible(ctx, object, isNearby, timestamp) {
  drawEnergyVisionBeacon(ctx, object.x - 16, object.y - 16, 32, 32, timestamp);
  const details = collectibleTypeDetails[object.item.type];
  const bob = motionEnabled
    ? Math.sin(timestamp * 0.004 + object.item.id.length) * 3
    : 0;
  const y = object.y + bob;
  ctx.save();
  ctx.translate(object.x, y);
  ctx.shadowColor = details.color;
  ctx.shadowBlur = isNearby ? 20 : 11;
  ctx.fillStyle = "rgba(4, 20, 29, 0.94)";
  ctx.strokeStyle = details.color;
  ctx.lineWidth = isNearby ? 2 : 1.4;

  if (object.item.type === "energy-crystal") {
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(9, -3);
    ctx.lineTo(6, 10);
    ctx.lineTo(0, 14);
    ctx.lineTo(-6, 10);
    ctx.lineTo(-9, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e9fcff";
    ctx.fillRect(-1, -8, 2, 13);
  } else if (object.item.type === "access-card") {
    drawRoundRect(ctx, -13, -9, 26, 18, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = details.color;
    ctx.fillRect(-8, -4, 8, 2);
    ctx.fillRect(-8, 1, 15, 2);
  } else if (object.item.type === "repair-component") {
    ctx.fillRect(-10, -10, 20, 20);
    ctx.strokeRect(-10, -10, 20, 20);
    ctx.fillStyle = details.color;
    ctx.fillRect(-3, -7, 6, 14);
    ctx.fillRect(-7, -3, 14, 6);
  } else if (object.item.type === "frozen-data-chip") {
    ctx.fillRect(-10, -10, 20, 20);
    ctx.strokeRect(-10, -10, 20, 20);
    ctx.fillStyle = details.color;
    ctx.fillRect(-5, -5, 10, 10);
    ctx.fillStyle = "#071722";
    ctx.fillRect(-2, -2, 4, 4);
  } else {
    drawRoundRect(ctx, -8, -12, 16, 24, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = details.color;
    ctx.fillRect(-4, -15, 8, 3);
    ctx.fillRect(-4, 1, 8, 2);
    ctx.fillRect(-4, 7, 8, 2);
  }

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#dff9fc";
  ctx.font = "700 7px 'DM Mono', monospace";
  ctx.textAlign = "center";
  ctx.fillText(details.icon, 0, 25);
  ctx.restore();
}

function drawSecureStorage(ctx, object, isNearby, timestamp) {
  drawEnergyVisionBeacon(ctx, object.x - 24, object.y - 34, 48, 68, timestamp);
  const unlocked = unlockedStorageAreaIds.has(object.area.id);
  const hasCard = collectedItemIds.has(object.area.requiredCard);
  const accent = unlocked ? "#78e7ae" : hasCard ? "#72e4f2" : "#ffd06d";
  const pulse = motionEnabled ? 0.5 + Math.sin(timestamp * 0.004) * 0.15 : 0.5;
  const left = object.x - 24;
  const top = object.y - 28;
  ctx.save();
  ctx.globalAlpha = 0.88 + pulse * 0.12;
  ctx.shadowColor = accent;
  ctx.shadowBlur = isNearby ? 18 : 8;
  ctx.fillStyle = "#102a37";
  ctx.fillRect(left, top, 48, 28);
  ctx.strokeStyle = accent;
  ctx.lineWidth = isNearby ? 2 : 1.2;
  ctx.strokeRect(left, top, 48, 28);
  ctx.fillStyle = unlocked ? "#133b39" : "#1a3039";
  ctx.fillRect(left + 5, top + 5, 38, 18);
  ctx.strokeStyle = "rgba(212, 245, 249, 0.42)";
  ctx.strokeRect(left + 5, top + 5, 38, 18);
  ctx.fillStyle = accent;
  ctx.shadowBlur = 8;
  ctx.fillRect(left + 20, top + 11, 8, 5);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#d7edf2";
  ctx.font = "6px 'DM Mono', monospace";
  ctx.textAlign = "center";
  ctx.fillText(unlocked ? "OPEN" : hasCard ? "CARD OK" : "LOCKED", object.x, top - 4);
  ctx.fillStyle = isNearby ? "#ffffff" : "#c2dfe5";
  ctx.fillText(object.area.label, object.x, top - 13);
  ctx.restore();
}

function updateCollectibleEffects(delta) {
  for (const effect of collectibleEffects) effect.elapsed += delta;
  for (let index = collectibleEffects.length - 1; index >= 0; index -= 1) {
    if (collectibleEffects[index].elapsed >= 0.65) collectibleEffects.splice(index, 1);
  }
}

function drawCollectibleEffects(ctx) {
  for (const effect of collectibleEffects) {
    const progress = effect.elapsed / 0.65;
    const details = collectibleTypeDetails[effect.type];
    ctx.save();
    ctx.globalAlpha = 1 - progress;
    ctx.strokeStyle = details.color;
    ctx.shadowColor = details.color;
    ctx.shadowBlur = 10;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(effect.x, effect.y, 5 + progress * 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = details.color;
    for (let particle = 0; particle < 8; particle += 1) {
      const angle = particle * Math.PI / 4;
      const distance = progress * 24;
      ctx.fillRect(
        effect.x + Math.cos(angle) * distance - 1.5,
        effect.y + Math.sin(angle) * distance - 1.5,
        3,
        3
      );
    }
    ctx.restore();
  }
}

function drawInteractiveStorageDoor(ctx, object, floorY, isNearby, timestamp) {
  const width = object.width;
  drawEnergyVisionBeacon(ctx, object.x - width / 2, floorY - object.height, width, object.height, timestamp);
  const height = object.height;
  const left = object.x - width / 2;
  const top = floorY - height;
  ctx.save();
  ctx.shadowColor = object.color;
  ctx.shadowBlur = isNearby ? 20 : 8;
  ctx.fillStyle = "#172d38";
  ctx.fillRect(left - 5, top - 4, width + 10, height + 4);
  ctx.fillStyle = storageDoorOpen ? "#06121a" : "#304b57";
  ctx.fillRect(left, top, width, height);
  ctx.strokeStyle = isNearby ? "#edfbff" : object.color;
  ctx.lineWidth = isNearby ? 2 : 1;
  ctx.strokeRect(left, top, width, height);
  ctx.shadowBlur = 0;

  if (storageDoorOpen) {
    const pulse = 0.7 + Math.sin(timestamp * 0.006) * 0.15;
    ctx.fillStyle = `rgba(101, 223, 240, ${pulse})`;
    ctx.fillRect(left + 4, top + 4, 5, height - 8);
    ctx.fillRect(left + width - 9, top + 4, 5, height - 8);
    ctx.beginPath();
    ctx.arc(object.x, top + height * 0.5, 12, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(86, 185, 255, 0.46)";
    ctx.fill();
  } else {
    ctx.strokeStyle = "rgba(203, 233, 239, 0.42)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(object.x, top + 4);
    ctx.lineTo(object.x, floorY - 4);
    ctx.moveTo(left + 8, top + height * 0.34);
    ctx.lineTo(left + width - 8, top + height * 0.34);
    ctx.moveTo(left + 8, top + height * 0.68);
    ctx.lineTo(left + width - 8, top + height * 0.68);
    ctx.stroke();
    ctx.fillStyle = "#ffbd69";
    ctx.fillRect(left + width - 13, top + height * 0.52, 4, 4);
  }

  ctx.fillStyle = "#e1f4f7";
  ctx.font = "7px 'DM Mono', monospace";
  ctx.textAlign = "center";
  ctx.fillText(object.marker, object.x, top + 14);
  ctx.restore();
}

function drawPlayer(ctx) {
  const centerX = player.x + player.width / 2;
  const centerY = player.y + player.height / 2;

  if (isAbilityActive("movementBoost") && Math.abs(player.velocityX) > 20) {
    ctx.save();
    ctx.fillStyle = "rgba(111, 255, 233, 0.25)";
    const trailDir = -Math.sign(player.velocityX);
    for (let i = 1; i <= 3; i += 1) {
      ctx.globalAlpha = 0.28 - i * 0.07;
      ctx.fillRect(player.x + trailDir * i * 10, player.y + 4, player.width, player.height - 8);
    }
    ctx.restore();
  }

  if (isAbilityActive("frostProtection")) {
    ctx.save();
    ctx.strokeStyle = "rgba(116, 214, 255, 0.85)";
    ctx.fillStyle = "rgba(116, 214, 255, 0.14)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, Math.max(player.width, player.height) * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (isAbilityActive("coreStabilization")) {
    ctx.save();
    ctx.strokeStyle = "rgba(111, 255, 180, 0.8)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(centerX, centerY, Math.max(player.width, player.height) * 0.86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (emergencyCoolingFlash > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(160, 235, 255, ${emergencyCoolingFlash * 0.22})`;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 45 + (1 - emergencyCoolingFlash) * 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const walking = player.grounded && Math.abs(player.velocityX) > 1;
  const walkCycle = walking ? Math.sin(player.animationTime * 11) : 0;
  const idleBob = motionEnabled && player.grounded && !walking
    ? Math.sin(player.animationTime * 2.8) * 1.5
    : 0;
  const legSwing = walking ? walkCycle * 7 : 0;
  const armSwing = walking ? walkCycle * 4 : 0;
  const jumpTuck = player.grounded ? 0 : 4;

  ctx.save();
  ctx.translate(player.x + player.width / 2, player.y + player.height + idleBob);
  ctx.scale(player.facing, 1);

  const footGlow = ctx.createRadialGradient(0, -1, 1, 0, -1, 25);
  footGlow.addColorStop(0, "rgba(68, 226, 246, 0.28)");
  footGlow.addColorStop(1, "rgba(68, 226, 246, 0)");
  ctx.fillStyle = footGlow;
  ctx.fillRect(-28, -10, 56, 14);

  ctx.fillStyle = "#172f3c";
  drawRoundRect(ctx, -21, -47, 10, 25, 3);
  ctx.fill();
  ctx.fillStyle = "#58d8eb";
  ctx.fillRect(-19, -43, 6, 4);
  ctx.fillStyle = "#9baeb1";
  ctx.fillRect(-19, -34, 6, 2);

  ctx.lineCap = "round";
  ctx.lineWidth = 7;
  ctx.strokeStyle = "#365866";
  ctx.beginPath();
  ctx.moveTo(-7, -17);
  ctx.lineTo(-8 + legSwing, -5 - jumpTuck);
  ctx.moveTo(7, -17);
  ctx.lineTo(8 - legSwing, -5 - jumpTuck);
  ctx.stroke();

  ctx.strokeStyle = "#9db4ba";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-8 + legSwing, -5 - jumpTuck);
  ctx.lineTo(-13 + legSwing, -3 - jumpTuck);
  ctx.moveTo(8 - legSwing, -5 - jumpTuck);
  ctx.lineTo(13 - legSwing, -3 - jumpTuck);
  ctx.stroke();

  ctx.strokeStyle = "#d0e0e3";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-10, -34);
  ctx.lineTo(-15 - armSwing, -22);
  ctx.moveTo(10, -34);
  ctx.lineTo(15 + armSwing, -22);
  ctx.stroke();
  ctx.fillStyle = "#58d8eb";
  ctx.fillRect(-18 - armSwing, -24, 5, 5);
  ctx.fillRect(13 + armSwing, -24, 5, 5);

  ctx.shadowColor = "rgba(52, 213, 239, 0.72)";
  ctx.shadowBlur = 9;
  ctx.fillStyle = "#3b6978";
  drawRoundRect(ctx, -12, -40, 24, 24, 5);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(194, 242, 248, 0.95)";
  ctx.lineWidth = 1;
  drawRoundRect(ctx, -12, -40, 24, 24, 5);
  ctx.stroke();
  ctx.fillStyle = "#152a35";
  drawRoundRect(ctx, -7, -35, 14, 11, 2);
  ctx.fill();
  ctx.fillStyle = "#6ce5f1";
  ctx.fillRect(-4, -32, 8, 3);
  ctx.fillStyle = "#5fe7f3";
  ctx.fillRect(-11, -37, 3, 7);
  ctx.fillStyle = "#eab66c";
  ctx.fillRect(7, -38, 2, 2);

  ctx.shadowColor = "rgba(83, 219, 240, 0.68)";
  ctx.shadowBlur = 8;
  ctx.fillStyle = "#d0dfe2";
  drawRoundRect(ctx, -14, -61, 28, 22, 8);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#effcff";
  ctx.lineWidth = 1;
  drawRoundRect(ctx, -14, -61, 28, 22, 8);
  ctx.stroke();

  ctx.fillStyle = "#0b2635";
  drawRoundRect(ctx, -10, -55, 20, 9, 4);
  ctx.fill();
  ctx.fillStyle = "#65e5f4";
  ctx.shadowColor = "#42d7ef";
  ctx.shadowBlur = 7;
  ctx.fillRect(2, -52, 5, 2);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#e5ad68";
  ctx.fillRect(-12, -48, 2, 3);

  ctx.restore();
}

function resetPlayer() {
  const bounds = canvas.getBoundingClientRect();
  const firstWalkwayX = bounds.width * 0.22;
  player.x = Math.max(12, firstWalkwayX - player.width - 48);
  player.y = bounds.height - 28 - player.height;
  player.velocityX = 0;
  player.velocityY = 0;
  player.facing = 1;
  player.grounded = true;
  player.animationTime = 0;
  levelElapsedTime = 0;
  camera.x = 0;
  clearInteractionHud();
  frostHazardStatusText = "";
  frostHazardStatus.dataset.state = "safe";
}

function clearInteractionHud() {
  nearbyInteractable = null;
  interactionPromptText = "";
  interactionPrompt.textContent = "";
  interactionPrompt.dataset.visible = "false";
  interactionPrompt.setAttribute("aria-hidden", "true");
  clearTimeout(interactionFeedbackTimer);
  interactionFeedbackTimer = null;
  interactionFeedback.textContent = "";
  interactionFeedback.dataset.visible = "false";
  interactionFeedback.setAttribute("aria-hidden", "true");
}

function updateCamera(width, delta) {
  const worldWidth = getLevelWorldWidth(width);
  const maxCameraX = Math.max(0, worldWidth - width);
  const targetX = Math.min(
    maxCameraX,
    Math.max(0, player.x + player.width / 2 - width * 0.42)
  );
  const smoothing = 1 - Math.exp(-8 * delta);
  camera.x = Math.min(maxCameraX, Math.max(0, camera.x + (targetX - camera.x) * smoothing));
}

function approach(currentValue, targetValue, maximumChange) {
  if (currentValue < targetValue) {
    return Math.min(currentValue + maximumChange, targetValue);
  }
  return Math.max(currentValue - maximumChange, targetValue);
}

function updateHorizontalVelocity(body, direction, delta) {
  const speedMultiplier = isAbilityActive("movementBoost") ? 1.45 : 1;
  const accelMultiplier = isAbilityActive("movementBoost") ? 1.35 : 1;
  const targetVelocity = direction * physicsConfig.maximumHorizontalSpeed * speedMultiplier;
  const response = (direction === 0
    ? physicsConfig.horizontalFriction
    : physicsConfig.horizontalAcceleration) * accelMultiplier;

  body.velocityX = approach(body.velocityX, targetVelocity, response * delta);
  if (direction === 0 && Math.abs(body.velocityX) < 0.5) body.velocityX = 0;
  if (Math.abs(body.velocityX) > 2) body.facing = Math.sign(body.velocityX);
}

function overlapsHorizontally(body, solid) {
  return body.x + body.width > solid.x && body.x < solid.x + solid.width;
}

function overlapsVertically(body, solid) {
  return body.y + body.height > solid.y && body.y < solid.y + solid.height;
}

function resolveHorizontalCollisions(body, solids, previousX) {
  for (const solid of solids) {
    if (!overlapsVertically(body, solid) || !overlapsHorizontally(body, solid)) continue;

    if (body.velocityX > 0 && previousX + body.width <= solid.x) {
      body.x = solid.x - body.width;
    } else if (body.velocityX < 0 && previousX >= solid.x + solid.width) {
      body.x = solid.x + solid.width;
    } else if (body.velocityX > 0) {
      body.x = solid.x - body.width;
    } else if (body.velocityX < 0) {
      body.x = solid.x + solid.width;
    }
    body.velocityX = 0;
  }
}

function resolvePlatformCollisions(body, platforms, previousY) {
  body.grounded = false;

  for (const platform of platforms) {
    if (!overlapsHorizontally(body, platform)) continue;

    const previousBottom = previousY + body.height;
    const currentBottom = body.y + body.height;
    if (body.velocityY >= 0 && previousBottom <= platform.y && currentBottom >= platform.y) {
      body.y = platform.y - body.height;
      body.velocityY = 0;
      body.grounded = true;
    } else if (body.velocityY < 0 && previousY >= platform.y + platform.height && body.y <= platform.y + platform.height) {
      body.y = platform.y + platform.height;
      body.velocityY = 0;
    }
  }
}

function resolveWorldBounds(body, worldWidth, worldHeight) {
  if (body.x < 0) {
    body.x = 0;
    if (body.velocityX < 0) body.velocityX = 0;
  } else if (body.x + body.width > worldWidth) {
    body.x = worldWidth - body.width;
    if (body.velocityX > 0) body.velocityX = 0;
  }

  if (body.y < 0) {
    body.y = 0;
    if (body.velocityY < 0) body.velocityY = 0;
  }
}

function resolveGroundCollision(body, floorY) {
  if (body.y + body.height < floorY) return;

  body.y = floorY - body.height;
  body.velocityY = 0;
  body.grounded = true;
}

function updateFrostHazardFeedback(walkways, viewportWidth) {
  const unavailablePlatformUnderPlayer = walkways.find((walkway) => (
    walkway.isHazard
      && (walkway.hazardState === "unstable" || walkway.hazardState === "reforming")
      && overlapsHorizontally(player, walkway)
      && player.y + player.height >= walkway.y - 6
      && player.y <= walkway.y + walkway.height + 12
  ));
  const nearbyHazards = walkways
    .filter((walkway) => walkway.isHazard
      && walkway.x + walkway.width > player.x - 24
      && walkway.x < player.x + viewportWidth * 0.9)
    .sort((first, second) => Math.abs(first.x - player.x) - Math.abs(second.x - player.x));
  const nearestHazard = nearbyHazards[0];
  let state = "safe";
  let message = "CYAN SAFE PLATFORMS AND THE SOLID FLOOR ARE SAFE. AMBER CRACKS WARN BEFORE A FRACTURE.";

  if (unavailablePlatformUnderPlayer) {
    state = "danger";
    message = "FRACTURE DETECTED // PLATFORM IS UNSTABLE. MOVE TO A CYAN SAFE PLATFORM OR THE SAFE FLOOR.";
  } else if (nearestHazard && nearestHazard.hazardState === "warning") {
    state = "warning";
    message = `FRACTURE WARNING // PLATFORM COLLAPSES IN ${Math.ceil(nearestHazard.hazardSecondsRemaining)}s. MOVE TO A CYAN SAFE AREA.`;
  } else if (nearestHazard && nearestHazard.hazardState === "unstable") {
    state = "danger";
    message = "FRACTURE ACTIVE // PLATFORM IS GONE. USE A CYAN SAFE PLATFORM OR THE SAFE FLOOR.";
  } else if (nearestHazard && nearestHazard.hazardState === "reforming") {
    state = "warning";
    message = "PLATFORM REFORMING // KEEP CLEAR UNTIL ITS CYAN SAFE MARKER RETURNS.";
  } else if (nearestHazard) {
    message = "CRACKED PLATFORM AHEAD // STABLE NOW; AMBER WARNINGS GIVE TIME TO LEAVE.";
  }

  frostHazardStatus.dataset.state = state;
  if (state === "warning" && frostHazardStatus.dataset.previousState !== "warning") {
    gameAudio.playWarning();
  }
  frostHazardStatus.dataset.previousState = state;
  if (message !== frostHazardStatusText) {
    frostHazardStatusText = message;
    frostHazardStatus.textContent = message;
  }
}

function areAllZonesRegulated() {
  const minimumCoreCondition = activeLevelConfig.minimumCoreCondition || 0;
  return getActiveKilnZones().every((zone) => (
    zone.circuitActive
      && zone.phase === "regulated"
      && zone.current >= zone.required - 6
      && zone.current <= zone.required + 6
      && zone.coreCondition >= minimumCoreCondition
  ));
}

function getInteractionPromptText(object) {
  if (object.type === "collectible") {
    return `E  //  COLLECT ${object.item.label}`;
  }
  if (object.type === "secure-storage") {
    if (unlockedStorageAreaIds.has(object.area.id)) {
      return `E  //  INSPECT ${object.area.label} // OPEN`;
    }
    return collectedItemIds.has(object.area.requiredCard)
      ? `E  //  UNLOCK ${object.area.label} WITH ACCESS CARD`
      : `E  //  ${object.area.label} LOCKED // ACCESS CARD REQUIRED`;
  }
  if (object.type === "pyrometer-panel") return "E  //  OPEN PYROMETER CONTROL PANEL";
  if (object.type === "receiver") {
    if (activePuzzle.connections.has(object.receiver.id)) {
      return `E  //  ${object.receiver.label} ALREADY ACTIVE`;
    }
    const expectedReceiverId = getExpectedReceiverId(activePuzzle);
    if (expectedReceiverId && expectedReceiverId !== object.receiver.id) {
      const expectedReceiver = activePuzzle.config.receivers.find(
        (receiver) => receiver.id === expectedReceiverId
      );
      return `E  //  COLOR SEQUENCE // NEXT ${filamentColors[expectedReceiver.color].label} ${expectedReceiver.label}`;
    }
    if (activePuzzle.selectedReceiverId === object.receiver.id) {
      return `E  //  ${filamentColors[object.receiver.color].label} ${object.receiver.label} SELECTED // AIM AND LAUNCH`;
    }
    return `E  //  SELECT ${filamentColors[object.receiver.color].label} ${object.receiver.label}`;
  }
  if (object.type === "kiln-switch") {
    if (!object.zone.circuitActive) return `E  //  ${object.zone.label} SWITCH LOCKED`;
    return `E  //  ${object.zone.manualCooling ? "DISABLE" : "ENABLE"} ${object.zone.label} MANUAL COOLING`;
  }
  if (object.type === "core-monitor") {
    return `E  //  VIEW ${object.zone.label} CORE // ${Math.round(object.zone.coreCondition)}% CONDITION`;
  }
  if (storageDoorOpen) return "E  //  CLOSE CRYOGENIC STORAGE DOOR";
  if (activeLevelConfig.goal === "reach-door") return "E  //  OPEN ENTRY DOOR";
  return areAllZonesRegulated()
    ? "E  //  OPEN CRYOGENIC STORAGE DOOR"
    : "E  //  STORAGE DOOR SEALED // STABILIZE EVERY KILN AND CORE";
}

function updateNearbyInteractable(width, height, worldWidth) {
  const playerCenter = {
    x: player.x + player.width / 2,
    y: player.y + player.height / 2,
  };
  let nearest = null;
  let nearestDistance = Infinity;

  for (const object of getWorldInteractables(width, height, worldWidth)) {
    const horizontalDistance = Math.abs(playerCenter.x - object.x);
    const verticalDistance = Math.abs(playerCenter.y - object.y);
    if (horizontalDistance > 88 || verticalDistance > 84) continue;
    const distance = horizontalDistance * horizontalDistance
      + verticalDistance * verticalDistance * 1.4;
    if (distance < nearestDistance) {
      nearest = object;
      nearestDistance = distance;
    }
  }

  nearbyInteractable = nearest;
  const prompt = nearest ? getInteractionPromptText(nearest) : "";
  if (prompt !== interactionPromptText) {
    interactionPromptText = prompt;
    interactionPrompt.textContent = prompt;
    interactionPrompt.dataset.visible = String(Boolean(prompt));
    interactionPrompt.setAttribute("aria-hidden", String(!prompt));
  }
}

function showInteractionFeedback(message, state = "info") {
  clearTimeout(interactionFeedbackTimer);
  interactionFeedback.textContent = message;
  interactionFeedback.dataset.state = state;
  interactionFeedback.dataset.visible = "true";
  interactionFeedback.setAttribute("aria-hidden", "false");
  interactionFeedbackTimer = setTimeout(() => {
    interactionFeedback.dataset.visible = "false";
    interactionFeedback.setAttribute("aria-hidden", "true");
    interactionFeedbackTimer = null;
  }, 3600);
}

function highlightInteractionTarget(target) {
  if (!target) return;
  const existingTimer = interactionHighlightTimers.get(target);
  if (existingTimer) clearTimeout(existingTimer);
  target.dataset.interactionActive = "true";
  const timer = setTimeout(() => {
    delete target.dataset.interactionActive;
    interactionHighlightTimers.delete(target);
  }, 1100);
  interactionHighlightTimers.set(target, timer);
}

function focusInteractionPanel(target) {
  if (!target) return;
  target.scrollIntoView({
    behavior: motionEnabled ? "smooth" : "auto",
    block: "center",
  });
  highlightInteractionTarget(target);
  canvas.focus({ preventScroll: true });
}

function interactWithReceiver(object) {
  const receiver = object.receiver;
  if (activePuzzle.connections.has(receiver.id)) {
    showInteractionFeedback(`${receiver.label} IS ALREADY ACTIVE.`, "success");
    return;
  }
  if (energyProjectileSystem.hasActiveProjectiles) {
    showInteractionFeedback("PROJECTILE IN FLIGHT // WAIT FOR THE RECEIVER INTERLOCK.", "warning");
    return;
  }
  if (!activePuzzle.selectedColor) selectFilament(receiver.color);
  routeFilament(receiver.id);
  if (activePuzzle.selectedReceiverId === receiver.id) {
    focusInteractionPanel(filamentPuzzlePanel);
    showInteractionFeedback(`${receiver.label} SELECTED // GUIDE THE MATCHING FILAMENT THROUGH A REBOUND.`, "success");
  }
}

function toggleKilnCoolingSwitch(zone) {
  if (!zone.circuitActive) {
    showInteractionFeedback(`${zone.label} SWITCH LOCKED // ACTIVATE ITS MATCHING RECEIVER FIRST.`, "warning");
    return;
  }

  zone.manualCooling = !zone.manualCooling;
  zone.phase = zone.manualCooling
    ? zone.current > zone.required
      ? "cooling"
      : zone.current < zone.required
        ? "heating"
        : "regulated"
    : zone.current > zone.safeMax
      ? "cooling"
      : zone.current < zone.required
        ? "heating"
        : "regulated";
  refreshKilnZoneReadouts();
  focusInteractionPanel(zone.elements && zone.elements.card);
  showInteractionFeedback(
    `${zone.label} MANUAL COOLING ${zone.manualCooling ? "ENABLED // SETPOINT PROTECTED" : "DISABLED // AUTO REGULATION RESTORED"}.`,
    zone.manualCooling ? "success" : "info"
  );
  savePlayerProgress();
}

function inspectEnergyCore(zone) {
  const safeRange = getCoreSafeRange(zone);
  const inRange = zone.current >= safeRange.min && zone.current <= safeRange.max;
  const state = !zone.circuitActive
    ? "CRYO-STABLE"
    : zone.current > safeRange.max
      ? "OVERHEATING"
      : inRange
        ? "STABLE"
        : zone.current < safeRange.min
          ? "BELOW SAFE RANGE"
          : "UNSTABLE";
  const message = `${zone.label} CORE // ${state} // ${Math.round(zone.coreCondition)}% CONDITION // ${zone.current.toFixed(1)}°C.`;
  if (zone.elements) focusInteractionPanel(zone.elements.card);
  showInteractionFeedback(message, inRange ? "success" : "warning");
}

function registerCollectible(item, x, y, playSound = true) {
  if (collectedItemIds.has(item.id)) return false;
  collectedItemIds.add(item.id);
  if (motionEnabled) {
    collectibleEffects.push({ type: item.type, x, y, elapsed: 0 });
  }
  if (playSound) gameAudio.playCollect();
  updateInventoryHud();
  return true;
}

function collectItem(object) {
  if (!registerCollectible(object.item, object.x, object.y)) return;
  const details = collectibleTypeDetails[object.item.type];
  const count = [...collectedItemIds].filter((id) => (
    getCollectibleDefinition(id).type === object.item.type
  )).length;
  showInteractionFeedback(
    `${object.item.label} RECOVERED // ${details.label} ${count} ACQUIRED.`,
    "success"
  );
}

function interactWithSecureStorage(object) {
  const area = object.area;
  if (unlockedStorageAreaIds.has(area.id)) {
    showInteractionFeedback(`${area.label} OPEN // SUPPLIES ALREADY RECOVERED.`, "success");
    return;
  }

  if (!collectedItemIds.has(area.requiredCard)) {
    const requiredCard = getCollectibleDefinition(area.requiredCard);
    showInteractionFeedback(
      `${area.label} LOCKED // ${requiredCard ? requiredCard.label : "MATCHING ACCESS CARD"} REQUIRED.`,
      "warning"
    );
    gameAudio.playWarning();
    return;
  }

  unlockedStorageAreaIds.add(area.id);
  let recoveredCount = 0;
  for (const [index, item] of area.contents.entries()) {
    if (registerCollectible(item, object.x + index * 6, object.y - 10, false)) {
      recoveredCount += 1;
    }
  }
  gameAudio.playCollect();
  updateInventoryHud();
  showInteractionFeedback(
    `${area.label} UNLOCKED // ${recoveredCount} ITEM${recoveredCount === 1 ? "" : "S"} RECOVERED.`,
    "success"
  );
}

function interactWithStorageDoor() {
  if (activeLevelConfig.goal === "open-vault"
    && !storageDoorOpen
    && !areAllZonesRegulated()) {
    showInteractionFeedback("STORAGE DOOR SEALED // ACTIVATE ALL RECEIVERS AND STABILIZE EVERY KILN.", "warning");
    return;
  }
  storageDoorOpen = !storageDoorOpen;
  showInteractionFeedback(
    storageDoorOpen
      ? activeLevelConfig.goal === "reach-door"
        ? "ENTRY DOOR OPEN // CHAMBER EXIT REACHED."
        : "CRYOGENIC STORAGE DOOR OPEN // VAULT ACCESS GRANTED."
      : "CRYOGENIC STORAGE DOOR SEALED.",
    storageDoorOpen ? "success" : "info"
  );
  if (storageDoorOpen) completeActiveLevel();
}

function interactWithNearbyObject() {
  if (!nearbyInteractable) return;
  const object = nearbyInteractable;
  if (object.type === "pyrometer-panel") {
    focusInteractionPanel(filamentPuzzlePanel);
    showInteractionFeedback("PYROMETER CONTROL PANEL OPEN // SELECT A FILAMENT AND TARGET; A REBOUND IS REQUIRED.", "success");
  } else if (object.type === "collectible") {
    collectItem(object);
  } else if (object.type === "secure-storage") {
    interactWithSecureStorage(object);
  } else if (object.type === "receiver") {
    interactWithReceiver(object);
  } else if (object.type === "kiln-switch") {
    toggleKilnCoolingSwitch(object.zone);
  } else if (object.type === "core-monitor") {
    inspectEnergyCore(object.zone);
  } else if (object.type === "storage-door") {
    interactWithStorageDoor();
  }
}

function updatePlayer(delta, width, height) {
  if (delta <= 0) return;

  const boundedDelta = Math.min(delta, 0.04);
  levelElapsedTime += boundedDelta;
  const movingLeft = pressedKeys.has("ArrowLeft") || pressedKeys.has("KeyA");
  const movingRight = pressedKeys.has("ArrowRight") || pressedKeys.has("KeyD");
  const moveDirection = Number(movingRight) - Number(movingLeft);
  const worldWidth = getLevelWorldWidth(width);
  const platforms = getWalkways(width, height, worldWidth);
  const solidPlatforms = platforms.filter(
    (platform) => platform.hazardState !== "unstable" && platform.hazardState !== "reforming"
  );
  const closedDoorSolids = storageDoorOpen
    ? []
    : getWorldInteractables(width, height, worldWidth)
      .filter((object) => object.type === "storage-door")
      .map((door) => ({
        x: door.x - door.width / 2,
        y: height - 28 - door.height,
        width: door.width,
        height: door.height,
      }));
  const horizontalSolids = solidPlatforms.concat(closedDoorSolids);

  updateHorizontalVelocity(player, moveDirection, boundedDelta);
  const previousX = player.x;
  player.x += player.velocityX * boundedDelta;
  resolveHorizontalCollisions(player, horizontalSolids, previousX);
  resolveWorldBounds(player, worldWidth, height);

  const previousY = player.y;
  player.velocityY += physicsConfig.gravity * boundedDelta;
  player.y += player.velocityY * boundedDelta;
  resolvePlatformCollisions(player, solidPlatforms, previousY);
  resolveGroundCollision(player, height - 28);
  resolveWorldBounds(player, worldWidth, height);

  gameAudio.updateFootsteps(
    moveDirection !== 0 && Math.abs(player.velocityX) > 45 && player.grounded,
    boundedDelta
  );
  player.animationTime += boundedDelta;
  updateCamera(width, boundedDelta);
  updateFrostHazardFeedback(platforms, width);
  updateNearbyInteractable(width, height, worldWidth);
}

function updatePauseControls() {
  pauseOverlay.hidden = !gamePaused || gameDialog.open;
  gameApp.classList.toggle("is-paused", gamePaused);
  for (const element of levelView.children) {
    if (element !== pauseOverlay) element.inert = gamePaused;
  }
  pauseButton.setAttribute("aria-pressed", String(gamePaused));
  pauseButton.setAttribute("aria-label", gamePaused ? "Resume game" : "Pause game");
  pauseButton.querySelector("[data-pause-icon]").textContent = gamePaused ? "▶" : "Ⅱ";
  pauseButton.querySelector("[data-pause-label]").textContent = gamePaused ? "RESUME" : "PAUSE";
}

function toggleGamePause() {
  if (!levelActive || gameDialog.open) return;
  gamePaused = !gamePaused;
  gameAudio.setPaused(gamePaused);
  pressedKeys.clear();
  if (gamePaused) clearInteractionHud();
  updatePauseControls();
  if (gamePaused) savePlayerProgress();
  if (gamePaused) {
    pauseResumeButton.focus({ preventScroll: true });
  } else {
    lastFrameTime = 0;
    pauseButton.focus({ preventScroll: true });
  }
}

function handlePlayerKeyDown(event) {
  if (!levelActive || gameDialog.open) return;
  if (event.code === "Escape") {
    if (document.fullscreenElement) return;
    event.preventDefault();
    if (!event.repeat) toggleGamePause();
    return;
  }
  if (event.code === "KeyP") {
    event.preventDefault();
    if (!event.repeat) toggleGamePause();
    return;
  }
  if (gamePaused) return;
  if (event.target instanceof Element
    && event.target.closest("button, a, input, select, textarea, [contenteditable='true']")) return;
  for (const [abilityId, config] of Object.entries(ABILITY_CONFIG)) {
    if (event.code === config.key || event.code === config.numpad) {
      event.preventDefault();
      if (!event.repeat) activateAbility(abilityId);
      return;
    }
  }
  if (event.code === interactionKey) {
    event.preventDefault();
    if (!event.repeat) {
      interactWithNearbyObject();
      savePlayerProgress();
    }
    return;
  }
  if (movementKeys.has(event.code) || jumpKeys.has(event.code)) event.preventDefault();

  if (jumpKeys.has(event.code) && !pressedKeys.has(event.code) && player.grounded) {
    gameAudio.playJump();
    player.velocityY = -physicsConfig.jumpSpeed;
    player.grounded = false;
  }
  pressedKeys.add(event.code);
}

function handlePlayerKeyUp(event) {
  pressedKeys.delete(event.code);
}

function animate(timestamp) {
  if (!motionEnabled && !levelActive) return;
  const bounds = canvas.getBoundingClientRect();
  const delta = lastFrameTime ? Math.min((timestamp - lastFrameTime) / 1000, 0.04) : 0;
  lastFrameTime = timestamp;

  if (levelActive && !gamePaused) {
    updateAbilities(delta);
    updatePlayer(delta, bounds.width, bounds.height);
    updateSecuritySystem(delta, bounds.width, bounds.height, getLevelWorldWidth(bounds.width));
    updateCollectibleEffects(delta);
  }
  if (levelActive && !gamePaused) updatePuzzleTimer(delta);
  if (levelActive && !gamePaused) {
    updateEnergyProjectiles(delta);
    updateKilnZones(delta);
    drawReboundPuzzle();
    if (activeLevelConfig.goal === "regulate-kilns" && areAllZonesRegulated()) {
      completeActiveLevel();
    }
  }
  if (levelActive && !gamePaused) {
    progressAutosaveElapsed += delta;
    if (progressAutosaveElapsed >= 2) {
      progressAutosaveElapsed = 0;
      savePlayerProgress();
    }
  }
  const sceneTimestamp = gamePaused || !motionEnabled ? 0 : timestamp;
  drawVaultScene(context, bounds.width, bounds.height, sceneTimestamp);
  requestAnimationFrame(animate);
}

function loadSettings() {
  const defaults = {
    reduceMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    highContrast: false,
    soundVolume: 0.35,
    musicVolume: 0.35,
    audioMuted: false,
  };

  try {
    const savedSettings = JSON.parse(localStorage.getItem("cryogenic-settings") || "{}") || {};
    const legacyVolume = Number.isFinite(savedSettings.audioVolume)
      ? Math.max(0, Math.min(1, savedSettings.audioVolume))
      : null;
    return {
      reduceMotion: typeof savedSettings.reduceMotion === "boolean"
        ? savedSettings.reduceMotion
        : defaults.reduceMotion,
      highContrast: typeof savedSettings.highContrast === "boolean"
        ? savedSettings.highContrast
        : defaults.highContrast,
      soundVolume: Number.isFinite(savedSettings.soundVolume)
        ? Math.max(0, Math.min(1, savedSettings.soundVolume))
        : legacyVolume === null ? defaults.soundVolume : legacyVolume,
      musicVolume: Number.isFinite(savedSettings.musicVolume)
        ? Math.max(0, Math.min(1, savedSettings.musicVolume))
        : legacyVolume === null ? defaults.musicVolume : legacyVolume,
      audioMuted: typeof savedSettings.audioMuted === "boolean"
        ? savedSettings.audioMuted
        : defaults.audioMuted,
    };
  } catch (error) {
    console.warn("Saved settings could not be loaded; defaults were applied.", error);
    setSaveStatus("Saved settings were invalid and defaults were applied.");
    return defaults;
  }
}

function saveSettings() {
  try {
    localStorage.setItem("cryogenic-settings", JSON.stringify(settings));
  } catch (error) {
    console.warn("Settings could not be saved to browser storage.", error);
    setSaveStatus("Settings could not be saved. Check browser storage availability.");
  }
}

function applySettings() {
  gameApp.classList.toggle("menu-screen-reduce-motion", settings.reduceMotion);
  gameApp.classList.toggle("menu-screen-high-contrast", settings.highContrast);
  gameAudio.setSoundVolume(settings.soundVolume);
  gameAudio.setMusicVolume(settings.musicVolume);
  gameAudio.setMuted(settings.audioMuted);
  updateAudioControls();

  const shouldAnimate = !settings.reduceMotion;
  if (shouldAnimate && !motionEnabled) {
    motionEnabled = true;
    requestAnimationFrame(animate);
  } else if (!shouldAnimate && motionEnabled) {
    motionEnabled = false;
    const bounds = canvas.getBoundingClientRect();
    drawVaultScene(context, bounds.width, bounds.height);
  }
}

function updateAudioControls() {
  const muted = settings.audioMuted;
  const available = gameAudio.isAvailable;
  const soundToggleButton = document.querySelector("#sound-toggle-button");
  if (soundToggleButton) {
    soundToggleButton.disabled = !available;
    soundToggleButton.setAttribute("aria-pressed", String(muted));
    soundToggleButton.setAttribute("aria-label", muted ? "Unmute audio" : "Mute audio");
    soundToggleButton.querySelector("[data-sound-icon]").textContent = muted ? "×" : "♫";
    soundToggleButton.querySelector("[data-sound-label]").textContent = available
      ? muted ? "SOUND OFF" : "SOUND ON"
      : "AUDIO OFF";
  }

  const settingsMuteButton = document.querySelector("#settings-mute-button");
  if (settingsMuteButton) {
    settingsMuteButton.disabled = !available;
    settingsMuteButton.setAttribute("aria-pressed", String(muted));
    settingsMuteButton.textContent = available
      ? muted ? "UNMUTE AUDIO" : "MUTE AUDIO"
      : "AUDIO UNAVAILABLE";
  }

  for (const [setting, inputId, outputId] of [
    ["soundVolume", "sound-volume", "sound-volume-value"],
    ["musicVolume", "music-volume", "music-volume-value"],
  ]) {
    const volumeInput = document.querySelector(`#${inputId}`);
    const volumeOutput = document.querySelector(`#${outputId}`);
    if (volumeInput) {
      volumeInput.disabled = !available;
      volumeInput.value = String(settings[setting]);
    }
    if (volumeOutput) {
      volumeOutput.textContent = `${Math.round(settings[setting] * 100)}%`;
    }
  }
}

function updateFullscreenControls(statusMessage) {
  const isFullscreen = Boolean(document.fullscreenElement);
  for (const button of document.querySelectorAll('[data-action="toggle-fullscreen"]')) {
    button.setAttribute("aria-pressed", String(isFullscreen));
    const label = button.querySelector("[data-fullscreen-label]");
    if (label) label.textContent = isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen";
  }
  for (const status of document.querySelectorAll("[data-fullscreen-status]")) {
    status.textContent = statusMessage || (isFullscreen ? "Fullscreen is active." : "Fullscreen is off.");
  }
}

async function toggleFullscreen() {
  updateFullscreenControls("Changing fullscreen mode...");
  try {
    if (document.fullscreenElement) {
      if (typeof document.exitFullscreen !== "function") {
        throw new Error("Fullscreen cannot be exited in this browser.");
      }
      await document.exitFullscreen();
    } else {
      const fullscreenTarget = document.documentElement;
      if (typeof fullscreenTarget.requestFullscreen !== "function") {
        throw new Error("Fullscreen is not supported in this browser.");
      }
      await fullscreenTarget.requestFullscreen();
    }
    updateFullscreenControls();
  } catch (error) {
    console.warn("Fullscreen could not be changed.", error);
    const reason = error instanceof Error ? error.message : String(error);
    updateFullscreenControls(`Fullscreen unavailable: ${reason}`);
  }
}

function toggleAudioMute() {
  settings.audioMuted = !settings.audioMuted;
  gameAudio.setMuted(settings.audioMuted);
  saveSettings();
  updateAudioControls();
}

function openDialog(title, kicker, content) {
  dialogTitle.textContent = title;
  dialogKicker.innerHTML = `<span></span> ${kicker}`;
  dialogContent.innerHTML = content;
  if (!gameDialog.open) gameDialog.showModal();
  updatePauseControls();
}

function setSaveStatus(message) {
  if (saveStatus) saveStatus.textContent = message;
  if (message && levelActive && levelStatus) levelStatus.textContent = message;
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function normalizeScoreProfile(saved, strict = false) {
  if (!isPlainObject(saved) || !isPlainObject(saved.levels) || !Array.isArray(saved.badges)) {
    return null;
  }

  const levels = {};
  for (const [levelId, record] of Object.entries(saved.levels)) {
    const config = levelConfigurations.find((item) => String(item.id) === levelId);
    const validScore = record && Number.isSafeInteger(record.bestScore)
      && record.bestScore >= 0
      && config
      && record.bestScore <= getPossibleLevelScore(config);
    const validStars = record && Number.isInteger(record.bestStars)
      && record.bestStars >= 0
      && record.bestStars <= 3;
    if (!validScore || !validStars) {
      if (strict) return null;
      continue;
    }
    levels[levelId] = {
      bestScore: record.bestScore,
      bestStars: record.bestStars,
    };
  }

  const knownBadges = new Set(achievementDefinitions.map((badge) => badge.id));
  const badges = [...new Set(saved.badges.filter((badgeId) => knownBadges.has(badgeId)))];
  if (strict && badges.length !== saved.badges.length) return null;
  const totalScore = Object.values(levels)
    .reduce((total, record) => total + record.bestScore, 0);
  if (strict && (!Number.isSafeInteger(saved.totalScore) || saved.totalScore !== totalScore)) {
    return null;
  }
  return { totalScore, levels, badges };
}

function getCollectibleDefinitions() {
  return levelConfigurations.flatMap((config) => [
    ...(config.collectibles || []),
    ...(config.secureStorages || []).flatMap((area) => area.contents || []),
  ]);
}

function getCollectibleDefinition(id) {
  return getCollectibleDefinitions().find((item) => item.id === id) || null;
}

function getSecureStorageDefinitions() {
  return levelConfigurations.flatMap((config) => config.secureStorages || []);
}

function getInventoryCounts() {
  const counts = Object.fromEntries(
    Object.keys(collectibleTypeDetails).map((type) => [type, 0])
  );
  for (const id of collectedItemIds) {
    const item = getCollectibleDefinition(id);
    if (item) counts[item.type] += 1;
  }
  return counts;
}

function updateInventoryHud() {
  const total = collectedItemIds.size;
  const totalAvailable = getCollectibleDefinitions().length;
  inventoryCounter.textContent = `ITEMS ${total}/${totalAvailable}`;
  inventoryButton.setAttribute(
    "aria-label",
    `Open inventory, ${total} of ${totalAvailable} items collected`
  );
}

function renderInventoryPanel() {
  const catalog = getCollectibleDefinitions();
  const counts = getInventoryCounts();
  const ownedItems = catalog.filter((item) => collectedItemIds.has(item.id));
  const categoryCards = Object.entries(collectibleTypeDetails).map(([type, details]) => {
    const available = catalog.filter((item) => item.type === type).length;
    return `<article class="inventory-count-card">
      <span>${details.label}</span>
      <strong>${counts[type]}/${available}</strong>
    </article>`;
  }).join("");
  const itemRows = ownedItems.length
    ? ownedItems.map((item) => {
      const details = collectibleTypeDetails[item.type];
      return `<li class="inventory-item">
        <span class="inventory-item-icon" style="color:${details.color}">${details.icon}</span>
        <span class="inventory-item-name">${item.label}<small class="inventory-item-type">${details.label}</small></span>
        <span class="inventory-item-state">ACQUIRED</span>
      </li>`;
    }).join("")
    : `<li class="inventory-empty">No items recovered yet. Approach a glowing item and press E to collect it.</li>`;
  const storageRows = getSecureStorageDefinitions().map((area) => {
    const unlocked = unlockedStorageAreaIds.has(area.id);
    const hasCard = collectedItemIds.has(area.requiredCard);
    const requiredCard = getCollectibleDefinition(area.requiredCard);
    const status = unlocked ? "UNLOCKED" : hasCard ? "CARD READY" : "CARD REQUIRED";
    return `<li class="inventory-item">
      <span class="inventory-item-icon">${unlocked ? "OPEN" : "LOCK"}</span>
      <span class="inventory-item-name">${area.label}<small class="inventory-item-type">${requiredCard ? requiredCard.label : "ACCESS CARD"}</small></span>
      <span class="inventory-item-state">${status}</span>
    </li>`;
  }).join("");

  return `<section class="inventory-panel">
    <div class="inventory-summary"><strong>${collectedItemIds.size}/${catalog.length}</strong> UNIQUE ITEMS RECOVERED</div>
    <div class="inventory-count-grid">${categoryCards}</div>
    <h3 class="inventory-section-title">RECOVERED ITEMS</h3>
    <ul class="inventory-item-list">${itemRows}</ul>
    <h3 class="inventory-section-title">SECURED STORAGE AREAS</h3>
    <ul class="inventory-item-list">${storageRows}</ul>
    <p class="dialog-note">Access cards are reusable. Opened cache areas and recovered contents are saved locally.</p>
  </section>`;
}

function openInventory() {
  if (!levelActive) return;
  inventoryPausedGame = !gamePaused;
  if (inventoryPausedGame) {
    gamePaused = true;
    gameAudio.setPaused(true);
    pressedKeys.clear();
    clearInteractionHud();
    lastFrameTime = 0;
    updatePauseControls();
  }
  openDialog("Inventory", "RECOVERED MATERIALS", renderInventoryPanel());
}

function validatePlayerProgress(saved) {
  if (!isPlainObject(saved) || !Number.isInteger(saved.levelId)) return null;
  const config = levelConfigurations.find((item) => item.id === saved.levelId);
  const validNumber = (value, min, max) => (
    Number.isFinite(value) && value >= min && value <= max
  );
  const validPlayer = isPlainObject(saved.player)
    && validNumber(saved.player.x, 0, 10000000)
    && validNumber(saved.player.y, -10000, 10000)
    && validNumber(saved.player.velocityX, -2000, 2000)
    && validNumber(saved.player.velocityY, -2000, 2000)
    && (saved.player.facing === -1 || saved.player.facing === 1)
    && typeof saved.player.grounded === "boolean"
    && validNumber(saved.player.animationTime, 0, 10000000);
  if (!config || !validPlayer
    || !validNumber(saved.cameraX, 0, 10000000)
    || !validNumber(saved.elapsedTime, 0, 100000000)
    || !validNumber(saved.reboundAngle, -90, 90)
    || typeof saved.storageDoorOpen !== "boolean"
    || !isPlainObject(saved.scoreRun)
    || saved.scoreRun.levelId !== config.id) return null;

  let puzzle = null;
  if (config.puzzle) {
    const value = saved.puzzle;
    if (!isPlainObject(value) || !Array.isArray(value.connections)
      || typeof value.timerStarted !== "boolean"
      || !validNumber(value.timeRemaining, 0, config.timeLimit || 0)
      || (value.timerStarted && (!config.timeLimit || value.timeRemaining <= 0))
      || (value.selectedColor !== null && !config.puzzle.filaments.includes(value.selectedColor))) {
      return null;
    }
    const receiverById = new Map(config.puzzle.receivers.map((receiver) => [receiver.id, receiver]));
    const connections = [];
    for (const connection of value.connections) {
      const receiver = isPlainObject(connection) && receiverById.get(connection.receiverId);
      if (!receiver || connection.color !== receiver.color
        || connections.some((item) => item.receiverId === connection.receiverId)) return null;
      connections.push({ receiverId: connection.receiverId, color: connection.color });
    }
    if (value.selectedReceiverId !== null
      && (!receiverById.has(value.selectedReceiverId)
        || connections.some((item) => item.receiverId === value.selectedReceiverId)
        || value.selectedColor === null)) return null;
    puzzle = {
      connections,
      selectedColor: value.selectedColor,
      selectedReceiverId: value.selectedReceiverId,
      timerStarted: value.timerStarted,
      timeRemaining: value.timeRemaining,
    };
  } else if (saved.puzzle !== null) {
    return null;
  }

  const expectedZones = kilnZoneConfig.filter((zone) => (
    config.kilnReceiverIds.includes(zone.receiverId)
  ));
  if (!Array.isArray(saved.kilnZones) || saved.kilnZones.length !== expectedZones.length) {
    return null;
  }
  const kilnZoneIds = new Set();
  const kilnSnapshots = [];
  for (const value of saved.kilnZones) {
    if (!isPlainObject(value)) return null;
    const zone = expectedZones.find((item) => item.id === value.id);
    if (!zone || kilnZoneIds.has(value.id)
      || !validNumber(value.current, -250, 1000)
      || typeof value.circuitActive !== "boolean"
      || typeof value.manualCooling !== "boolean"
      || !["locked", "heating", "cooling", "regulated"].includes(value.phase)
      || !validNumber(value.coreCondition, 0, 100)
      || (!value.circuitActive && (value.phase !== "locked" || value.manualCooling))
      || (value.circuitActive && value.phase === "locked")) return null;
    kilnZoneIds.add(value.id);
    kilnSnapshots.push({
      id: value.id,
      current: value.current,
      circuitActive: value.circuitActive,
      manualCooling: value.manualCooling,
      phase: value.phase,
      coreCondition: value.coreCondition,
    });
  }

  const scoreRun = saved.scoreRun;
  const scoreCategories = [
    "connections",
    "regulations",
    "cores",
    "puzzleCompletion",
    "completion",
    "efficiency",
  ];
  if (!isPlainObject(scoreRun.breakdown)) return null;
  const breakdown = {};
  let levelScore = 0;
  for (const category of scoreCategories) {
    const points = scoreRun.breakdown[category];
    if (!Number.isSafeInteger(points) || points < 0) return null;
    breakdown[category] = points;
    levelScore += points;
  }
  if (!Number.isSafeInteger(scoreRun.levelScore) || scoreRun.levelScore !== levelScore
    || levelScore > getPossibleLevelScore(config)
    || !Array.isArray(scoreRun.awarded)
    || !Array.isArray(scoreRun.earnedBadges)) return null;

  const validAwardIds = new Set([
    ...(config.puzzle
      ? config.puzzle.receivers.map((receiver) => `connection:${receiver.id}`)
      : []),
    ...expectedZones.flatMap((zone) => [`regulation:${zone.id}`, `core:${zone.id}`]),
    ...(config.puzzle ? ["puzzle-completion"] : []),
    "level-completion",
    "efficiency-bonus",
  ]);
  if (scoreRun.awarded.some((id) => !validAwardIds.has(id))
    || new Set(scoreRun.awarded).size !== scoreRun.awarded.length) return null;
  const knownBadges = new Set(achievementDefinitions.map((badge) => badge.id));
  if (scoreRun.earnedBadges.some((id) => !knownBadges.has(id))
    || new Set(scoreRun.earnedBadges).size !== scoreRun.earnedBadges.length) return null;

  return {
    levelId: config.id,
    player: {
      x: saved.player.x,
      y: saved.player.y,
      velocityX: saved.player.velocityX,
      velocityY: saved.player.velocityY,
      facing: saved.player.facing,
      grounded: saved.player.grounded,
      animationTime: saved.player.animationTime,
    },
    cameraX: saved.cameraX,
    elapsedTime: saved.elapsedTime,
    reboundAngle: saved.reboundAngle,
    storageDoorOpen: saved.storageDoorOpen,
    puzzle,
    kilnZones: kilnSnapshots,
    scoreRun: {
      levelId: config.id,
      levelScore,
      breakdown,
      awarded: [...scoreRun.awarded],
      earnedBadges: [...scoreRun.earnedBadges],
    },
  };
}

function validateProgressSave(saved) {
  if (!isPlainObject(saved) || ![1, 2].includes(saved.version)
    || !Number.isInteger(saved.unlockedLevel)
    || saved.unlockedLevel < 1
    || saved.unlockedLevel > levelConfigurations.length) return null;

  const inventoryItems = saved.version === 1 && saved.inventoryItems === undefined
    ? []
    : saved.inventoryItems;
  const unlockedStorageAreas = saved.version === 1 && saved.unlockedStorageAreas === undefined
    ? []
    : saved.unlockedStorageAreas;
  const collectibleDefinitions = getCollectibleDefinitions();
  const collectibleById = new Map(collectibleDefinitions.map((item) => [item.id, item]));
  const storageAreas = getSecureStorageDefinitions();
  const storageById = new Map(storageAreas.map((area) => [area.id, area]));
  if (!Array.isArray(inventoryItems)
    || new Set(inventoryItems).size !== inventoryItems.length
    || inventoryItems.some((id) => !collectibleById.has(id))
    || !Array.isArray(unlockedStorageAreas)
    || new Set(unlockedStorageAreas).size !== unlockedStorageAreas.length
    || unlockedStorageAreas.some((id) => !storageById.has(id))) return null;
  const inventorySet = new Set(inventoryItems);
  if (unlockedStorageAreas.some((id) => (
    !inventorySet.has(storageById.get(id).requiredCard)
  ))) return null;

  const profile = normalizeScoreProfile(saved.scoreProfile, true);
  const knownLevelIds = new Set(levelConfigurations.map((config) => config.id));
  if (!profile || !Array.isArray(saved.completedLevels)
    || new Set(saved.completedLevels).size !== saved.completedLevels.length
    || saved.completedLevels.some((id) => !knownLevelIds.has(id) || id > saved.unlockedLevel)
    || !Number.isSafeInteger(saved.totalScore)
    || saved.totalScore !== profile.totalScore
    || !Array.isArray(saved.achievements)) return null;
  const completed = new Set(saved.completedLevels.map(String));
  if (Object.keys(profile.levels).some((id) => !completed.has(id))
    || completed.size !== Object.keys(profile.levels).length) return null;
  const highestCompleted = saved.completedLevels.length
    ? Math.max(...saved.completedLevels)
    : 0;
  if (saved.unlockedLevel < Math.min(levelConfigurations.length, highestCompleted + 1)) return null;

  const achievements = [...new Set(saved.achievements)];
  if (achievements.length !== saved.achievements.length
    || achievements.some((id) => !profile.badges.includes(id))) return null;
  if (achievements.length !== profile.badges.length) return null;

  const playerSnapshot = saved.playerProgress === null
    ? null
    : validatePlayerProgress(saved.playerProgress);
  if ((saved.playerProgress !== null && !playerSnapshot)
    || (saved.continueLevelId !== null
      && (!Number.isInteger(saved.continueLevelId)
        || saved.continueLevelId < 1
        || saved.continueLevelId > saved.unlockedLevel))
    || (playerSnapshot && saved.continueLevelId !== playerSnapshot.levelId)) return null;

  return {
    version: 2,
    unlockedLevel: saved.unlockedLevel,
    completedLevels: [...completed].map(Number).sort((a, b) => a - b),
    totalScore: profile.totalScore,
    achievements: [...profile.badges],
    scoreProfile: profile,
    playerProgress: playerSnapshot,
    continueLevelId: saved.continueLevelId,
    inventoryItems: [...inventoryItems].sort(),
    unlockedStorageAreas: [...unlockedStorageAreas].sort(),
  };
}

function loadProgressData() {
  let serialized;
  try {
    serialized = localStorage.getItem(progressStorageKey);
  } catch (error) {
    progressStorageAvailable = false;
    console.warn("Saved progress could not be read from browser storage.", error);
    setSaveStatus("Saved progress is unavailable in this browser session.");
    return null;
  }
  if (serialized === null) return null;

  try {
    const validated = validateProgressSave(JSON.parse(serialized));
    if (validated) return validated;
  } catch (error) {
    console.warn("Saved progress could not be validated.", error);
  }

  setSaveStatus("Saved progress was invalid and has been ignored.");
  try {
    localStorage.removeItem(progressStorageKey);
  } catch (error) {
    progressStorageAvailable = false;
    console.warn("Invalid saved progress could not be removed.", error);
  }
  return null;
}

function loadScoreProfile() {
  const emptyProfile = { totalScore: 0, levels: {}, badges: [] };
  try {
    const saved = JSON.parse(localStorage.getItem("cryogenic-score-profile") || "null");
    if (!saved) return emptyProfile;
    const normalized = normalizeScoreProfile(saved);
    if (normalized) return normalized;
    setSaveStatus("Saved score data was invalid and has been ignored.");
    return emptyProfile;
  } catch (error) {
    console.warn("Saved score data could not be read.", error);
    setSaveStatus("Saved score data could not be read.");
    return emptyProfile;
  }
}

function saveScoreProfile() {
  try {
    localStorage.setItem("cryogenic-score-profile", JSON.stringify(scoreProfile));
  } catch {
    // Scores remain available for the current session when browser storage is unavailable.
  }
}

function createPlayerProgressSnapshot() {
  if (!levelActive || !activeLevelConfig || !activeScoreRun) return null;
  return {
    levelId: activeLevelConfig.id,
    player: {
      x: player.x,
      y: player.y,
      velocityX: player.velocityX,
      velocityY: player.velocityY,
      facing: player.facing,
      grounded: player.grounded,
      animationTime: player.animationTime,
    },
    cameraX: camera.x,
    elapsedTime: levelElapsedTime,
    reboundAngle: reboundGame.angle,
    storageDoorOpen,
    puzzle: activePuzzle
      ? {
        connections: [...activePuzzle.connections].map(([receiverId, color]) => ({
          receiverId,
          color,
        })),
        selectedColor: activePuzzle.selectedColor,
        selectedReceiverId: activePuzzle.selectedReceiverId,
        timerStarted: activePuzzle.timerStarted,
        timeRemaining: activePuzzle.timeRemaining,
      }
      : null,
    kilnZones: getActiveKilnZones().map((zone) => ({
      id: zone.id,
      current: zone.current,
      circuitActive: zone.circuitActive,
      manualCooling: zone.manualCooling,
      phase: zone.phase,
      coreCondition: zone.coreCondition,
    })),
    scoreRun: {
      levelId: activeScoreRun.levelId,
      levelScore: activeScoreRun.levelScore,
      breakdown: { ...activeScoreRun.breakdown },
      awarded: [...activeScoreRun.awarded],
      earnedBadges: [...activeScoreRun.earnedBadges],
    },
  };
}

function restorePlayerProgress(snapshot) {
  const saved = validatePlayerProgress(snapshot);
  if (!saved || !activeLevelConfig || saved.levelId !== activeLevelConfig.id) {
    setSaveStatus("The saved checkpoint was invalid; this level started fresh.");
    return false;
  }

  const bounds = canvas.getBoundingClientRect();
  const worldWidth = getLevelWorldWidth(bounds.width);
  player.x = Math.min(Math.max(0, saved.player.x), Math.max(0, worldWidth - player.width));
  player.y = Math.min(Math.max(-player.height * 2, saved.player.y), bounds.height - player.height);
  player.velocityX = saved.player.velocityX;
  player.velocityY = saved.player.velocityY;
  player.facing = saved.player.facing;
  player.grounded = saved.player.grounded;
  player.animationTime = saved.player.animationTime;
  camera.x = Math.min(saved.cameraX, Math.max(0, worldWidth - bounds.width));
  levelElapsedTime = saved.elapsedTime;
  reboundGame.angle = saved.reboundAngle;
  storageDoorOpen = saved.storageDoorOpen;
  bumperAngleInput.value = String(reboundGame.angle);
  bumperAngleReadout.textContent = `${reboundGame.angle}°`;

  if (activePuzzle && saved.puzzle) {
    activePuzzle.connections = new Map(
      saved.puzzle.connections.map(({ receiverId, color }) => [receiverId, color])
    );
    activePuzzle.selectedColor = saved.puzzle.selectedColor;
    activePuzzle.selectedReceiverId = saved.puzzle.selectedReceiverId;
    activePuzzle.timerStarted = saved.puzzle.timerStarted;
    activePuzzle.timeRemaining = saved.puzzle.timeRemaining;
    activePuzzle.lastTimerDisplay = null;
  }

  const zonesById = new Map(kilnZones.map((zone) => [zone.id, zone]));
  for (const savedZone of saved.kilnZones) {
    const zone = zonesById.get(savedZone.id);
    zone.current = savedZone.current;
    zone.circuitActive = savedZone.circuitActive;
    zone.manualCooling = savedZone.manualCooling;
    zone.phase = savedZone.phase;
    zone.coreCondition = savedZone.coreCondition;
  }
  activeScoreRun.levelScore = saved.scoreRun.levelScore;
  activeScoreRun.breakdown = { ...saved.scoreRun.breakdown };
  activeScoreRun.awarded = new Set(saved.scoreRun.awarded);
  activeScoreRun.earnedBadges = new Set(saved.scoreRun.earnedBadges);
  refreshKilnZoneReadouts();
  if (activePuzzle) {
    updateFilamentPuzzleDisplay(activePuzzle);
    if (activePuzzle.timeLimit > 0 && activePuzzle.timerStarted) updatePuzzleTimer(0);
  }
  updateHudTelemetry();
  renderScoreHud();
  return true;
}

function saveProgressData() {
  if (!progressStorageAvailable) return false;
  const payload = {
    version: 2,
    unlockedLevel: highestUnlockedLevel,
    completedLevels: [...completedLevelIds].sort((a, b) => a - b),
    totalScore: scoreProfile.totalScore,
    achievements: [...scoreProfile.badges],
    scoreProfile: {
      totalScore: scoreProfile.totalScore,
      levels: { ...scoreProfile.levels },
      badges: [...scoreProfile.badges],
    },
    playerProgress,
    continueLevelId,
    inventoryItems: [...collectedItemIds].sort(),
    unlockedStorageAreas: [...unlockedStorageAreaIds].sort(),
  };
  const validated = validateProgressSave(payload);
  if (!validated) {
    console.error("The current game progress did not pass save validation.");
    setSaveStatus("Progress could not be saved because its data failed validation.");
    return false;
  }

  try {
    localStorage.setItem(progressStorageKey, JSON.stringify(validated));
    loadedProgress = validated;
    progressStorageAvailable = true;
    if (saveStatus.textContent.startsWith("Saved progress was invalid")
      || saveStatus.textContent.startsWith("Progress could not be saved")) {
      setSaveStatus("");
    }
    updateContinueButton();
    return true;
  } catch (error) {
    progressStorageAvailable = false;
    console.warn("Game progress could not be saved to browser storage.", error);
    setSaveStatus("Progress could not be saved. Check browser storage availability.");
    return false;
  }
}

function savePlayerProgress() {
  if (levelActive && activeLevelConfig) {
    playerProgress = createPlayerProgressSnapshot();
    continueLevelId = activeLevelConfig.id;
    updateContinueButton();
  }
  return saveProgressData();
}

function createScoreRun(config) {
  return {
    levelId: config.id,
    levelScore: 0,
    breakdown: {
      connections: 0,
      regulations: 0,
      cores: 0,
      puzzleCompletion: 0,
      completion: 0,
      efficiency: 0,
    },
    awarded: new Set(),
    earnedBadges: new Set(),
  };
}

function getProjectedTotalScore() {
  if (!activeScoreRun) return scoreProfile.totalScore;
  const previousRecord = scoreProfile.levels[String(activeScoreRun.levelId)];
  const previousBest = previousRecord ? previousRecord.bestScore : 0;
  return scoreProfile.totalScore + Math.max(0, activeScoreRun.levelScore - previousBest);
}

function renderScoreHud() {
  totalScoreReadout.textContent = getProjectedTotalScore().toLocaleString();
  levelScoreReadout.textContent = activeScoreRun
    ? activeScoreRun.levelScore.toLocaleString()
    : "0";
}

function awardLevelPoints(category, points, awardId) {
  if (!activeScoreRun || activeScoreRun.awarded.has(awardId)) return;
  if (!Object.prototype.hasOwnProperty.call(activeScoreRun.breakdown, category)) {
    throw new Error(`Unknown score category: ${category}`);
  }
  activeScoreRun.awarded.add(awardId);
  activeScoreRun.breakdown[category] += points;
  activeScoreRun.levelScore += points;
  renderScoreHud();
}

function getPossibleLevelScore(config) {
  const receiverCount = config.puzzle ? config.puzzle.receivers.length : 0;
  const kilnCount = config.kilnReceiverIds.length;
  return receiverCount * scoreRules.filamentConnection
    + kilnCount * (scoreRules.kilnRegulation + scoreRules.coreStabilization)
    + (receiverCount ? scoreRules.puzzleCompletion : 0)
    + scoreRules.levelCompletion
    + scoreRules.efficiencyBonus;
}

function getStarRating(score, possibleScore) {
  const scoreRatio = possibleScore > 0 ? score / possibleScore : 0;
  return scoreRatio >= 0.8 ? 3 : scoreRatio >= 0.5 ? 2 : 1;
}

function awardAchievement(achievementId) {
  if (activeScoreRun) activeScoreRun.earnedBadges.add(achievementId);
}

function evaluateAchievements(config, efficiencyBonus) {
  const receiverCount = config.puzzle ? config.puzzle.receivers.length : 0;
  if (receiverCount > 0 && activePuzzle.connections.size === receiverCount) {
    awardAchievement("circuit-ace");
  }

  const zones = getActiveKilnZones();
  if (zones.length > 0 && zones.every((zone) => (
    zone.circuitActive
      && zone.phase === "regulated"
      && Math.abs(zone.current - zone.required) <= 6
  ))) {
    awardAchievement("thermal-guardian");
  }
  if (zones.length > 0 && zones.every((zone) => {
    const coreRange = getCoreSafeRange(zone);
    return zone.circuitActive
      && zone.phase === "regulated"
      && zone.coreCondition >= scoreRules.coreStabilityThreshold
      && zone.current >= coreRange.min
      && zone.current <= coreRange.max;
  })) {
    awardAchievement("core-keeper");
  }
  if (efficiencyBonus >= 180) awardAchievement("efficient-operator");
  awardAchievement("operation-clear");
}

function saveCompletedScore(config, stars) {
  const levelId = String(config.id);
  const previousRecord = scoreProfile.levels[levelId] || { bestScore: 0, bestStars: 0 };
  scoreProfile.levels[levelId] = {
    bestScore: Math.max(previousRecord.bestScore, activeScoreRun.levelScore),
    bestStars: Math.max(previousRecord.bestStars, stars),
  };
  scoreProfile.badges = [...new Set([
    ...scoreProfile.badges,
    ...activeScoreRun.earnedBadges,
  ])];
  scoreProfile.totalScore = Object.values(scoreProfile.levels)
    .reduce((total, record) => total + record.bestScore, 0);
  saveScoreProfile();
  renderScoreHud();
  return {
    bestScore: scoreProfile.levels[levelId].bestScore,
    bestStars: scoreProfile.levels[levelId].bestStars,
    totalScore: scoreProfile.totalScore,
  };
}

function buildScoreSummary(config, stars, record) {
  const breakdownLabels = [
    ["connections", "Correct filament connections"],
    ["regulations", "Kiln regulation"],
    ["cores", "Energy core stabilization"],
    ["puzzleCompletion", "Puzzle completion"],
    ["completion", "Level completion"],
    ["efficiency", "Efficiency bonus"],
  ];
  const breakdown = breakdownLabels.map(([key, label]) => (
    `<div class="score-breakdown-row"><span>${label}</span><strong>+${activeScoreRun.breakdown[key].toLocaleString()}</strong></div>`
  )).join("");
  const badges = achievementDefinitions
    .filter((badge) => activeScoreRun.earnedBadges.has(badge.id))
    .map((badge) => (
      `<li class="achievement-badge"><span aria-hidden="true">&#9670;</span><div><strong>${badge.label}</strong><small>${badge.description}</small></div></li>`
    )).join("");
  const starsMarkup = `${"&#9733;".repeat(stars)}${"&#9734;".repeat(3 - stars)}`;
  const bestStarsMarkup = `${"&#9733;".repeat(record.bestStars)}${"&#9734;".repeat(3 - record.bestStars)}`;
  const parTime = config.parTime || config.timeLimit || 0;
  const efficiency = parTime > 0
    ? Math.max(0, Math.round((1 - levelElapsedTime / parTime) * 100))
    : 0;

  return `<section class="score-summary" aria-label="Level score summary">
    <div class="score-summary-totals">
      <div><span>TOTAL SCORE</span><strong>${record.totalScore.toLocaleString()}</strong></div>
      <div><span>LEVEL SCORE</span><strong>${activeScoreRun.levelScore.toLocaleString()}</strong></div>
    </div>
    <div class="score-rating">
      <span>STAR RATING</span>
      <strong role="img" aria-label="${stars} out of 3 stars">${starsMarkup}</strong>
      <small>${efficiency}% TIME EFFICIENCY</small>
    </div>
    <div class="score-breakdown">${breakdown}</div>
    <section class="score-achievements" aria-label="Achievement badges earned">
      <h3>ACHIEVEMENT BADGES // ${scoreProfile.badges.length}/${achievementDefinitions.length} UNLOCKED</h3>
      <ul>${badges}</ul>
    </section>
    <p class="score-best-record">PERSONAL BEST // ${record.bestScore.toLocaleString()} POINTS // ${bestStarsMarkup}</p>
  </section>`;
}

function openLevelSelection() {
  const maximumUnlockedLevel = getMaximumUnlockedLevel();
  const options = levelConfigurations.map((config) => {
    const unlocked = config.id <= maximumUnlockedLevel;
    const completed = completedLevelIds.has(config.id);
    const lockedClass = unlocked ? "" : " level-option-locked";
    const action = unlocked ? "select-level" : "locked-level";
    const state = !unlocked ? "LOCKED" : completed ? "COMPLETE" : "ENTER";
    const availability = !unlocked ? "CLASSIFIED" : completed ? "COMPLETED" : "AVAILABLE";
    return `<button class="level-option${lockedClass}" type="button" data-action="${action}" data-level="${config.id}">
      <span class="level-option-number">${String(config.id).padStart(2, "0")}</span>
      <span><strong class="level-option-title">${config.title}</strong><small class="level-option-subtitle">${config.location} // ${availability}</small></span>
      <span class="level-option-state">${state}</span>
    </button>`;
  }).join("");
  openDialog(
    "Select a Level",
    `FACILITY MAP // ${levelConfigurations.length} OPERATIONS`,
    `<div class="level-list">${options}</div>
    <p class="dialog-note">Complete each operation to unlock the next. Your highest unlocked level is saved on this device.</p>
    <p id="locked-message" class="locked-message" role="status"></p>`
  );
}

function getMaximumUnlockedLevel() {
  if (!loadedProgress) {
    try {
      const savedValue = localStorage.getItem("cryogenic-unlocked-level");
      if (savedValue !== null) {
        const savedLevel = Number(savedValue);
        if (Number.isInteger(savedLevel) && savedLevel >= 1
          && savedLevel <= levelConfigurations.length) {
          highestUnlockedLevel = Math.max(highestUnlockedLevel, savedLevel);
        } else {
          setSaveStatus("Invalid unlocked-level data was ignored.");
        }
      }
    } catch (error) {
      console.warn("Unlocked-level progress could not be read.", error);
      setSaveStatus("Unlocked-level progress is unavailable.");
    }
  }
  return highestUnlockedLevel;
}

function getLegacyContinueLevel(maximumUnlockedLevel) {
  try {
    const savedValue = localStorage.getItem("cryogenic-level");
    if (savedValue === null) return null;
    const savedLevel = Number(savedValue);
    if (!Number.isInteger(savedLevel) || savedLevel < 1
      || savedLevel > levelConfigurations.length) {
      setSaveStatus("Invalid continue data was ignored.");
      return null;
    }
    return Math.min(savedLevel, maximumUnlockedLevel);
  } catch (error) {
    console.warn("Continue data could not be read.", error);
    setSaveStatus("Continue data is unavailable.");
    return null;
  }
}

function getContinueLevel() {
  const maximumUnlockedLevel = getMaximumUnlockedLevel();
  if (playerProgress) {
    const snapshot = validatePlayerProgress(playerProgress);
    if (snapshot && snapshot.levelId <= maximumUnlockedLevel) return snapshot.levelId;
  }
  if (loadedProgress) {
    return continueLevelId && continueLevelId <= maximumUnlockedLevel
      ? continueLevelId
      : null;
  }
  if (continueLevelId && continueLevelId <= maximumUnlockedLevel) return continueLevelId;
  return getLegacyContinueLevel(maximumUnlockedLevel);
}

function updateContinueButton() {
  const continueButton = document.querySelector("#continue-button");
  if (!continueButton) return;
  const canContinue = getContinueLevel() !== null;
  continueButton.disabled = !canContinue;
  continueButton.setAttribute("aria-disabled", String(!canContinue));
  continueButton.title = canContinue
    ? "Resume your locally saved operation."
    : "Start a mission to create a continue save.";
}

function completeActiveLevel() {
  if (!levelActive || !activeLevelConfig) return;
  const completedLevel = activeLevelConfig;
  if (completedLevel.features.kilns) refreshKilnZoneReadouts();
  const nextLevelId = completedLevel.id + 1;
  awardLevelPoints("completion", scoreRules.levelCompletion, "level-completion");
  const parTime = completedLevel.parTime || completedLevel.timeLimit || 0;
  const efficiencyBonus = parTime > 0
    ? Math.max(0, Math.round(scoreRules.efficiencyBonus * (1 - levelElapsedTime / parTime)))
    : 0;
  if (efficiencyBonus > 0) {
    awardLevelPoints("efficiency", efficiencyBonus, "efficiency-bonus");
  }
  evaluateAchievements(completedLevel, efficiencyBonus);
  const stars = getStarRating(activeScoreRun.levelScore, getPossibleLevelScore(completedLevel));
  const scoreRecord = saveCompletedScore(completedLevel, stars);
  completedLevelIds.add(completedLevel.id);
  levelActive = false;
  gameAudio.playLevelComplete();
  gameAudio.stopMusic();
  gameAudio.setPaused(false);
  pressedKeys.clear();
  clearInteractionHud();
  if (nextLevelId <= levelConfigurations.length) {
    highestUnlockedLevel = Math.max(highestUnlockedLevel, nextLevelId);
  }
  playerProgress = null;
  continueLevelId = nextLevelId <= levelConfigurations.length ? nextLevelId : null;
  try {
    localStorage.setItem("cryogenic-unlocked-level", String(highestUnlockedLevel));
    if (nextLevelId <= levelConfigurations.length) {
      localStorage.setItem("cryogenic-level", String(nextLevelId));
    }
  } catch {
    // Level completion and unlocking still work for this session without storage.
  }
  saveProgressData();

  const nextLevel = levelConfigurations.find((config) => config.id === nextLevelId);
  const actions = nextLevel
    ? `<button class="menu-action menu-action-primary" type="button" data-action="select-level" data-level="${nextLevel.id}">
        <span class="action-index">${String(nextLevel.id).padStart(2, "0")}</span>
        <span class="action-label">Continue to ${nextLevel.title}</span>
        <span class="action-arrow" aria-hidden="true">&#8594;</span>
      </button>`
    : `<button class="menu-action menu-action-primary" type="button" data-action="menu">
        <span class="action-index">CV</span>
        <span class="action-label">Return to Main Menu</span>
        <span class="action-arrow" aria-hidden="true">&#8594;</span>
      </button>`;
  openDialog(
    nextLevel ? `${completedLevel.title} Complete` : "Vault Stabilized",
    `LEVEL ${String(completedLevel.id).padStart(2, "0")} // OPERATION COMPLETE`,
    `<p>${completedLevel.objective}</p>
    ${buildScoreSummary(completedLevel, stars, scoreRecord)}
    <p class="dialog-note">${nextLevel ? `${nextLevel.title} is now unlocked.` : `All ${levelConfigurations.length} operations are complete. Facility 09 is stable.`}</p>
    <div class="level-complete-actions">${actions}
      <button class="menu-action" type="button" data-action="select-level" data-level="${completedLevel.id}">
        <span class="action-index">${String(completedLevel.id).padStart(2, "0")}</span>
        <span class="action-label">Replay Level</span>
        <span class="action-arrow" aria-hidden="true">&#8634;</span>
      </button>
    </div>`
  );
}

function failTimedChallenge() {
  if (!levelActive || !activePuzzle) return;
  const failedLevel = activeLevelConfig;
  levelActive = false;
  gameAudio.playWarning();
  gameAudio.stopMusic();
  pressedKeys.clear();
  clearInteractionHud();
  openDialog(
    "Time Limit Reached",
    `LEVEL ${String(failedLevel.id).padStart(2, "0")} // CHALLENGE FAILED`,
    `<p>The receiver sequence was not completed in time. Retry the level to reset its timer and circuits.</p>
    <div class="level-complete-actions">
      <button class="menu-action menu-action-primary" type="button" data-action="retry-level">
        <span class="action-index">${String(failedLevel.id).padStart(2, "0")}</span>
        <span class="action-label">Retry ${failedLevel.title}</span>
        <span class="action-arrow" aria-hidden="true">&#8634;</span>
      </button>
      <button class="menu-action" type="button" data-action="menu">
        <span class="action-index">CV</span>
        <span class="action-label">Return to Main Menu</span>
        <span class="action-arrow" aria-hidden="true">&#8594;</span>
      </button>
    </div>`
  );
}

function openSettings() {
  openDialog(
    "Settings",
    "AUDIO // DISPLAY // CONTROLS",
    `<div class="settings-list">
      <label class="setting-row" for="reduce-motion">
        <span class="setting-copy"><strong>Reduce motion</strong><small>Limit snowfall and ambient animation.</small></span>
        <input id="reduce-motion" type="checkbox" data-setting="reduceMotion" ${settings.reduceMotion ? "checked" : ""} />
      </label>
      <label class="setting-row" for="high-contrast">
        <span class="setting-copy"><strong>High contrast</strong><small>Increase menu and control visibility.</small></span>
        <input id="high-contrast" type="checkbox" data-setting="highContrast" ${settings.highContrast ? "checked" : ""} />
      </label>
    </div>
    <section class="audio-settings" aria-label="Sound effects settings">
      <div class="audio-setting-heading">
        <strong>Sound effects</strong>
        <output id="sound-volume-value" for="sound-volume">${Math.round(settings.soundVolume * 100)}%</output>
      </div>
      <input id="sound-volume" class="audio-volume" type="range" min="0" max="1" step="0.01"
        data-setting="soundVolume" value="${settings.soundVolume}" aria-label="Sound effects volume" />
    </section>
    <section class="audio-settings" aria-label="Music settings">
      <div class="audio-setting-heading">
        <strong>Background music</strong>
        <output id="music-volume-value" for="music-volume">${Math.round(settings.musicVolume * 100)}%</output>
      </div>
      <input id="music-volume" class="audio-volume" type="range" min="0" max="1" step="0.01"
        data-setting="musicVolume" value="${settings.musicVolume}" aria-label="Music volume" />
      <button id="settings-mute-button" class="audio-mute-button" type="button" data-action="toggle-audio-mute">
        ${settings.audioMuted ? "UNMUTE AUDIO" : "MUTE AUDIO"}
      </button>
      <p class="dialog-note">Mute or adjust each audio channel independently. Audio is synthesized locally; the game remains playable if Web Audio is unavailable.</p>
    </section>
    <section class="keyboard-settings" aria-label="Keyboard controls">
      <h3 class="settings-section-title">KEYBOARD CONTROLS</h3>
      <ul class="control-list">
        <li><span>Move</span><kbd>A / D or ← / →</kbd></li>
        <li><span>Jump</span><kbd>Space, W, or ↑</kbd></li>
        <li><span>Interact</span><kbd>E</kbd></li>
        <li><span>Pause / resume</span><kbd>Escape or P</kbd></li>
      </ul>
    </section>
    <section class="fullscreen-settings" aria-label="Fullscreen setting">
      <h3 class="settings-section-title">DISPLAY</h3>
      <button class="audio-mute-button" type="button" data-action="toggle-fullscreen" aria-pressed="false">
        <span data-fullscreen-label>Enter Fullscreen</span>
      </button>
      <p class="fullscreen-status" data-fullscreen-status role="status">Fullscreen is off.</p>
    </section>
    <section class="reset-progress-settings" aria-label="Reset game progress">
      <h3 class="settings-section-title">LOCAL PROGRESS</h3>
      <p>Reset unlocked levels, completed levels, scores, achievements, and the current checkpoint. Settings are kept.</p>
      <button class="audio-mute-button" type="button" data-action="reset-progress">Reset Progress</button>
    </section>
    <p class="dialog-note">Preferences are saved in this browser.</p>`
  );
  updateAudioControls();
  updateFullscreenControls();
}

function confirmProgressReset() {
  openDialog(
    "Reset Saved Progress?",
    "CONFIRM // LOCAL SAVE DATA",
    `<p>This permanently resets unlocked levels, completed levels, scores, achievements, and the current checkpoint. Your audio and display settings will be kept.</p>
    <div class="level-complete-actions">
      <button class="menu-action menu-action-primary" type="button" data-action="confirm-reset-progress">
        <span class="action-index">!</span>
        <span class="action-label">Reset All Progress</span>
        <span class="action-arrow" aria-hidden="true">&#8594;</span>
      </button>
      <button class="menu-action" type="button" data-action="close-panel">
        <span class="action-index">CV</span>
        <span class="action-label">Keep My Progress</span>
        <span class="action-arrow" aria-hidden="true">&#8594;</span>
      </button>
    </div>`
  );
  dialogContent.querySelector('[data-action="confirm-reset-progress"]').focus();
}

function resetGameProgress() {
  const keys = [
    progressStorageKey,
    "cryogenic-score-profile",
    "cryogenic-level",
    "cryogenic-unlocked-level",
  ];
  let storageError = false;
  for (const key of keys) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      storageError = true;
      console.warn(`Saved progress key "${key}" could not be removed.`, error);
    }
  }

  progressStorageAvailable = !storageError;
  loadedProgress = null;
  highestUnlockedLevel = 1;
  completedLevelIds.clear();
  playerProgress = null;
  continueLevelId = null;
  progressAutosaveElapsed = 0;
  scoreProfile.totalScore = 0;
  scoreProfile.levels = {};
  scoreProfile.badges = [];
  collectedItemIds.clear();
  unlockedStorageAreaIds.clear();
  collectibleEffects.length = 0;
  updateInventoryHud();
  levelActive = false;
  gamePaused = false;
  activePuzzle = null;
  activeLevelConfig = null;
  activeScoreRun = null;
  storageDoorOpen = false;
  gameAudio.setPaused(false);
  gameAudio.stopMusic();
  pressedKeys.clear();
  energyProjectileSystem.reset();
  resetKilnZones();
  resetPlayer();
  renderScoreHud();
  returnToMenu();
  updateContinueButton();
  setSaveStatus(storageError
    ? "Progress reset for this session, but browser storage could not be fully cleared."
    : "Progress reset. Audio and display settings were kept.");
}

function openHelp() {
  openDialog(
    "How to Play",
    "FIELD BRIEFING",
    `<ol class="help-list">
      <li>Select <strong>Play Game</strong> to read the recovered briefing.</li>
      <li>Press <strong>Start Mission</strong> to enter the Frozen Entry Chamber.</li>
      <li>Move with <strong>A/D</strong> or the arrow keys; jump with <strong>Space</strong>, <strong>W</strong>, or Up.</li>
      <li>Press <strong>E</strong> near a lit object to use pyrometer panels, receivers, kiln switches, core monitors, and storage doors.</li>
      <li>Press <strong>E</strong> near glowing supplies to collect them. View item counts in the HUD inventory; reusable access cards open optional storage caches.</li>
      <li>Use the <strong>Pause</strong> control or <strong>Escape</strong> to pause and resume an operation.</li>
      <li>Use <strong>Level Selection</strong> to access unlocked sectors.</li>
      <li><strong>Continue Game</strong> restores your latest local checkpoint, puzzle, kiln, and score progress.</li>
      <li>Adjust sound effects, music, display, and keyboard reference from <strong>Settings</strong>; mute audio from the in-game HUD.</li>
    </ol>
    <p class="dialog-note">Each operation introduces a new mechanic: color matching, manual rebound aiming, kiln and core regulation, then frost hazards. Every filament must rebound before it can activate a matching receiver.</p>`
  );
}

function openMissionIntro() {
  levelActive = false;
  pressedKeys.clear();
  clearInteractionHud();
  gameApp.classList.remove("is-playing");
  mainMenu.hidden = true;
  levelView.hidden = true;
  exitView.hidden = true;
  missionView.hidden = false;
  missionView.querySelector('[data-action="start-mission"]').focus({ preventScroll: true });
}

function startLevel(level, isContinue = false, resumeSnapshot = null) {
  const config = levelConfigurations.find((item) => item.id === level);
  if (!config || config.id > getMaximumUnlockedLevel()) return;

  try {
    localStorage.setItem("cryogenic-level", String(level));
  } catch {
    // The level still starts when browser storage is unavailable.
  }

  gameDialog.close();
  gamePaused = false;
  gameAudio.setPaused(false);
  updatePauseControls();
  continueLevelId = level;
  playerProgress = null;
  progressAutosaveElapsed = 0;
  storageDoorOpen = false;
  activeLevelConfig = config;
  resetAbilities();
  securitySystem.reset(config.security || null);
  securityFeedbackTimer = 0;
  collectibleEffects.length = 0;
  activeScoreRun = createScoreRun(config);
  renderScoreHud();
  reboundGame.angle = 0;
  energyProjectileSystem.reset();
  bumperAngleInput.value = "0";
  bumperAngleInput.disabled = false;
  bumperAngleReadout.textContent = "0°";
  bumperControl.hidden = !config.features.manualBumper;
  filamentPuzzlePanel.hidden = !config.features.puzzle;
  kilnBank.hidden = !config.features.kilns;
  frostHazardStatus.hidden = !config.features.frostHazards;
  securityStatus.hidden = !config.security;
  securityStatus.dataset.state = "safe";
  securityStatus.textContent = config.security
    ? "SECURITY GRID ACTIVE // AVOID MOVING UNITS AND AMBER SENSOR CONES."
    : "";
  levelSector.lastChild.textContent = `LEVEL ${String(config.id).padStart(2, "0")} // ${config.location}`;
  levelFooterSector.textContent = `SECTOR ${String(config.id).padStart(2, "0")}`;
  levelKicker.textContent = config.kicker;
  levelTitle.textContent = config.title;
  const objectiveNotes = [];
  if ((config.collectibles && config.collectibles.length)
    || (config.secureStorages && config.secureStorages.length)) {
    objectiveNotes.push("Press E near glowing supplies; collected access cards open optional storage caches.");
  }
  if (config.security) {
    objectiveNotes.push("Avoid moving security units and sweep cones; contact causes brief knockback.");
  }
  levelObjective.textContent = [config.objective, ...objectiveNotes].join(" ");
  reboundStatus.dataset.state = "idle";
  reboundStatus.textContent = "SELECT A FILAMENT AND RECEIVER TO BEGIN AIMING.";
  activePuzzle = config.puzzle
    ? createFilamentPuzzle(config.puzzle, config.timeLimit || 0)
    : null;
  const zoneCountWords = ["ZERO", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX"];
  kilnArrayCount.textContent = zoneCountWords[config.kilnReceiverIds.length]
    || String(config.kilnReceiverIds.length);
  const receiverCount = config.puzzle ? config.puzzle.receivers.length : 0;
  const bumperCount = config.puzzle ? (config.puzzle.bumpers || []).length || 1 : 0;
  reboundCanvas.setAttribute(
    "aria-label",
    `Energy projectile trajectory preview with ${receiverCount} receivers and ${bumperCount} rebound surfaces`
  );
  if (activePuzzle) renderFilamentPuzzle(activePuzzle);
  else resetPuzzleHud();
  environmentStatus.textContent = "STANDBY";
  levelActive = true;
  gameApp.classList.add("is-playing");
  gameAudio.startMusic();
  pressedKeys.clear();
  resetPlayer();
  lastFrameTime = 0;
  mainMenu.hidden = true;
  missionView.hidden = true;
  exitView.hidden = true;
  levelView.hidden = false;
  resetKilnZones();
  if (resumeSnapshot) restorePlayerProgress(resumeSnapshot);
  updateHudTelemetry();
  if (activePuzzle) updateFilamentPuzzleDisplay(activePuzzle);
  resizeReboundCanvas();
  updateReboundControls();
  levelStatus.textContent = isContinue
    ? `Saved session restored. Level ${String(config.id).padStart(2, "0")}: ${config.title}.`
    : `Level ${String(config.id).padStart(2, "0")} started: ${config.title}.`;
  updateInventoryHud();
  savePlayerProgress();
  canvas.focus({ preventScroll: true });
  if (!motionEnabled) requestAnimationFrame(animate);
}

function continueGame() {
  const savedLevel = getContinueLevel();
  if (savedLevel === null) {
    setSaveStatus("No valid saved operation is available to continue.");
    return;
  }
  const snapshot = playerProgress ? validatePlayerProgress(playerProgress) : null;
  if (playerProgress && !snapshot) {
    setSaveStatus("The saved checkpoint was invalid; continuing from the start of this level.");
  }
  startLevel(savedLevel, true, snapshot);
}

function returnToMenu() {
  if (levelActive) savePlayerProgress();
  gameDialog.close();
  levelActive = false;
  gamePaused = false;
  gameAudio.setPaused(false);
  gameAudio.stopMusic();
  updatePauseControls();
  pressedKeys.clear();
  clearInteractionHud();
  gameApp.classList.remove("is-playing");
  missionView.hidden = true;
  levelView.hidden = true;
  exitView.hidden = true;
  mainMenu.hidden = false;
  mainMenu.querySelector('[data-action="play"]').focus({ preventScroll: true });
}

function handleMenuAction(actionButton) {
  switch (actionButton.dataset.action) {
    case "play":
      openMissionIntro();
      break;
    case "start-mission":
      startLevel(1);
      break;
    case "continue":
      continueGame();
      break;
    case "levels":
      openLevelSelection();
      break;
    case "settings":
      openSettings();
      break;
    case "inventory":
      openInventory();
      break;
    case "reset-progress":
      confirmProgressReset();
      break;
    case "confirm-reset-progress":
      resetGameProgress();
      break;
    case "help":
      openHelp();
      break;
    case "exit":
      levelActive = false;
      gamePaused = false;
      gameAudio.setPaused(false);
      gameAudio.stopMusic();
      updatePauseControls();
      pressedKeys.clear();
      clearInteractionHud();
      gameApp.classList.remove("is-playing");
      mainMenu.hidden = true;
      levelView.hidden = true;
      exitView.hidden = false;
      exitView.querySelector(".back-button").focus({ preventScroll: true });
      break;
    case "select-level":
      startLevel(Number(actionButton.dataset.level));
      break;
    case "retry-level":
      if (activeLevelConfig) startLevel(activeLevelConfig.id);
      break;
    case "locked-level": {
      const message = document.querySelector("#locked-message");
      const requestedLevel = levelConfigurations.find(
        (config) => config.id === Number(actionButton.dataset.level)
      );
      const prerequisite = requestedLevel
        && levelConfigurations.find((config) => config.id === requestedLevel.id - 1);
      message.textContent = prerequisite
        ? `Complete ${prerequisite.title} to unlock ${requestedLevel.title}.`
        : "This level is not available.";
      break;
    }
    case "menu":
      returnToMenu();
      break;
    case "toggle-pause":
      toggleGamePause();
      break;
    case "toggle-audio-mute":
      toggleAudioMute();
      break;
    case "toggle-fullscreen":
      toggleFullscreen();
      break;
    case "close-panel":
      gameDialog.close();
      break;
  }
}

document.addEventListener("click", (event) => {
  const actionButton = event.target.closest("[data-action]");
  if (actionButton) handleMenuAction(actionButton);
});

document.querySelector("#filament-board").addEventListener("click", handleFilamentPuzzleClick);

bumperAngleInput.addEventListener("input", () => {
  if (!levelActive || gamePaused) return;
  reboundGame.angle = Number(bumperAngleInput.value);
  bumperAngleReadout.textContent = `${reboundGame.angle}°`;
  updateReboundControls();
  setReboundAimStatus();
});

bumperAngleInput.addEventListener("change", () => {
  if (levelActive && !gamePaused) savePlayerProgress();
});

launchProjectileButton.addEventListener("click", () => {
  if (!levelActive || gamePaused || !activePuzzle || energyProjectileSystem.hasActiveProjectiles
    || !activePuzzle.selectedColor
    || !activePuzzle.selectedReceiverId) return;
  const bounds = reboundCanvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const source = getReboundLayout(bounds.width, bounds.height).source;
  energyProjectileSystem.launch(
    activePuzzle.selectedColor,
    activePuzzle.selectedReceiverId,
    source
  );
  gameAudio.playProjectileLaunch();
  reboundStatus.dataset.state = "idle";
  reboundStatus.textContent = "ENERGY PROJECTILE IN FLIGHT // TRACKING REBOUND.";
  filamentFeedback.dataset.state = "idle";
  filamentFeedback.textContent = "Energy projectile launched. Receiver interlocks require a bumper rebound.";
  updateFilamentPuzzleDisplay(activePuzzle);
  updateReboundControls();
  savePlayerProgress();
});

document.addEventListener("input", (event) => {
  const settingInput = event.target.closest('[data-setting="soundVolume"], [data-setting="musicVolume"]');
  if (!settingInput) return;
  const setting = settingInput.dataset.setting;
  settings[setting] = Number(settingInput.value);
  if (setting === "soundVolume") gameAudio.setSoundVolume(settings.soundVolume);
  else gameAudio.setMusicVolume(settings.musicVolume);
  saveSettings();
  updateAudioControls();
});

document.addEventListener("change", (event) => {
  const settingInput = event.target.closest("[data-setting]");
  if (!settingInput) return;
  if (settingInput.dataset.setting === "soundVolume"
    || settingInput.dataset.setting === "musicVolume") return;

  settings[settingInput.dataset.setting] = settingInput.checked;
  saveSettings();
  applySettings();
});

gameDialog.addEventListener("click", (event) => {
  if (event.target === gameDialog) gameDialog.close();
});
gameDialog.addEventListener("close", () => {
  if (inventoryPausedGame) {
    inventoryPausedGame = false;
    gamePaused = false;
    gameAudio.setPaused(false);
    if (levelActive) savePlayerProgress();
  }
  updatePauseControls();
});

window.addEventListener("keydown", handlePlayerKeyDown);
window.addEventListener("keyup", handlePlayerKeyUp);
window.addEventListener("blur", () => pressedKeys.clear());
window.addEventListener("beforeunload", () => {
  if (levelActive) savePlayerProgress();
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden" && levelActive) savePlayerProgress();
});
document.addEventListener("fullscreenchange", () => updateFullscreenControls());
document.addEventListener("fullscreenerror", () => {
  updateFullscreenControls("Fullscreen request was denied by the browser.");
});
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
applySettings();
updateFullscreenControls();
updateInventoryHud();
updateContinueButton();
if (motionEnabled) requestAnimationFrame(animate);


// ============================================================================
// Phase 29: Special Abilities and Power-ups
// ============================================================================
const ABILITY_CONFIG = {
  frostProtection: {
    key: "Digit1",
    numpad: "Numpad1",
    duration: 8,
    cooldown: 22,
    label: "FROST SHIELD",
  },
  energyVision: {
    key: "Digit2",
    numpad: "Numpad2",
    duration: 10,
    cooldown: 20,
    label: "ENERGY VISION",
  },
  coreStabilization: {
    key: "Digit3",
    numpad: "Numpad3",
    duration: 7,
    cooldown: 24,
    label: "CORE STABILIZE",
  },
  emergencyCooling: {
    key: "Digit4",
    numpad: "Numpad4",
    duration: 0,
    cooldown: 18,
    label: "CRYO VENT",
  },
  movementBoost: {
    key: "Digit5",
    numpad: "Numpad5",
    duration: 6,
    cooldown: 16,
    label: "SPEED BOOST",
  },
};

const abilityState = Object.fromEntries(
  Object.keys(ABILITY_CONFIG).map((id) => [
    id,
    { activeRemaining: 0, cooldownRemaining: 0 },
  ])
);

let emergencyCoolingFlash = 0;

function isAbilityActive(id) {
  return Boolean(abilityState[id] && abilityState[id].activeRemaining > 0);
}

function resetAbilities() {
  for (const id of Object.keys(abilityState)) {
    abilityState[id].activeRemaining = 0;
    abilityState[id].cooldownRemaining = 0;
  }
  emergencyCoolingFlash = 0;
  updateAbilityHud();
}

function activateAbility(id) {
  if (!levelActive || gamePaused) return false;
  const config = ABILITY_CONFIG[id];
  const state = abilityState[id];
  if (!config || !state) return false;
  if (state.activeRemaining > 0 || state.cooldownRemaining > 0) return false;

  if (id === "emergencyCooling") {
    const activeZones = typeof getActiveKilnZones === "function" ? getActiveKilnZones() : [];
    for (const zone of activeZones) {
      if (zone.current > zone.required) {
        zone.current = Math.max(zone.required, zone.current - 35);
      } else {
        zone.current = approach(zone.current, zone.required, 20);
      }
      if (Math.abs(zone.current - zone.required) <= 6) {
        zone.phase = "regulated";
      }
    }
    emergencyCoolingFlash = 1;
    if (typeof refreshKilnZoneReadouts === "function") refreshKilnZoneReadouts();
    if (typeof updateHudTelemetry === "function") updateHudTelemetry();
  } else {
    state.activeRemaining = config.duration;
  }

  state.cooldownRemaining = config.cooldown;
  if (typeof gameAudio !== "undefined" && typeof gameAudio.playSwitch === "function") {
    gameAudio.playSwitch();
  }
  updateAbilityHud();
  return true;
}

function updateAbilities(delta) {
  if (emergencyCoolingFlash > 0) {
    emergencyCoolingFlash = Math.max(0, emergencyCoolingFlash - delta * 1.8);
  }
  let changed = false;
  for (const id of Object.keys(abilityState)) {
    const state = abilityState[id];
    if (state.activeRemaining > 0) {
      state.activeRemaining = Math.max(0, state.activeRemaining - delta);
      changed = true;
    } else if (state.cooldownRemaining > 0) {
      state.cooldownRemaining = Math.max(0, state.cooldownRemaining - delta);
      changed = true;
    }
  }
  if (changed) updateAbilityHud();
}

function updateAbilityHud() {
  const bar = document.getElementById("ability-bar");
  if (!bar) return;
  const slots = bar.querySelectorAll(".ability-slot");
  for (const slot of slots) {
    const id = slot.dataset.ability;
    const config = ABILITY_CONFIG[id];
    const state = abilityState[id];
    if (!config || !state) continue;

    const timerEl = slot.querySelector(".ability-timer");
    const fillEl = slot.querySelector(".ability-cooldown-fill");

    if (state.activeRemaining > 0) {
      slot.dataset.state = "active";
      slot.disabled = true;
      if (timerEl) timerEl.textContent = `${state.activeRemaining.toFixed(1)}s`;
      if (fillEl) {
        const pct = Math.min(100, (state.activeRemaining / config.duration) * 100);
        fillEl.style.width = `${pct}%`;
      }
    } else if (state.cooldownRemaining > 0) {
      slot.dataset.state = "cooldown";
      slot.disabled = true;
      if (timerEl) timerEl.textContent = `${Math.ceil(state.cooldownRemaining)}s`;
      if (fillEl) {
        const pct = Math.min(100, (state.cooldownRemaining / config.cooldown) * 100);
        fillEl.style.width = `${pct}%`;
      }
    } else {
      delete slot.dataset.state;
      slot.disabled = false;
      if (timerEl) timerEl.textContent = "READY";
      if (fillEl) fillEl.style.width = "0%";
    }
  }
}

function drawEnergyVisionBeacon(ctx, x, y, width, height, timestamp) {
  if (!isAbilityActive("energyVision")) return;
  const pulse = 0.55 + 0.45 * Math.sin((timestamp || 0) * 0.008);
  ctx.save();
  ctx.strokeStyle = `rgba(111, 255, 233, ${0.45 + pulse * 0.45})`;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(x - 6, y - 6, width + 12, height + 12);
  ctx.setLineDash([]);
  ctx.fillStyle = `rgba(111, 255, 233, ${0.12 + pulse * 0.12})`;
  ctx.fillRect(x - 4, y - 4, width + 8, height + 8);
  ctx.restore();
}

const abilityBarEl = document.getElementById("ability-bar");
if (abilityBarEl) {
  abilityBarEl.addEventListener("click", (event) => {
    const slot = event.target.closest(".ability-slot");
    if (!slot || slot.disabled) return;
    activateAbility(slot.dataset.ability);
  });
}
