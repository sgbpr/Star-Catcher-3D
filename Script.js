 /**
     * STAR CATCHER 3D — v10.2.10
     * Self-Contained 3D Browser Game (Three.js r128 + Web Audio API)
     * Features: Starlight Overdrive, 3D Celestial Launchpads, Titan Boss Waves,
     * 12 Milestone Medals, Easy/Hard/Extreme Modes, VS Computer Bot, Dual Economy,
     * 4 Playable Catchers, 4 Orbiting 3D Pets, 10-15s Timed Powers, Custom Joystick & Camera.
     */
    const GAME_VERSION = 'v10.2.10';

    // =========================================================================
    // 1. PROCEDURAL PBR TEXTURES & WEB AUDIO SYNTHESIS
    // =========================================================================
    function createSkyGradientTexture(topHex = '#040613', midHex = '#1e1b4b', botHex = '#9d4edd') {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      const grad = ctx.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0.0, topHex);
      grad.addColorStop(0.48, midHex);
      grad.addColorStop(0.86, botHex);
      grad.addColorStop(1.0, '#17153b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 512);

      ctx.fillStyle = 'rgba(255, 237, 213, 0.08)';
      ctx.fillRect(0, 410, 64, 24);
      const tex = new THREE.CanvasTexture(canvas);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function createObservatoryMarbleMaps() {
      const size = 1024;
      const albedoCanvas = document.createElement('canvas');
      const bumpCanvas = document.createElement('canvas');
      const roughCanvas = document.createElement('canvas');
      albedoCanvas.width = bumpCanvas.width = roughCanvas.width = size;
      albedoCanvas.height = bumpCanvas.height = roughCanvas.height = size;

      const aCtx = albedoCanvas.getContext('2d');
      const bCtx = bumpCanvas.getContext('2d');
      const rCtx = roughCanvas.getContext('2d');

      aCtx.fillStyle = '#182236';
      aCtx.fillRect(0, 0, size, size);
      bCtx.fillStyle = '#808080';
      bCtx.fillRect(0, 0, size, size);
      rCtx.fillStyle = '#969696';
      rCtx.fillRect(0, 0, size, size);

      for (let i = 0; i < 6500; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const v = 22 + Math.floor(Math.random() * 28);
        aCtx.fillStyle = `rgb(${v}, ${v + 10}, ${v + 28})`;
        aCtx.fillRect(x, y, 3, 3);
        const bv = 115 + Math.floor(Math.random() * 26);
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.fillRect(x, y, 2, 2);
      }

      aCtx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      bCtx.strokeStyle = 'rgba(95, 95, 95, 0.35)';
      for (let v = 0; v < 28; v++) {
        let vx = Math.random() * size;
        let vy = Math.random() * size;
        aCtx.lineWidth = 1 + Math.random() * 2.5;
        bCtx.lineWidth = aCtx.lineWidth;
        aCtx.beginPath();
        bCtx.beginPath();
        aCtx.moveTo(vx, vy);
        bCtx.moveTo(vx, vy);
        for (let s = 0; s < 14; s++) {
          vx += (Math.random() - 0.5) * 90;
          vy += (Math.random() - 0.5) * 90;
          aCtx.lineTo(vx, vy);
          bCtx.lineTo(vx, vy);
        }
        aCtx.stroke();
        bCtx.stroke();
      }

      const cx = size / 2, cy = size / 2;
      [140, 270, 390, 478].forEach((r, idx) => {
        aCtx.strokeStyle = idx === 3 ? 'rgba(251, 191, 36, 0.65)' : 'rgba(251, 191, 36, 0.38)';
        aCtx.lineWidth = idx === 3 ? 6 : 4;
        aCtx.beginPath();
        aCtx.arc(cx, cy, r, 0, Math.PI * 2);
        aCtx.stroke();

        bCtx.strokeStyle = '#303030';
        bCtx.lineWidth = 5;
        bCtx.beginPath();
        bCtx.arc(cx, cy, r, 0, Math.PI * 2);
        bCtx.stroke();

        rCtx.strokeStyle = '#323232';
        rCtx.lineWidth = 6;
        rCtx.beginPath();
        rCtx.arc(cx, cy, r, 0, Math.PI * 2);
        rCtx.stroke();
      });

      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2;
        const inner = i % 3 === 0 ? 90 : 140;
        const outer = 478;
        aCtx.strokeStyle = i % 3 === 0 ? 'rgba(251, 191, 36, 0.34)' : 'rgba(148, 163, 184, 0.18)';
        aCtx.lineWidth = i % 3 === 0 ? 3 : 1.5;
        aCtx.beginPath();
        aCtx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
        aCtx.lineTo(cx + Math.cos(ang) * outer, cy + Math.sin(ang) * outer);
        aCtx.stroke();
      }

      aCtx.fillStyle = 'rgba(251, 191, 36, 0.35)';
      rCtx.fillStyle = '#282828';
      aCtx.beginPath();
      rCtx.beginPath();
      for (let i = 0; i < 16; i++) {
        const rad = i % 2 === 0 ? 115 : 42;
        const a = (i / 16) * Math.PI * 2;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (i === 0) { aCtx.moveTo(px, py); rCtx.moveTo(px, py); }
        else { aCtx.lineTo(px, py); rCtx.lineTo(px, py); }
      }
      aCtx.closePath();
      rCtx.closePath();
      aCtx.fill();
      rCtx.fill();

      const map = new THREE.CanvasTexture(albedoCanvas);
      map.encoding = THREE.sRGBEncoding;
      map.anisotropy = 4;
      const bumpMap = new THREE.CanvasTexture(bumpCanvas);
      const roughnessMap = new THREE.CanvasTexture(roughCanvas);
      return { map, bumpMap, roughnessMap };
    }

    function createWovenFabricMaps(baseHex, trimHex) {
      const size = 256;
      const aCanvas = document.createElement('canvas');
      const bCanvas = document.createElement('canvas');
      aCanvas.width = bCanvas.width = size;
      aCanvas.height = bCanvas.height = size;
      const aCtx = aCanvas.getContext('2d');
      const bCtx = bCanvas.getContext('2d');

      aCtx.fillStyle = baseHex;
      aCtx.fillRect(0, 0, size, size);
      bCtx.fillStyle = '#808080';
      bCtx.fillRect(0, 0, size, size);

      for (let y = 0; y < size; y += 4) {
        aCtx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
        aCtx.fillRect(0, y, size, 2);
        bCtx.fillStyle = y % 8 === 0 ? '#989898' : '#686868';
        bCtx.fillRect(0, y, size, 2);
      }
      for (let x = 0; x < size; x += 4) {
        aCtx.fillStyle = 'rgba(255,255,255,0.04)';
        aCtx.fillRect(x, 0, 1, size);
        bCtx.fillStyle = '#909090';
        bCtx.fillRect(x, 0, 1, size);
      }

      if (trimHex) {
        aCtx.fillStyle = trimHex;
        aCtx.fillRect(0, size - 36, size, 16);
        aCtx.fillStyle = 'rgba(0,0,0,0.28)';
        aCtx.fillRect(0, size - 38, size, 2);
        aCtx.fillRect(0, size - 20, size, 2);
        bCtx.fillStyle = '#b4b4b4';
        bCtx.fillRect(0, size - 36, size, 16);
      }

      const map = new THREE.CanvasTexture(aCanvas);
      map.encoding = THREE.sRGBEncoding;
      const bumpMap = new THREE.CanvasTexture(bCanvas);
      return { map, bumpMap };
    }

    function createLeatherMaps(baseHex = '#5c2d16') {
      const size = 256;
      const aCanvas = document.createElement('canvas');
      const bCanvas = document.createElement('canvas');
      aCanvas.width = bCanvas.width = size;
      aCanvas.height = bCanvas.height = size;
      const aCtx = aCanvas.getContext('2d');
      const bCtx = bCanvas.getContext('2d');

      aCtx.fillStyle = baseHex;
      aCtx.fillRect(0, 0, size, size);
      bCtx.fillStyle = '#808080';
      bCtx.fillRect(0, 0, size, size);

      for (let i = 0; i < 1800; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        aCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)';
        aCtx.fillRect(x, y, 2, 2);
        bCtx.fillStyle = Math.random() > 0.5 ? '#969696' : '#646464';
        bCtx.fillRect(x, y, 2, 2);
      }

      aCtx.fillStyle = '#fbbf24';
      for (let x = 8; x < size; x += 14) {
        aCtx.fillRect(x, 18, 7, 3);
        aCtx.fillRect(x, size - 21, 7, 3);
      }

      const map = new THREE.CanvasTexture(aCanvas);
      map.encoding = THREE.sRGBEncoding;
      const bumpMap = new THREE.CanvasTexture(bCanvas);
      return { map, bumpMap };
    }

    function createMeteorMagmaMaps() {
      const size = 256;
      const aCanvas = document.createElement('canvas');
      const eCanvas = document.createElement('canvas');
      const bCanvas = document.createElement('canvas');
      aCanvas.width = eCanvas.width = bCanvas.width = size;
      aCanvas.height = eCanvas.height = bCanvas.height = size;

      const aCtx = aCanvas.getContext('2d');
      const eCtx = eCanvas.getContext('2d');
      const bCtx = bCanvas.getContext('2d');

      aCtx.fillStyle = '#291518';
      aCtx.fillRect(0, 0, size, size);
      eCtx.fillStyle = '#000000';
      eCtx.fillRect(0, 0, size, size);
      bCtx.fillStyle = '#909090';
      bCtx.fillRect(0, 0, size, size);

      for (let i = 0; i < 70; i++) {
        const cx = Math.random() * size;
        const cy = Math.random() * size;
        const r = 4 + Math.random() * 14;
        aCtx.fillStyle = 'rgba(15, 7, 9, 0.6)';
        aCtx.beginPath();
        aCtx.arc(cx, cy, r, 0, Math.PI * 2);
        aCtx.fill();

        bCtx.fillStyle = '#383838';
        bCtx.beginPath();
        bCtx.arc(cx, cy, r, 0, Math.PI * 2);
        bCtx.fill();
      }

      for (let f = 0; f < 16; f++) {
        let fx = Math.random() * size;
        let fy = Math.random() * size;
        aCtx.strokeStyle = '#ff5722';
        eCtx.strokeStyle = '#ff3d00';
        bCtx.strokeStyle = '#202020';
        aCtx.lineWidth = eCtx.lineWidth = bCtx.lineWidth = 3;
        aCtx.beginPath(); eCtx.beginPath(); bCtx.beginPath();
        aCtx.moveTo(fx, fy); eCtx.moveTo(fx, fy); bCtx.moveTo(fx, fy);
        for (let s = 0; s < 8; s++) {
          fx += (Math.random() - 0.5) * 45;
          fy += (Math.random() - 0.5) * 45;
          aCtx.lineTo(fx, fy); eCtx.lineTo(fx, fy); bCtx.lineTo(fx, fy);
        }
        aCtx.stroke(); eCtx.stroke(); bCtx.stroke();
      }

      const map = new THREE.CanvasTexture(aCanvas);
      map.encoding = THREE.sRGBEncoding;
      const emissiveMap = new THREE.CanvasTexture(eCanvas);
      emissiveMap.encoding = THREE.sRGBEncoding;
      const bumpMap = new THREE.CanvasTexture(bCanvas);
      return { map, emissiveMap, bumpMap };
    }

    class CelestialSoundEngine {
      constructor() {
        this.ctx = null;
        this.muted = false;
        this.musicTimer = null;
        this.step = 0;
        this.isPlayingMusic = false;
      }

      init() {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      }

      toggleMute() {
        this.muted = !this.muted;
        if (this.muted) this.stopMusic();
        else if (gameState.status === 'PLAYING') this.startMusic();
        return this.muted;
      }

      playTone(freq, type = 'sine', duration = 0.2, volume = 0.13, delay = 0, slideTo = null) {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(volume, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      }

      playClick() { this.playTone(580, 'sine', 0.07, 0.1, 0, 820); }
      playJump() { this.playTone(270, 'sine', 0.17, 0.12, 0, 560); }
      playLaunchpad() {
        this.playTone(260, 'sine', 0.28, 0.15, 0, 1080);
        this.playTone(520, 'triangle', 0.26, 0.11, 0.04, 1560);
      }
      playDash() {
        this.playTone(420, 'triangle', 0.16, 0.14, 0, 960);
        this.playTone(680, 'sine', 0.18, 0.09, 0.03, 1280);
      }
      playStarCatch(combo = 1) {
        const b = Math.min(1.45, 1 + (combo - 1) * 0.03);
        this.playTone(660 * b, 'sine', 0.18, 0.14, 0, 990 * b);
        this.playTone(1320 * b, 'triangle', 0.14, 0.08, 0.04);
      }
      playCoinCatch() {
        this.playTone(987.77, 'triangle', 0.11, 0.13, 0);
        this.playTone(1318.51, 'triangle', 0.22, 0.13, 0.05);
      }
      playDiamondCatch() {
        [1046.5, 1318.5, 1567.98, 2093.0].forEach((f, i) => this.playTone(f, 'sine', 0.25, 0.14, i * 0.04));
      }
      playOverdrive() {
        [523.25, 659.25, 783.99, 1046.5, 1567.98].forEach((f, i) => this.playTone(f, 'sawtooth', 0.28, 0.11, i * 0.045));
      }
      playBossHorn() {
        this.playTone(110, 'sawtooth', 0.65, 0.16, 0, 72);
        this.playTone(146.83, 'triangle', 0.65, 0.14, 0.08, 98);
      }
      playPowerup() {
        [440, 554.37, 659.25, 880].forEach((f, i) => this.playTone(f, 'sine', 0.2, 0.13, i * 0.04));
      }
      playPurchase() {
        [659.25, 880, 1174.66, 1318.51].forEach((f, i) => this.playTone(f, 'sine', 0.18, 0.13, i * 0.04));
      }
      playLevelUp() {
        [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => this.playTone(f, 'triangle', 0.3, 0.15, i * 0.05));
      }
      playShieldBlock() { this.playTone(320, 'sine', 0.2, 0.15, 0, 740); }
      playHitHazard() {
        this.playTone(170, 'sawtooth', 0.3, 0.16, 0, 52);
        this.playTone(115, 'triangle', 0.34, 0.15, 0.03, 42);
      }
      playWheelTick() { this.playTone(720, 'triangle', 0.04, 0.08, 0, 480); }

      startMusic() {
        if (this.muted || this.isPlayingMusic) return;
        this.init();
        this.isPlayingMusic = true;
        this.step = 0;
        const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46, 493.88, 587.33, 783.99, 587.33, 523.25, 659.25, 1046.5, 783.99];
        const bass = [130.81, 0, 196.0, 0, 146.83, 0, 220.0, 0, 123.47, 0, 196.0, 0, 130.81, 0, 196.0, 0];
        this.musicTimer = window.setInterval(() => {
          if (this.muted || gameState.status !== 'PLAYING') return;
          const idx = this.step % melody.length;
          const mult = gameState.overdriveTimer > 0 ? 1.122 : 1.0;
          if (melody[idx] > 0) this.playTone(melody[idx] * mult, 'sine', 0.32, 0.03);
          if (bass[idx] > 0) this.playTone(bass[idx] * mult, 'triangle', 0.4, 0.035);
          this.step++;
        }, 300);
      }

      stopMusic() {
        this.isPlayingMusic = false;
        if (this.musicTimer !== null) {
          clearInterval(this.musicTimer);
          this.musicTimer = null;
        }
      }
    }

    const sound = new CelestialSoundEngine();

    // =========================================================================
    // 2. CATALOGS, PERSISTENT SAVE SYSTEM, QUESTS & 12 ACHIEVEMENT MEDALS
    // =========================================================================
    const SAVE_KEY = 'starCatcher3D_v10_2_10';
    const POWER_DURATION_BASE = 10.0;
    const POWER_DURATION_MAX_CAP = 15.0;
    const POWER_MAX_TIER = 5;

    const DIFFICULTY_MODES = {
      EASY: {
        id: 'EASY',
        label: 'Easy',
        badgeCls: 'text-emerald-300',
        surviveInterval: 5.0,
        surviveCoins: 1,
        speedMult: 0.85,
        hazardBase: 0.11,
        spawnRateMult: 1.15,
        diamondChance: 0.015,
        bossInterval: 60.0
      },
      HARD: {
        id: 'HARD',
        label: 'Hard',
        badgeCls: 'text-amber-300',
        surviveInterval: 5.0,
        surviveCoins: 5,
        speedMult: 1.24,
        hazardBase: 0.22,
        spawnRateMult: 0.84,
        diamondChance: 0.035,
        bossInterval: 45.0
      },
      EXTREME: {
        id: 'EXTREME',
        label: 'Extreme',
        badgeCls: 'text-rose-400',
        surviveInterval: 3.0,
        surviveCoins: 15,
        speedMult: 1.56,
        hazardBase: 0.31,
        spawnRateMult: 0.66,
        diamondChance: 0.065,
        bossInterval: 45.0
      }
    };

    const CATCHER_CATALOG = [
      { id: 'astra', name: 'Astra', role: 'Celestial Scout', currency: 'coins', cost: 0, scale: 1.0, speedBonus: 1.0, dashCdMult: 1.0, radiusBonus: 1.0, coinBonus: 1.0, diamondBonus: 0, extraHearts: 0, desc: 'Balanced star scout with explorer goggles and woven starlight scarf.' },
      { id: 'kairo', name: 'Kairo', role: 'Chrono Runner', currency: 'coins', cost: 450, scale: 0.96, speedBonus: 1.12, dashCdMult: 0.78, radiusBonus: 1.12, coinBonus: 1.05, diamondBonus: 0.01, extraHearts: 0, desc: '+12% move speed, +22% faster Dash recharge, +12% catch radius.' },
      { id: 'lyra', name: 'Lyra', role: 'Starweaver', currency: 'diamonds', cost: 20, scale: 0.98, speedBonus: 1.06, dashCdMult: 0.9, radiusBonus: 1.24, coinBonus: 1.20, diamondBonus: 0.02, extraHearts: 0, desc: '+20% Star Coins earned, +24% magnetic catch aura & +2% Gem odds.' },
      { id: 'orion', name: 'Orion', role: 'Astral Titan', currency: 'diamonds', cost: 45, scale: 1.12, speedBonus: 1.08, dashCdMult: 0.85, radiusBonus: 1.18, coinBonus: 1.15, diamondBonus: 0.035, extraHearts: 1, desc: '+1 Max Heart, +15% Coins, +3.5% Diamond crystal drop rate.' }
    ];

    const PET_CATALOG = [
      { id: 'none', name: 'Solo (No Pet)', icon: '✨', currency: 'coins', cost: 0, color: 0xffffff, desc: 'Fly solo through the observatory courtyard.' },
      { id: 'owl', name: 'Starlight Owl', icon: '🦉', currency: 'coins', cost: 0, color: 0xc084fc, desc: 'Starter winged celestial owl! Increases magnetic pull range by +25%.' },
      { id: 'pixie', name: 'Cosmic Pixie', icon: '🧚', currency: 'coins', cost: 350, color: 0x38bdf8, desc: 'Radiant star-spirit that grants +15% XP & +10% Dash speed!' },
      { id: 'fox', name: 'Ember Fox', icon: '🦊', currency: 'diamonds', cost: 22, color: 0xf97316, desc: '+15% Star Coins & +1 bonus Coin every survival cycle!' },
      { id: 'dragon', name: 'Crystal Dragon', icon: '🐉', currency: 'diamonds', cost: 55, color: 0x34d399, desc: 'Transmutes 1 meteor into a Gold Coin every 16s & auto-revives once!' }
    ];

    const BOOST_CATALOG = [
      { id: 'coinFever', keyNum: '1', rarity: 'Common', name: '2x Money Fever', icon: '🪙', singleCost: 75, packCost: 195, masteryCosts: [120, 240, 400, 620, 900], desc: 'Doubles all Star Coins earned while active (10s–15s max).' },
      { id: 'superMagnet', keyNum: '2', rarity: 'Common', name: 'Super Magnet', icon: '🧲', singleCost: 85, packCost: 220, masteryCosts: [130, 260, 430, 660, 950], desc: 'Pulls stars, coins & gems across the courtyard (10s–15s max).' },
      { id: 'starRush', keyNum: '3', rarity: 'Uncommon', name: 'Star Rush', icon: '🌠', singleCost: 120, packCost: 310, masteryCosts: [160, 320, 520, 780, 1100], desc: 'Dense shower of Stars & Coins with zero meteors (10s–15s max).' },
      { id: 'aegisShield', keyNum: '4', rarity: 'Uncommon', name: 'Aegis Shield', icon: '🛡️', singleCost: 110, packCost: 285, masteryCosts: [150, 300, 500, 750, 1050], desc: 'Timed barrier blocking all meteor hits (10s–15s max).' },
      { id: 'chronoSlow', keyNum: '5', rarity: 'RARE', name: 'Chrono Slow', icon: '⏳', singleCost: 450, packCost: 1180, masteryCosts: [280, 520, 840, 1250, 1750], desc: 'RARE: Slows falling sky objects & meteors by 45% (10s–15s max).' },
      { id: 'celestialNova', keyNum: '6', rarity: 'MYTHIC', name: 'Celestial Nova', icon: '☀️', singleCost: 750, packCost: 1950, masteryCosts: [380, 720, 1150, 1700, 2400], desc: 'MYTHIC: Auto-collects stars & turns meteors into coins (10s–15s max)!' }
    ];

    const UPGRADE_CATALOG = [
      { id: 'swiftBoots', name: 'Swift Boots & Dash Turbine', icon: '👢', maxLevel: 5, costs: [90, 190, 340, 540, 820], desc: '+7% move speed & +9% faster Dash recharge per tier.' },
      { id: 'magnetCore', name: 'Catch Radius Aura', icon: '✨', maxLevel: 5, costs: [110, 230, 400, 630, 940], desc: '+13% base catch radius around your catcher per tier.' },
      { id: 'luckyCharm', name: 'Lucky Coin Charm', icon: '🍀', maxLevel: 5, costs: [130, 270, 470, 740, 1100], desc: '+14% Star Coins earned on every catch per tier.' },
      { id: 'diamondFinder', name: 'Diamond Prospector', icon: '💎', maxLevel: 5, costs: [160, 330, 560, 880, 1300], desc: '+1.5% falling Diamond crystal spawn rate per tier.' },
      { id: 'survivalBoost', name: 'Survival Booster', icon: '⏱️', maxLevel: 5, costs: [140, 290, 500, 790, 1180], desc: '+1 extra Star Coin every survival timer cycle per tier.' },
      { id: 'heartCrystal', name: 'Heart Crystal', icon: '💖', maxLevel: 4, costs: [180, 390, 690, 1080], desc: 'Lv 1 & 3: +1 Max Heart. Lv 2 & 4: +25% Start Timed Shield chance.' }
    ];

    const SKIN_CATALOG = [
      { id: 'scout', name: 'Celestial Scout', cost: 0, badge: 'Cobalt & Crimson', tunicHex: '#1d4ed8', tunicTrim: '#fbbf24', scarfHex: '#e11d48', scarfTrim: '#fde047', hairColor: 0x3b1d14, goldColor: 0xfbbf24, lensColor: 0x38bdf8, lensEmissive: 0x0284c7 },
      { id: 'frost', name: 'Astral Frost', cost: 240, badge: 'Glacier & Silver', tunicHex: '#0284c7', tunicTrim: '#e0f2fe', scarfHex: '#38bdf8', scarfTrim: '#ffffff', hairColor: 0xe2e8f0, goldColor: 0xcbd5e1, lensColor: 0x67e8f9, lensEmissive: 0x06b6d4 },
      { id: 'monarch', name: 'Solar Monarch', cost: 480, badge: 'Ivory & Royal Gold', tunicHex: '#f8fafc', tunicTrim: '#f59e0b', scarfHex: '#f59e0b', scarfTrim: '#fef08a', hairColor: 0x92400e, goldColor: 0xfde047, lensColor: 0xfbbf24, lensEmissive: 0xd97706 },
      { id: 'nebula', name: 'Nebula Shadow', cost: 750, badge: 'Obsidian & Neon Cyan', tunicHex: '#3b0764', tunicTrim: '#22d3ee', scarfHex: '#9333ea', scarfTrim: '#22d3ee', hairColor: 0x1e1b4b, goldColor: 0x22d3ee, lensColor: 0xf472b6, lensEmissive: 0xdb2777 }
    ];

    const QUEST_CATALOG = [
      { id: 'q_stars50', title: 'Star Gatherer', desc: 'Catch 50 falling objects', statKey: 'totalStarsCaught', target: 50, coins: 150, diamonds: 3 },
      { id: 'q_stars250', title: 'Constellation Keeper', desc: 'Catch 250 falling objects', statKey: 'totalStarsCaught', target: 250, coins: 450, diamonds: 10 },
      { id: 'q_combo12', title: 'Rhythm Master', desc: 'Reach a 12-catch streak in a run', statKey: 'bestStreak', target: 12, coins: 220, diamonds: 5 },
      { id: 'q_diamonds5', title: 'Gem Collector', desc: 'Collect 5 Diamonds in runs', statKey: 'diamondsFound', target: 5, coins: 300, diamonds: 8 },
      { id: 'q_bot1', title: 'Rival Challenger', desc: 'Defeat a Computer Bot', statKey: 'botWins', target: 1, coins: 250, diamonds: 6 },
      { id: 'q_boss1', title: 'Titan Survivor', desc: 'Survive a Celestial Titan Boss Wave', statKey: 'bossWavesSurvived', target: 1, coins: 350, diamonds: 10 },
      { id: 'q_extreme30', title: 'Extreme Survivor', desc: 'Survive 30s in Extreme Mode', statKey: 'extremeSeconds', target: 30, coins: 500, diamonds: 15 },
      { id: 'q_boosts3', title: 'Arcane Tactician', desc: 'Activate 3 Powers from hotbar', statKey: 'boostsUsed', target: 3, coins: 200, diamonds: 4 }
    ];

    const MEDAL_CATALOG = [
      { id: 'm_first', icon: '⭐', title: 'First Catch', desc: 'Catch your very first falling star', statKey: 'totalStarsCaught', target: 1, coins: 60, diamonds: 2 },
      { id: 'm_500stars', icon: '🌟', title: 'Starlight Collector', desc: 'Catch 500 total celestial objects', statKey: 'totalStarsCaught', target: 500, coins: 600, diamonds: 12 },
      { id: 'm_overdrive1', icon: '🔥', title: 'Overdrive Ignition', desc: 'Trigger Starlight Overdrive once', statKey: 'overdrivesTriggered', target: 1, coins: 150, diamonds: 4 },
      { id: 'm_overdrive10', icon: '☀️', title: 'Overdrive Legend', desc: 'Trigger Starlight Overdrive 10 times', statKey: 'overdrivesTriggered', target: 10, coins: 750, diamonds: 20 },
      { id: 'm_launchpad', icon: '🌀', title: 'Sky Jumper', desc: 'Use Celestial Launchpads 10 times', statKey: 'launchpadsUsed', target: 10, coins: 200, diamonds: 5 },
      { id: 'm_combo20', icon: '⚡', title: 'Combo Virtuoso', desc: 'Achieve a 20-catch streak', statKey: 'bestStreak', target: 20, coins: 450, diamonds: 12 },
      { id: 'm_boss3', icon: '👾', title: 'Titan Vanquisher', desc: 'Survive 3 Celestial Titan Boss Waves', statKey: 'bossWavesSurvived', target: 3, coins: 800, diamonds: 22 },
      { id: 'm_bot5', icon: '🤖', title: 'Bot Slayer', desc: 'Defeat Computer Bots 5 times', statKey: 'botWins', target: 5, coins: 650, diamonds: 16 },
      { id: 'm_gems25', icon: '💎', title: 'Diamond Hoarder', desc: 'Collect 25 Diamonds during runs', statKey: 'diamondsFound', target: 25, coins: 900, diamonds: 25 },
      { id: 'm_extreme90', icon: '💀', title: 'Extreme Veteran', desc: 'Survive 90 total seconds in Extreme Mode', statKey: 'extremeSeconds', target: 90, coins: 1000, diamonds: 30 },
      { id: 'm_coins5000', icon: '🪙', title: 'Golden Treasurer', desc: 'Earn 5,000 lifetime Star Coins', statKey: 'lifetimeCoins', target: 5000, coins: 1200, diamonds: 25 },
      { id: 'm_runs15', icon: '🧭', title: 'Dedicated Explorer', desc: 'Complete 15 observatory runs', statKey: 'runsPlayed', target: 15, coins: 400, diamonds: 10 }
    ];

    const PFP_AVATARS = [
      { id: 'scout', label: 'Star Scout', bg: '#1e3a8a', accent: '#fbbf24', emoji: '🧭' },
      { id: 'fox', label: 'Ember Fox', bg: '#9a3412', accent: '#fdba74', emoji: '🦊' },
      { id: 'owl', label: 'Star Owl', bg: '#312e81', accent: '#a5b4fc', emoji: '🦉' },
      { id: 'lion', label: 'Solar Lion', bg: '#92400e', accent: '#fde047', emoji: '🦁' },
      { id: 'cat', label: 'Nebula Cat', bg: '#581c87', accent: '#f0abfc', emoji: '🐱' },
      { id: 'comet', label: 'Cyber Comet', bg: '#0e7490', accent: '#67e8f9', emoji: '☄️' },
      { id: 'dragon', label: 'Crystal Dragon', bg: '#065f46', accent: '#6ee7b7', emoji: '🐉' },
      { id: 'phoenix', label: 'Sun Phoenix', bg: '#7c2d12', accent: '#fb923c', emoji: '🔥' }
    ];

    const DAILY_REWARDS_SCHEDULE = [
      { day: 1, title: 'Day 1', coins: 100, diamonds: 2, boostId: null },
      { day: 2, title: 'Day 2', coins: 160, diamonds: 3, boostId: 'coinFever' },
      { day: 3, title: 'Day 3', coins: 240, diamonds: 5, boostId: 'aegisShield' },
      { day: 4, title: 'Day 4', coins: 350, diamonds: 7, boostId: 'superMagnet' },
      { day: 5, title: 'Day 5', coins: 500, diamonds: 10, boostId: 'starRush' },
      { day: 6, title: 'Day 6', coins: 700, diamonds: 15, boostId: 'chronoSlow' },
      { day: 7, title: 'Day 7 Mega', coins: 1200, diamonds: 25, boostId: 'celestialNova' }
    ];

    const RANK_TITLES = [
      { minLevel: 1, title: 'Starling' },
      { minLevel: 3, title: 'Sky Walker' },
      { minLevel: 6, title: 'Comet Rider' },
      { minLevel: 10, title: 'Nebula Warden' },
      { minLevel: 15, title: 'Celestial Legend' }
    ];

    function getRankForLevel(lvl) {
      let cur = RANK_TITLES[0].title;
      for (const r of RANK_TITLES) if (lvl >= r.minLevel) cur = r.title;
      return cur;
    }

    function getXpRequiredForLevel(lvl) {
      return 150 + (lvl - 1) * 90;
    }

    const DEFAULT_SAVE = {
      profile: { name: 'Astra', avatarId: 'scout' },
      coins: 0,
      diamonds: 5,
      bestScore: 0,
      level: 1,
      xp: 0,
      selectedDifficulty: 'EASY',
      botSettings: { enabled: false, difficulty: 'EASY', level: 1 },
      controls: { camMode: 'HIGH', joySize: 120, joyOpacity: 75, joySide: 'LEFT', joyColor: 'gold', showTouchOnPc: false },
      stats: {
        totalStarsCaught: 0, lifetimeCoins: 0, diamondsFound: 0, botWins: 0,
        bossWavesSurvived: 0, overdrivesTriggered: 0, launchpadsUsed: 0,
        runsPlayed: 0, bestStreak: 0, extremeSeconds: 0, boostsUsed: 0
      },
      claimedQuests: [],
      claimedMedals: [],
      daily: { streakDay: 1, lastClaimDate: '' },
      upgrades: { swiftBoots: 0, magnetCore: 0, luckyCharm: 0, diamondFinder: 0, survivalBoost: 0, heartCrystal: 0 },
      powerMastery: { coinFever: 0, superMagnet: 0, starRush: 0, aegisShield: 0, chronoSlow: 0, celestialNova: 0 },
      boosts: { coinFever: 1, superMagnet: 1, starRush: 0, aegisShield: 1, chronoSlow: 0, celestialNova: 0 },
      unlockedCatchers: ['astra'],
      equippedCatcher: 'astra',
      unlockedPets: ['none', 'owl'],
      equippedPet: 'owl',
      unlockedSkins: ['scout'],
      equippedSkin: 'scout'
    };

    function sanitizeSave(parsed) {
      const base = JSON.parse(JSON.stringify(DEFAULT_SAVE));
      if (!parsed || typeof parsed !== 'object') return base;
      if (parsed.profile) {
        base.profile.name = String(parsed.profile.name || 'Astra').trim().slice(0, 16) || 'Astra';
        if (PFP_AVATARS.some(a => a.id === parsed.profile.avatarId)) base.profile.avatarId = parsed.profile.avatarId;
      }
      base.coins = Math.max(0, Number(parsed.coins) || 0);
      base.diamonds = Math.max(0, Number(parsed.diamonds) || 0);
      base.bestScore = Math.max(0, Number(parsed.bestScore) || 0);
      base.level = Math.max(1, Number(parsed.level) || 1);
      base.xp = Math.max(0, Number(parsed.xp) || 0);
      if (DIFFICULTY_MODES[parsed.selectedDifficulty]) base.selectedDifficulty = parsed.selectedDifficulty;
      if (parsed.botSettings) {
        base.botSettings.enabled = Boolean(parsed.botSettings.enabled);
        if (DIFFICULTY_MODES[parsed.botSettings.difficulty]) base.botSettings.difficulty = parsed.botSettings.difficulty;
        base.botSettings.level = Math.min(10, Math.max(1, Number(parsed.botSettings.level) || 1));
      }
      if (parsed.controls) Object.assign(base.controls, parsed.controls);
      if (parsed.stats) Object.keys(base.stats).forEach(k => base.stats[k] = Math.max(0, Number(parsed.stats[k]) || 0));
      if (Array.isArray(parsed.claimedQuests)) base.claimedQuests = parsed.claimedQuests;
      if (Array.isArray(parsed.claimedMedals)) base.claimedMedals = parsed.claimedMedals;
      if (parsed.daily) {
        base.daily.streakDay = Math.min(7, Math.max(1, Number(parsed.daily.streakDay) || 1));
        base.daily.lastClaimDate = String(parsed.daily.lastClaimDate || '');
      }
      Object.keys(base.upgrades).forEach(k => {
        if (parsed.upgrades && parsed.upgrades[k] !== undefined) base.upgrades[k] = Math.max(0, Number(parsed.upgrades[k]) || 0);
      });
      Object.keys(base.powerMastery).forEach(k => {
        if (parsed.powerMastery && parsed.powerMastery[k] !== undefined) base.powerMastery[k] = Math.max(0, Math.min(POWER_MAX_TIER, Number(parsed.powerMastery[k]) || 0));
      });
      Object.keys(base.boosts).forEach(k => {
        if (parsed.boosts && parsed.boosts[k] !== undefined) base.boosts[k] = Math.max(0, Number(parsed.boosts[k]) || 0);
      });
      if (Array.isArray(parsed.unlockedCatchers)) base.unlockedCatchers = parsed.unlockedCatchers;
      if (base.unlockedCatchers.includes(parsed.equippedCatcher)) base.equippedCatcher = parsed.equippedCatcher;
      if (Array.isArray(parsed.unlockedPets)) base.unlockedPets = parsed.unlockedPets;
      if (base.unlockedPets.includes(parsed.equippedPet)) base.equippedPet = parsed.equippedPet;
      if (Array.isArray(parsed.unlockedSkins)) base.unlockedSkins = parsed.unlockedSkins;
      if (base.unlockedSkins.includes(parsed.equippedSkin)) base.equippedSkin = parsed.equippedSkin;
      return base;
    }

    let playerSave = (() => {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        return raw ? sanitizeSave(JSON.parse(raw)) : JSON.parse(JSON.stringify(DEFAULT_SAVE));
      } catch {
        return JSON.parse(JSON.stringify(DEFAULT_SAVE));
      }
    })();

    function persistSave() {
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(playerSave)); } catch {}
    }

    function getPowerDurationSeconds(powerId) {
      const tier = Math.max(0, Math.min(POWER_MAX_TIER, Number(playerSave.powerMastery[powerId]) || 0));
      return Math.min(POWER_DURATION_MAX_CAP, POWER_DURATION_BASE + tier * 1.0);
    }

    function formatLocalDateKey(d = new Date()) {
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    function canClaimDailyToday() {
      return playerSave.daily.lastClaimDate !== formatLocalDateKey();
    }

    // =========================================================================
    // 3. GAME STATE & COMPUTED PLAYER STATS
    // =========================================================================
    const ARENA_RADIUS = 10.6;
    const SPAWN_HEIGHT = 18.5;
    const GROUND_Y = 0.0;

    const gameState = {
      status: 'MENU',
      score: 0,
      botScore: 0,
      runCoins: 0,
      runDiamonds: 0,
      runXp: 0,
      lives: 3,
      maxLives: 3,
      dragonReviveAvailable: false,
      combo: 0,
      maxCombo: 1,
      comboTimer: 0,
      comboMaxDuration: 3.6,
      overdriveCharge: 0,
      overdriveTimer: 0,
      overdriveMaxDuration: 10.0,
      bossActive: false,
      bossTimer: 0,
      bossMaxDuration: 15.0,
      nextBossTimer: 45.0,
      bossSpawnPulse: 0,
      surviveTimer: 0,
      dragonTransmuteTimer: 16.0,
      skyEvent: null,
      nextSkyEventTimer: 24.0,
      activeBoosts: { coinFever: 0, superMagnet: 0, starRush: 0, aegisShield: 0, chronoSlow: 0, celestialNova: 0 },
      activeBoostMaxDurations: { coinFever: 10, superMagnet: 10, starRush: 10, aegisShield: 10, chronoSlow: 10, celestialNova: 10 },
      spawnTimer: 0.3,
      shakeTime: 0,
      shakeMagnitude: 0,
      elapsedTime: 0,
      activeStoreTab: 'upgrades',
      activeQmTab: 'quests',
      previousStatusBeforeModal: 'MENU'
    };

    const input = { left: false, right: false, up: false, down: false, joyX: 0, joyZ: 0, joyActive: false };

    function getEffectivePlayerStats() {
      const u = playerSave.upgrades;
      const catcher = CATCHER_CATALOG.find(c => c.id === playerSave.equippedCatcher) || CATCHER_CATALOG[0];
      const pet = PET_CATALOG.find(p => p.id === playerSave.equippedPet) || PET_CATALOG[1];

      const speedMult = (1 + (u.swiftBoots || 0) * 0.07) * catcher.speedBonus;
      const dashCdMult = Math.max(0.42, (1 - (u.swiftBoots || 0) * 0.09) * catcher.dashCdMult * (pet.id === 'pixie' ? 0.90 : 1.0));
      const radiusMult = (1 + (u.magnetCore || 0) * 0.13) * catcher.radiusBonus;
      const coinMult = (1 + (u.luckyCharm || 0) * 0.14) * catcher.coinBonus * (pet.id === 'fox' ? 1.15 : 1.0);
      const diamondBonusChance = (u.diamondFinder || 0) * 0.015 + catcher.diamondBonus;
      const extraSurviveCoins = (u.survivalBoost || 0) + (pet.id === 'fox' ? 1 : 0);
      const magnetRangeMult = pet.id === 'owl' ? 1.25 : 1.0;
      const xpMult = pet.id === 'pixie' ? 1.15 : 1.0;

      const hc = u.heartCrystal || 0;
      const maxLives = 3 + catcher.extraHearts + (hc >= 1 ? 1 : 0) + (hc >= 3 ? 1 : 0);
      const startShieldChance = (hc >= 2 ? 0.25 : 0) + (hc >= 4 ? 0.25 : 0);

      return {
        catcher, pet, speedMult, dashCdMult, radiusMult, coinMult,
        diamondBonusChance, extraSurviveCoins, magnetRangeMult, xpMult, maxLives, startShieldChance
      };
    }

    // =========================================================================
    // 4. THREE.JS WORLD, 3D LAUNCHPADS, BOSS TITAN CORE & SCULPTED CATCHERS
    // =========================================================================
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x16163a, 0.0102);

    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 240);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputEncoding = THREE.sRGBEncoding;
    document.getElementById('gameContainer').appendChild(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight(0xc7d2fe, 0x1b4332, 0.94);
    scene.add(hemiLight);

    const moonKeyLight = new THREE.DirectionalLight(0xfef3c7, 1.35);
    moonKeyLight.position.set(16, 28, 18);
    moonKeyLight.castShadow = true;
    moonKeyLight.shadow.mapSize.width = 1024;
    moonKeyLight.shadow.mapSize.height = 1024;
    const sb = 16;
    moonKeyLight.shadow.camera.left = -sb;
    moonKeyLight.shadow.camera.right = sb;
    moonKeyLight.shadow.camera.top = sb;
    moonKeyLight.shadow.camera.bottom = -sb;
    moonKeyLight.shadow.bias = -0.0005;
    scene.add(moonKeyLight);

    const rimFillLight = new THREE.DirectionalLight(0x38bdf8, 0.58);
    rimFillLight.position.set(-18, 14, -18);
    scene.add(rimFillLight);

    let skyDomeMat = null;
    const lanternFlames = [];
    const clouds3D = [];
    const fireflies = [];
    const launchpads = [];

    function buildWorld() {
      skyDomeMat = new THREE.MeshBasicMaterial({ map: createSkyGradientTexture(), side: THREE.BackSide, fog: false });
      scene.add(new THREE.Mesh(new THREE.SphereGeometry(130, 32, 24), skyDomeMat));

      const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(4.2, 24, 24), new THREE.MeshBasicMaterial({ color: 0xfef9c3, fog: false }));
      moonMesh.position.set(24, 30, -58);
      scene.add(moonMesh);

      const moonHalo = new THREE.Mesh(
        new THREE.RingGeometry(4.4, 7.2, 32),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.22, side: THREE.DoubleSide, fog: false })
      );
      moonHalo.position.copy(moonMesh.position);
      moonHalo.lookAt(0, 0, 0);
      scene.add(moonHalo);

      const starPos = new Float32Array(420 * 3);
      for (let i = 0; i < 420; i++) {
        const th = Math.random() * Math.PI * 2;
        const ph = Math.random() * Math.PI * 0.44;
        const r = 98 + Math.random() * 18;
        starPos[i * 3] = Math.sin(ph) * Math.cos(th) * r;
        starPos[i * 3 + 1] = Math.cos(ph) * r + 8;
        starPos[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * r;
      }
      const sGeo = new THREE.BufferGeometry();
      sGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      scene.add(new THREE.Points(sGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.58, fog: false })));

      const ridge = new THREE.Mesh(
        new THREE.CylinderGeometry(78, 88, 4, 48),
        new THREE.MeshStandardMaterial({ color: 0x133325, roughness: 0.92 })
      );
      ridge.position.y = -2.02;
      ridge.receiveShadow = true;
      scene.add(ridge);

      const marbleMaps = createObservatoryMarbleMaps();
      const courtyardMat = new THREE.MeshStandardMaterial({
        map: marbleMaps.map,
        bumpMap: marbleMaps.bumpMap,
        bumpScale: 0.04,
        roughnessMap: marbleMaps.roughnessMap,
        roughness: 0.72,
        metalness: 0.18
      });
      const courtyard = new THREE.Mesh(
        new THREE.CylinderGeometry(ARENA_RADIUS + 0.65, ARENA_RADIUS + 1.2, 0.75, 64),
        courtyardMat
      );
      courtyard.position.y = -0.375;
      courtyard.receiveShadow = true;
      scene.add(courtyard);

      const boundaryRing = new THREE.Mesh(
        new THREE.RingGeometry(ARENA_RADIUS - 0.12, ARENA_RADIUS + 0.16, 64).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
      );
      boundaryRing.position.y = 0.015;
      scene.add(boundaryRing);

      // 3D CELESTIAL LAUNCHPADS (East & West Courtyard Jump Pads)
      const padPositions = [{ x: -6.8, z: 0 }, { x: 6.8, z: 0 }];
      padPositions.forEach((p, idx) => {
        const padGroup = new THREE.Group();
        padGroup.position.set(p.x, 0.03, p.z);

        const baseRim = new THREE.Mesh(
          new THREE.CylinderGeometry(1.18, 1.32, 0.14, 28),
          new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.85 })
        );
        padGroup.add(baseRim);

        const energyDisc = new THREE.Mesh(
          new THREE.CylinderGeometry(0.95, 0.95, 0.16, 28),
          new THREE.MeshBasicMaterial({ color: 0x22d3ee })
        );
        padGroup.add(energyDisc);

        const holoRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.92, 0.045, 8, 28).rotateX(Math.PI / 2),
          new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.85 })
        );
        holoRing.position.y = 0.22;
        padGroup.add(holoRing);

        scene.add(padGroup);
        launchpads.push({ x: p.x, z: p.z, radius: 1.25, holoRing, cooldown: 0, phase: idx * Math.PI });
      });

      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x475569, bumpMap: marbleMaps.bumpMap, bumpScale: 0.03, roughness: 0.68 });
      const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.85 });

      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const px = Math.cos(ang) * (ARENA_RADIUS + 0.58);
        const pz = Math.sin(ang) * (ARENA_RADIUS + 0.58);

        const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.35, 1.2, 10), stoneMat);
        pedestal.position.set(px, 0.6, pz);
        pedestal.castShadow = true;
        pedestal.receiveShadow = true;
        scene.add(pedestal);

        const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.04, 8, 16).rotateX(Math.PI / 2), goldTrimMat);
        capRing.position.set(px, 1.18, pz);
        scene.add(capRing);

        if (i % 2 === 0) {
          const orb = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.26, 1),
            new THREE.MeshBasicMaterial({ color: i % 4 === 0 ? 0x38bdf8 : 0xfbbf24 })
          );
          orb.position.set(px, 1.52, pz);
          scene.add(orb);
          lanternFlames.push({ mesh: orb, baseY: 1.52, phase: i * 0.9 });
        }
      }

      const pineTrunkMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
      const pineLeafMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.8 });
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 + 0.15;
        const dist = 16.5 + (i % 3) * 4.5;
        const tree = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 2.2, 8), pineTrunkMat);
        trunk.position.y = 1.1;
        tree.add(trunk);
        [2.4, 3.6, 4.7].forEach((ly, idx) => {
          const cone = new THREE.Mesh(new THREE.ConeGeometry(1.65 - idx * 0.35, 2.1, 8), pineLeafMat);
          cone.position.y = ly;
          cone.castShadow = true;
          tree.add(cone);
        });
        tree.position.set(Math.cos(ang) * dist, 0, Math.sin(ang) * dist);
        tree.scale.setScalar(0.85 + (i % 3) * 0.25);
        scene.add(tree);
      }

      const cloudMat = new THREE.MeshStandardMaterial({ color: 0xc7d2fe, emissive: 0x3730a3, emissiveIntensity: 0.32, roughness: 0.9 });
      for (let i = 0; i < 6; i++) {
        const cloud = new THREE.Group();
        [{ x: 0, y: 0, z: 0, r: 1.6 }, { x: -1.4, y: -0.2, z: 0.2, r: 1.15 }, { x: 1.4, y: -0.2, z: -0.1, r: 1.2 }].forEach(p => {
          const m = new THREE.Mesh(new THREE.DodecahedronGeometry(p.r, 1), cloudMat);
          m.position.set(p.x, p.y, p.z);
          cloud.add(m);
        });
        cloud.position.set(-34 + i * 13, 18 + (i % 3) * 2.5, -24 - (i % 2) * 8);
        scene.add(cloud);
        clouds3D.push({ mesh: cloud, speed: 0.55 + (i % 3) * 0.2 });
      }

      const ffMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
      const ffGeo = new THREE.SphereGeometry(0.06, 6, 6);
      for (let i = 0; i < 24; i++) {
        const mesh = new THREE.Mesh(ffGeo, ffMat);
        scene.add(mesh);
        fireflies.push({
          mesh,
          baseX: (Math.random() - 0.5) * 24,
          baseY: 0.8 + Math.random() * 4.5,
          baseZ: (Math.random() - 0.5) * 24,
          phase: Math.random() * Math.PI * 2,
          speed: 0.8 + Math.random() * 0.9
        });
      }
    }
    buildWorld();

    // CELESTIAL TITAN BOSS CORE (Multi-Ringed Boss Entity hovering high during Boss Waves)
    const bossCoreGroup = new THREE.Group();
    const bossHeart = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.75, 1),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 1.1, roughness: 0.2, metalness: 0.5 })
    );
    const bossRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.7, 0.14, 12, 36),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.65, metalness: 0.85, roughness: 0.2 })
    );
    const bossRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.45, 0.11, 12, 36),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.75, metalness: 0.85, roughness: 0.2 })
    );
    bossCoreGroup.add(bossHeart, bossRing1, bossRing2);
    bossCoreGroup.position.set(0, 19.5, -2);
    bossCoreGroup.visible = false;
    scene.add(bossCoreGroup);

    // Sculpted Multi-Part 3D Character Rig
    function createArticulatedCatcherRig(isBot = false) {
      const root = new THREE.Group();
      const rig = new THREE.Group();
      root.add(rig);

      const shadowDisc = new THREE.Mesh(
        new THREE.CircleGeometry(0.62, 20).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0x020617, transparent: true, opacity: 0.42 })
      );
      shadowDisc.position.y = 0.02;
      root.add(shadowDisc);

      const tunicMaps = createWovenFabricMaps(isBot ? '#be123c' : '#1d4ed8', '#fbbf24');
      const scarfMaps = createWovenFabricMaps(isBot ? '#f43f5e' : '#e11d48', '#fde047');
      const leatherMaps = createLeatherMaps('#5c2d16');

      const skinMat = new THREE.MeshStandardMaterial({ color: isBot ? 0x94a3b8 : 0xf7c59f, roughness: 0.48 });
      const tunicMat = new THREE.MeshStandardMaterial({ map: tunicMaps.map, bumpMap: tunicMaps.bumpMap, bumpScale: 0.02, roughness: 0.68 });
      const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 });
      const leatherMat = new THREE.MeshStandardMaterial({ map: leatherMaps.map, bumpMap: leatherMaps.bumpMap, bumpScale: 0.03, roughness: 0.46 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.24, metalness: 0.88 });
      const hairMat = new THREE.MeshStandardMaterial({ color: isBot ? 0x0f172a : 0x3b1d14, roughness: 0.55 });
      const scarfMat = new THREE.MeshStandardMaterial({ map: scarfMaps.map, bumpMap: scarfMaps.bumpMap, bumpScale: 0.02, roughness: 0.65 });
      const lensMat = new THREE.MeshStandardMaterial({ color: isBot ? 0xf43f5e : 0x38bdf8, emissive: isBot ? 0xe11d48 : 0x0284c7, emissiveIntensity: 0.75, roughness: 0.15 });
      const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
      const eyePupilMat = new THREE.MeshStandardMaterial({ color: isBot ? 0xe11d48 : 0x1e3a8a, roughness: 0.15 });

      const hips = new THREE.Group();
      hips.position.y = 0.96;
      rig.add(hips);
      const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.34, 0.24, 18), pantsMat);
      pelvis.castShadow = true;
      hips.add(pelvis);

      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.1, 18), leatherMat);
      belt.position.y = 0.1;
      hips.add(belt);
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.06), goldMat);
      buckle.position.set(0, 0.1, 0.32);
      hips.add(buckle);

      const torso = new THREE.Group();
      torso.position.y = 0.12;
      hips.add(torso);
      const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.31, 0.66, 20), tunicMat);
      chest.position.y = 0.33;
      chest.castShadow = true;
      torso.add(chest);

      const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.22), leatherMat);
      backpack.position.set(0, 0.36, -0.34);
      backpack.castShadow = true;
      torso.add(backpack);

      const scarfCollar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.085, 12, 22), scarfMat);
      scarfCollar.rotation.x = Math.PI / 2;
      scarfCollar.position.y = 0.68;
      torso.add(scarfCollar);

      const scarfTailPivot = new THREE.Group();
      scarfTailPivot.position.set(-0.1, 0.64, -0.28);
      torso.add(scarfTailPivot);
      const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.58, 0.045), scarfMat);
      scarfTail.position.set(0, -0.26, -0.05);
      scarfTail.rotation.x = 0.35;
      scarfTailPivot.add(scarfTail);

      const headGroup = new THREE.Group();
      headGroup.position.y = 0.82;
      torso.add(headGroup);

      const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 20), skinMat);
      cranium.position.y = 0.28;
      cranium.castShadow = true;
      headGroup.add(cranium);

      const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.405, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
      hairCap.position.set(0, 0.31, -0.02);
      hairCap.rotation.x = -0.18;
      headGroup.add(hairCap);

      [-0.18, 0, 0.18].forEach((hx, idx) => {
        const lock = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 8), hairMat);
        lock.position.set(hx, 0.44 - Math.abs(idx - 1) * 0.03, 0.33);
        lock.rotation.x = 2.65;
        headGroup.add(lock);
      });

      const eyelids = [];
      [-0.13, 0.13].forEach(ex => {
        const eyeGroup = new THREE.Group();
        eyeGroup.position.set(ex, 0.26, 0.33);
        const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 12), eyeWhiteMat);
        sclera.scale.set(0.95, 1.15, 0.65);
        eyeGroup.add(sclera);

        const iris = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), eyePupilMat);
        iris.position.z = 0.028;
        eyeGroup.add(iris);

        const eyelid = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), skinMat);
        eyelid.scale.set(1.0, 0.1, 0.72);
        eyelid.position.y = 0.04;
        eyeGroup.add(eyelid);
        eyelids.push(eyelid);

        headGroup.add(eyeGroup);
      });

      const goggleStrap = new THREE.Mesh(new THREE.CylinderGeometry(0.395, 0.395, 0.08, 22), leatherMat);
      goggleStrap.position.set(0, 0.45, -0.01);
      goggleStrap.rotation.x = -0.15;
      headGroup.add(goggleStrap);

      [-0.14, 0.14].forEach(gx => {
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.09, 16), goldMat);
        rim.rotation.x = Math.PI / 2 - 0.2;
        rim.position.set(gx, 0.47, 0.33);
        headGroup.add(rim);

        const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.076, 0.095, 16), lensMat);
        glass.rotation.x = Math.PI / 2 - 0.2;
        glass.position.set(gx, 0.47, 0.335);
        headGroup.add(glass);
      });

      function makeLimb(x, y, isLeg) {
        const pivot = new THREE.Group();
        pivot.position.set(x, y, 0);
        const mesh = new THREE.Mesh(
          new THREE.CylinderGeometry(isLeg ? 0.11 : 0.082, isLeg ? 0.085 : 0.068, isLeg ? 0.72 : 0.58, 14),
          isLeg ? pantsMat : tunicMat
        );
        mesh.position.y = isLeg ? -0.36 : -0.29;
        mesh.castShadow = true;
        pivot.add(mesh);

        if (isLeg) {
          const boot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.3), leatherMat);
          boot.position.set(0, -0.78, 0.04);
          boot.castShadow = true;
          pivot.add(boot);
        } else {
          const glove = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), leatherMat);
          glove.position.set(0, -0.6, 0);
          pivot.add(glove);
        }
        return pivot;
      }

      const leftArm = makeLimb(-0.42, 0.56, false);
      const rightArm = makeLimb(0.42, 0.56, false);
      torso.add(leftArm, rightArm);

      const leftLeg = makeLimb(-0.17, -0.05, true);
      const rightLeg = makeLimb(0.17, -0.05, true);
      hips.add(leftLeg, rightLeg);

      const shieldSphere = new THREE.Mesh(
        new THREE.SphereGeometry(1.58, 28, 22),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28 })
      );
      shieldSphere.position.y = 1.25;
      shieldSphere.visible = false;
      root.add(shieldSphere);

      const magnetRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.58, 0.05, 10, 32).rotateX(Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78 })
      );
      magnetRing.position.y = 0.55;
      magnetRing.visible = false;
      root.add(magnetRing);

      return {
        root, rig, hips, torso, headGroup,
        leftArm, rightArm, leftLeg, rightLeg,
        scarfTailPivot, eyelids, shieldSphere, magnetRing,
        blinkTimer: 2.5,
        mats: { tunicMat, scarfMat, hairMat, goldMat, lensMat }
      };
    }

    const playerRig = createArticulatedCatcherRig(false);
    scene.add(playerRig.root);

    const botRig = createArticulatedCatcherRig(true);
    botRig.root.visible = false;
    scene.add(botRig.root);

    // Sculpted Floating 3D Pet Companion
    const petGroup = new THREE.Group();
    const petCoreMat = new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0x7e22ce, emissiveIntensity: 0.65, roughness: 0.22 });
    const petBodyMesh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), petCoreMat);
    const petWingGeo = new THREE.BoxGeometry(0.36, 0.05, 0.18);
    const petLeftWing = new THREE.Mesh(petWingGeo, petCoreMat);
    petLeftWing.position.set(-0.34, 0.04, 0);
    const petRightWing = new THREE.Mesh(petWingGeo, petCoreMat);
    petRightWing.position.set(0.34, 0.04, 0);
    const petHaloMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.032, 8, 24).rotateX(Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.85 })
    );
    petHaloMesh.position.y = 0.28;
    petGroup.add(petBodyMesh, petLeftWing, petRightWing, petHaloMesh);
    scene.add(petGroup);

    function applyPlayerAppearance() {
      const skin = SKIN_CATALOG.find(s => s.id === playerSave.equippedSkin) || SKIN_CATALOG[0];
      const catcher = CATCHER_CATALOG.find(c => c.id === playerSave.equippedCatcher) || CATCHER_CATALOG[0];

      if (playerRig.mats.tunicMat.map) playerRig.mats.tunicMat.map.dispose();
      if (playerRig.mats.tunicMat.bumpMap) playerRig.mats.tunicMat.bumpMap.dispose();
      const tMaps = createWovenFabricMaps(skin.tunicHex, skin.tunicTrim);
      playerRig.mats.tunicMat.map = tMaps.map;
      playerRig.mats.tunicMat.bumpMap = tMaps.bumpMap;
      playerRig.mats.tunicMat.needsUpdate = true;

      if (playerRig.mats.scarfMat.map) playerRig.mats.scarfMat.map.dispose();
      if (playerRig.mats.scarfMat.bumpMap) playerRig.mats.scarfMat.bumpMap.dispose();
      const sMaps = createWovenFabricMaps(skin.scarfHex, skin.scarfTrim);
      playerRig.mats.scarfMat.map = sMaps.map;
      playerRig.mats.scarfMat.bumpMap = sMaps.bumpMap;
      playerRig.mats.scarfMat.needsUpdate = true;

      playerRig.mats.hairMat.color.setHex(skin.hairColor);
      playerRig.mats.goldMat.color.setHex(skin.goldColor);
      playerRig.mats.lensMat.color.setHex(skin.lensColor);
      playerRig.mats.lensMat.emissive.setHex(skin.lensEmissive);

      playerRig.rig.scale.setScalar(catcher.scale || 1.0);

      const pet = PET_CATALOG.find(p => p.id === playerSave.equippedPet) || PET_CATALOG[1];
      if (pet.id === 'none') {
        petGroup.visible = false;
      } else {
        petGroup.visible = true;
        petCoreMat.color.setHex(pet.color);
        petCoreMat.emissive.setHex(pet.color);
      }
    }
    applyPlayerAppearance();

    const playerState = {
      x: 0, z: 0, y: GROUND_Y, vx: 0, vz: 0, vy: 0,
      isGrounded: true, coyoteTimer: 0, radius: 1.15, maxSpeed: 13.0,
      dashSpeed: 28.0, dashTimer: 0, dashCooldown: 0, dashMaxCooldown: 1.45,
      dashDirX: 0, dashDirZ: 1, facingAngle: 0, spinTimer: 0, squashX: 1, squashY: 1, gaitPhase: 0
    };

    const botState = {
      active: false, x: 3.5, z: -2.5, y: GROUND_Y, vx: 0, vz: 0, vy: 0,
      isGrounded: true, facingAngle: 0, gaitPhase: 0
    };

    // =========================================================================
    // 5. FALLING 3D OBJECTS, CRYSTALS, METEORS & PARTICLE EFFECTS
    // =========================================================================
    const fallingItems = [];
    const particles3D = [];
    const floatingPopups = [];

    function createStarGeo(outerR = 0.88, innerR = 0.42, depth = 0.26) {
      const shape = new THREE.Shape();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.08, bevelThickness: 0.08 });
      geo.center();
      return geo;
    }

    const starGeo = createStarGeo(0.88, 0.42, 0.26);
    const superStarGeo = createStarGeo(1.06, 0.5, 0.32);
    const coinGeo = new THREE.CylinderGeometry(0.75, 0.75, 0.2, 24).rotateX(Math.PI / 2);
    const diamondGeo = new THREE.OctahedronGeometry(0.78, 0);
    const meteorGeo = new THREE.IcosahedronGeometry(0.88, 1);
    const meteorMaps = createMeteorMagmaMaps();
    const particleGeo = new THREE.SphereGeometry(0.15, 8, 8);
    const targetRingGeo = new THREE.RingGeometry(0.45, 0.72, 24).rotateX(-Math.PI / 2);
    const beamGeo = new THREE.CylinderGeometry(0.06, 0.24, 1, 12, 1, true).translate(0, 0.5, 0);

    function createItemMesh(type) {
      const group = new THREE.Group();
      if (type === 'STAR') {
        group.add(new THREE.Mesh(starGeo, new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.52, roughness: 0.2, metalness: 0.35 })));
      } else if (type === 'COIN') {
        group.add(new THREE.Mesh(coinGeo, new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.4, roughness: 0.16, metalness: 0.88 })));
      } else if (type === 'DIAMOND') {
        const dMesh = new THREE.Mesh(diamondGeo, new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.78, roughness: 0.08, metalness: 0.35 }));
        dMesh.scale.set(0.85, 1.38, 0.85);
        group.add(dMesh);
      } else if (type === 'SUPER_STAR') {
        group.add(new THREE.Mesh(superStarGeo, new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xc084fc, emissiveIntensity: 0.72, roughness: 0.15, metalness: 0.4 })));
      } else if (type === 'SHIELD') {
        group.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.68 })));
      } else if (type === 'MAGNET') {
        group.add(new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.16, 10, 20), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.65 })));
      } else if (type === 'DOUBLE_MONEY') {
        group.add(new THREE.Mesh(coinGeo, new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.85, metalness: 0.9 })));
      } else if (type === 'CHRONO_SLOW') {
        group.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), new THREE.MeshStandardMaterial({ color: 0x818cf8, emissive: 0x4f46e5, emissiveIntensity: 0.75 })));
      } else if (type === 'CELESTIAL_NOVA') {
        group.add(new THREE.Mesh(superStarGeo, new THREE.MeshStandardMaterial({ color: 0xfb7185, emissive: 0xf43f5e, emissiveIntensity: 0.85 })));
      } else if (type === 'HAZARD') {
        group.add(new THREE.Mesh(meteorGeo, new THREE.MeshStandardMaterial({
          map: meteorMaps.map,
          emissiveMap: meteorMaps.emissiveMap,
          emissive: 0xff4500,
          emissiveIntensity: 1.15,
          bumpMap: meteorMaps.bumpMap,
          bumpScale: 0.08,
          roughness: 0.82
        })));
      }
      return group;
    }

    function disposeObj3D(obj) {
      if (!obj) return;
      scene.remove(obj);
      obj.traverse(ch => {
        if (ch.material) {
          if (Array.isArray(ch.material)) ch.material.forEach(m => m.dispose());
          else ch.material.dispose();
        }
      });
    }

    function clearDynamicObjects() {
      fallingItems.forEach(it => { disposeObj3D(it.mesh); disposeObj3D(it.targetRing); disposeObj3D(it.lightBeam); });
      fallingItems.length = 0;
      particles3D.forEach(p => disposeObj3D(p.mesh));
      particles3D.length = 0;
      document.getElementById('popupLayer').innerHTML = '';
      floatingPopups.length = 0;
    }

    function spawnBurst3D(pos, colors, count = 14, speedScale = 1) {
      for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(particleGeo, new THREE.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true, opacity: 1 }));
        mesh.position.copy(pos);
        scene.add(mesh);
        const th = Math.random() * Math.PI * 2;
        const ph = Math.random() * Math.PI;
        const spd = (3.5 + Math.random() * 6.0) * speedScale;
        particles3D.push({
          mesh,
          vx: Math.sin(ph) * Math.cos(th) * spd,
          vy: Math.abs(Math.cos(ph)) * spd + 2.0,
          vz: Math.sin(ph) * Math.sin(th) * spd,
          life: 0.45 + Math.random() * 0.3,
          maxLife: 0.75
        });
      }
    }

    function addPopup3D(worldPos, text, color) {
      const vec = worldPos.clone().project(camera);
      const sx = (vec.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-vec.y * 0.5 + 0.5) * window.innerHeight;
      const el = document.createElement('div');
      el.className = 'floating-popup text-base sm:text-xl';
      el.style.color = color;
      el.style.left = `${sx}px`;
      el.style.top = `${sy}px`;
      el.textContent = text;
      document.getElementById('popupLayer').appendChild(el);
      floatingPopups.push({ el, y: sy, vy: -68, life: 0.85, maxLife: 0.85 });
    }

    function spawnFallingObject(forcedType = null, forcedX = null, forcedZ = null) {
      const diff = DIFFICULTY_MODES[playerSave.selectedDifficulty] || DIFFICULTY_MODES.EASY;
      const stats = getEffectivePlayerStats();
      const isRush = gameState.activeBoosts.starRush > 0 || (gameState.skyEvent && gameState.skyEvent.id === 'GOLDEN_STARFALL');
      const isMeteorShower = gameState.skyEvent && gameState.skyEvent.id === 'METEOR_SHOWER';

      const angle = Math.random() * Math.PI * 2;
      const dist = Math.sqrt(Math.random()) * (ARENA_RADIUS - 0.9);
      const x = forcedX !== null ? forcedX : Math.cos(angle) * dist;
      const z = forcedZ !== null ? forcedZ : Math.sin(angle) * dist;

      const timeRamp = Math.min(0.10, gameState.elapsedTime * 0.0012);
      let hazardChance = isRush ? 0 : Math.min(0.42, diff.hazardBase + timeRamp + (isMeteorShower ? 0.12 : 0));
      const diamondChance = diff.diamondChance + stats.diamondBonusChance + (isMeteorShower ? 0.05 : 0);
      const superChance = 0.04;
      const powerChance = 0.075;
      const coinChance = 0.22;

      const roll = Math.random();
      let type = forcedType || 'STAR';
      if (!forcedType) {
        if (roll < hazardChance) type = 'HAZARD';
        else if (roll < hazardChance + diamondChance) type = 'DIAMOND';
        else if (roll < hazardChance + diamondChance + superChance) type = 'SUPER_STAR';
        else if (!isRush && roll < hazardChance + diamondChance + superChance + powerChance) {
          const pList = ['SHIELD', 'MAGNET', 'DOUBLE_MONEY', 'CHRONO_SLOW', 'CELESTIAL_NOVA'];
          const weights = [0.28, 0.28, 0.26, 0.11, 0.07];
          let r2 = Math.random(), acc = 0;
          type = 'SHIELD';
          for (let i = 0; i < pList.length; i++) {
            acc += weights[i];
            if (r2 <= acc) { type = pList[i]; break; }
          }
        } else if (roll < hazardChance + diamondChance + superChance + powerChance + coinChance || isRush) {
          type = 'COIN';
        }
      }

      let indColor = 0xfacc15;
      let baseSpeed = (5.6 + Math.random() * 1.8) * diff.speedMult;
      if (type === 'HAZARD') { indColor = 0xef4444; baseSpeed = (6.3 + Math.random() * 1.9) * diff.speedMult; }
      else if (type === 'DIAMOND') { indColor = 0x22d3ee; baseSpeed = (6.2 + Math.random() * 1.5) * diff.speedMult; }
      else if (type === 'SUPER_STAR') { indColor = 0xf472b6; }
      else if (type === 'COIN') { indColor = 0xfbbf24; }
      else if (['SHIELD', 'MAGNET', 'DOUBLE_MONEY', 'CHRONO_SLOW', 'CELESTIAL_NOVA'].includes(type)) { indColor = 0x38bdf8; }

      const mesh = createItemMesh(type);
      mesh.position.set(x, SPAWN_HEIGHT, z);
      scene.add(mesh);

      const targetRing = new THREE.Mesh(targetRingGeo, new THREE.MeshBasicMaterial({ color: indColor, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
      targetRing.position.set(x, 0.03, z);
      scene.add(targetRing);

      const lightBeam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: indColor, transparent: true, opacity: 0.11, depthWrite: false }));
      lightBeam.position.set(x, 0.03, z);
      lightBeam.scale.set(1, SPAWN_HEIGHT, 1);
      scene.add(lightBeam);

      fallingItems.push({
        type, mesh, targetRing, lightBeam, x, z, y: SPAWN_HEIGHT,
        radius: type === 'HAZARD' ? 0.80 : 0.96,
        vy: baseSpeed,
        rotY: (type === 'COIN' || type === 'DIAMOND' ? 4.2 : 2.5) * (Math.random() < 0.5 ? 1 : -1)
      });
    }

    // =========================================================================
    // 6. OVERDRIVE, BOSS WAVES, POWER-UPS, SKY EVENTS & LEVELING
    // =========================================================================
    function showAnnouncementBanner(sub, title, desc) {
      document.getElementById('eventBannerSub').textContent = sub;
      document.getElementById('eventBannerTitle').textContent = title;
      document.getElementById('eventBannerDesc').textContent = desc;
      const el = document.getElementById('eventBanner');
      el.classList.remove('hidden', 'animate-banner');
      void el.offsetWidth;
      el.classList.add('animate-banner');
    }

    function applySkyAtmosphereForCurrentState() {
      if (!skyDomeMat) return;
      if (skyDomeMat.map) skyDomeMat.map.dispose();
      if (gameState.overdriveTimer > 0) {
        skyDomeMat.map = createSkyGradientTexture('#1c1917', '#78350f', '#fbbf24');
      } else if (gameState.bossActive) {
        skyDomeMat.map = createSkyGradientTexture('#1f0510', '#4c0519', '#e11d48');
      } else if (gameState.skyEvent) {
        skyDomeMat.map = createSkyGradientTexture(gameState.skyEvent.top, gameState.skyEvent.mid, gameState.skyEvent.bot);
      } else {
        skyDomeMat.map = createSkyGradientTexture();
      }
      skyDomeMat.needsUpdate = true;
    }

    function triggerStarlightOverdrive() {
      gameState.overdriveCharge = 0;
      gameState.overdriveTimer = gameState.overdriveMaxDuration;
      playerSave.stats.overdrivesTriggered += 1;
      persistSave();
      sound.playOverdrive();
      applySkyAtmosphereForCurrentState();
      const pos = new THREE.Vector3(playerState.x, playerState.y + 1.5, playerState.z);
      spawnBurst3D(pos, [0xfde047, 0xf59e0b, 0xffffff], 28, 1.4);
      showAnnouncementBanner('🔥 100% FEVER IGNITED 🔥', 'STARLIGHT OVERDRIVE!', '10s of 2x Points, 2x Star Coins & Hyper Speed!');
    }

    function startBossWave() {
      gameState.bossActive = true;
      gameState.bossTimer = gameState.bossMaxDuration;
      gameState.bossSpawnPulse = 0.5;
      bossCoreGroup.visible = true;
      document.getElementById('hudBossBar').classList.remove('hidden');
      sound.playBossHorn();
      applySkyAtmosphereForCurrentState();
      showAnnouncementBanner('⚠️ TITAN ENCOUNTER ⚠️', 'CELESTIAL TITAN BOSS!', 'Survive 15s of Treasure & Meteor Rain for +💎 & +🪙!');
    }

    function completeBossWave() {
      gameState.bossActive = false;
      bossCoreGroup.visible = false;
      document.getElementById('hudBossBar').classList.add('hidden');
      applySkyAtmosphereForCurrentState();

      const diffMult = playerSave.selectedDifficulty === 'EXTREME' ? 3 : playerSave.selectedDifficulty === 'HARD' ? 2 : 1;
      const bonusCoins = 120 * diffMult;
      const bonusGems = 4 * diffMult;
      playerSave.coins += bonusCoins;
      playerSave.diamonds += bonusGems;
      playerSave.stats.bossWavesSurvived += 1;
      gameState.runCoins += bonusCoins;
      gameState.runDiamonds += bonusGems;
      grantPlayerXp(90 * diffMult);
      persistSave();
      sound.playLevelUp();
      spawnBurst3D(new THREE.Vector3(playerState.x, playerState.y + 1.6, playerState.z), [0x22d3ee, 0xfbbf24, 0xffffff], 26, 1.3);
      showAnnouncementBanner('🏆 TITAN SURVIVED 🏆', 'BOSS WAVE CLEARED!', `Bounty Claimed: +${bonusCoins} 🪙 & +${bonusGems} 💎!`);
      updateHUD();
    }

    function triggerRandomSkyEvent() {
      const events = [
        { id: 'AURORA_WAVE', title: 'AURORA WAVE 🌌', desc: 'Emerald twilight sky · 2x XP active!', top: '#042f2e', mid: '#1e1b4b', bot: '#059669' },
        { id: 'METEOR_SHOWER', title: 'METEOR SHOWER ☄️', desc: 'Watch out! Bonus 💎 Diamonds falling!', top: '#2a0808', mid: '#450a0a', bot: '#b91c1c' },
        { id: 'GOLDEN_STARFALL', title: 'GOLDEN STARFALL 🌟', desc: 'Zero meteors! Pure Star & Coin shower!', top: '#1e1b4b', mid: '#78350f', bot: '#f59e0b' }
      ];
      const ev = events[Math.floor(Math.random() * events.length)];
      gameState.skyEvent = { id: ev.id, title: ev.title, desc: ev.desc, timer: 14.0, maxTimer: 14.0, top: ev.top, mid: ev.mid, bot: ev.bot };
      applySkyAtmosphereForCurrentState();
      sound.playPowerup();
      showAnnouncementBanner('✨ DYNAMIC SKY EVENT ✨', ev.title, ev.desc);
    }

    function endSkyEvent() {
      gameState.skyEvent = null;
      applySkyAtmosphereForCurrentState();
    }

    function triggerTimedPower(powerId, showPopup = true) {
      const upgradedDur = getPowerDurationSeconds(powerId);
      const dur = Math.max(gameState.activeBoosts[powerId] || 0, upgradedDur);
      gameState.activeBoosts[powerId] = dur;
      gameState.activeBoostMaxDurations[powerId] = Math.max(gameState.activeBoostMaxDurations[powerId] || dur, dur);

      const pos = new THREE.Vector3(playerState.x, playerState.y + 1.2, playerState.z);
      if (powerId === 'aegisShield') playerRig.shieldSphere.visible = true;
      if (powerId === 'starRush') {
        for (let i = fallingItems.length - 1; i >= 0; i--) {
          if (fallingItems[i].type === 'HAZARD') {
            disposeObj3D(fallingItems[i].mesh);
            disposeObj3D(fallingItems[i].targetRing);
            disposeObj3D(fallingItems[i].lightBeam);
            fallingItems.splice(i, 1);
          }
        }
      }
      if (showPopup) {
        const meta = BOOST_CATALOG.find(b => b.id === powerId);
        addPopup3D(pos, `${meta ? meta.name.toUpperCase() : powerId} (${dur.toFixed(0)}s)`, '#38bdf8');
      }
      spawnBurst3D(pos, [0x38bdf8, 0xfde047, 0xffffff], 20, 1.2);
      updateHUD();
    }

    function activateHotbarBoost(boostId) {
      if (gameState.status !== 'PLAYING') return;
      const owned = playerSave.boosts[boostId] || 0;
      if (owned <= 0) return;
      playerSave.boosts[boostId] = owned - 1;
      playerSave.stats.boostsUsed += 1;
      persistSave();
      sound.playPowerup();
      triggerTimedPower(boostId, true);
    }

    function grantPlayerXp(baseXp) {
      const stats = getEffectivePlayerStats();
      const eventMult = gameState.skyEvent && gameState.skyEvent.id === 'AURORA_WAVE' ? 2.0 : 1.0;
      const gained = Math.round(baseXp * stats.xpMult * eventMult);
      playerSave.xp += gained;
      gameState.runXp += gained;

      let req = getXpRequiredForLevel(playerSave.level);
      while (playerSave.xp >= req) {
        playerSave.xp -= req;
        playerSave.level += 1;
        const bonusCoins = playerSave.level * 30;
        const bonusGems = 2;
        playerSave.coins += bonusCoins;
        playerSave.diamonds += bonusGems;
        gameState.runCoins += bonusCoins;
        gameState.runDiamonds += bonusGems;
        sound.playLevelUp();
        showAnnouncementBanner('👑 RANK UP 👑', `LEVEL ${playerSave.level} — ${getRankForLevel(playerSave.level).toUpperCase()}`, `+${bonusCoins} 🪙 & +${bonusGems} 💎!`);
        req = getXpRequiredForLevel(playerSave.level);
      }
    }

    function awardRunCoins(baseCoins) {
      const stats = getEffectivePlayerStats();
      const fever = (gameState.activeBoosts.coinFever > 0 ? 2 : 1) * (gameState.overdriveTimer > 0 ? 2 : 1);
      const earned = Math.max(1, Math.round(baseCoins * stats.coinMult * fever));
      playerSave.coins += earned;
      playerSave.stats.lifetimeCoins += earned;
      gameState.runCoins += earned;
      return earned;
    }

    function handlePlayerCatch(item) {
      const pos = new THREE.Vector3(item.x, item.y, item.z);
      const odMult = gameState.overdriveTimer > 0 ? 2 : 1;

      if (item.type !== 'HAZARD') {
        playerSave.stats.totalStarsCaught += 1;
        gameState.combo += 1;
        gameState.comboTimer = gameState.comboMaxDuration;
        if (gameState.combo > playerSave.stats.bestStreak) playerSave.stats.bestStreak = gameState.combo;
        playerState.squashX = 1.12;
        playerState.squashY = 0.9;

        if (gameState.overdriveTimer <= 0) {
          const chargeGain = item.type === 'DIAMOND' ? 24 : item.type === 'SUPER_STAR' ? 20 : item.type === 'COIN' ? 12 : 8;
          gameState.overdriveCharge = Math.min(100, gameState.overdriveCharge + chargeGain);
          if (gameState.overdriveCharge >= 100) {
            triggerStarlightOverdrive();
          }
        }
      }

      const mult = (gameState.combo >= 12 ? 4 : gameState.combo >= 7 ? 3 : gameState.combo >= 3 ? 2 : 1) * odMult;
      if (mult > gameState.maxCombo) gameState.maxCombo = mult;

      if (item.type === 'STAR') {
        const pts = 10 * mult;
        const c = awardRunCoins(1);
        gameState.score += pts;
        grantPlayerXp(7 + mult);
        sound.playStarCatch(gameState.combo);
        spawnBurst3D(pos, [0xfef08a, 0xfacc15, 0xffffff], 12, 0.9);
        addPopup3D(pos, `+${pts} · +${c}🪙`, '#fde047');
      } else if (item.type === 'COIN') {
        const pts = 25 * mult;
        const c = awardRunCoins(5);
        gameState.score += pts;
        grantPlayerXp(14 + mult);
        sound.playCoinCatch();
        spawnBurst3D(pos, [0xfde047, 0xf59e0b, 0xffffff], 15, 1.0);
        addPopup3D(pos, `+${pts} · +${c}🪙`, '#fbbf24');
      } else if (item.type === 'DIAMOND') {
        const pts = 75 * mult;
        gameState.score += pts;
        playerSave.diamonds += 1;
        playerSave.stats.diamondsFound += 1;
        gameState.runDiamonds += 1;
        grantPlayerXp(35);
        sound.playDiamondCatch();
        spawnBurst3D(pos, [0x22d3ee, 0x67e8f9, 0xffffff], 24, 1.3);
        addPopup3D(pos, `+${pts} · +1 💎`, '#22d3ee');
      } else if (item.type === 'SUPER_STAR') {
        const pts = 50 * mult;
        const c = awardRunCoins(12);
        gameState.score += pts;
        grantPlayerXp(28);
        sound.playPowerup();
        spawnBurst3D(pos, [0xf472b6, 0xc084fc, 0xfde047], 22, 1.2);
        if (gameState.lives < gameState.maxLives) {
          gameState.lives += 1;
          addPopup3D(pos, `+${c}🪙 & +1 ❤️`, '#f472b6');
        } else {
          addPopup3D(pos, `+${pts} · +${c}🪙`, '#e879f9');
        }
      } else if (item.type === 'SHIELD') {
        sound.playPowerup();
        triggerTimedPower('aegisShield', true);
      } else if (item.type === 'MAGNET') {
        sound.playPowerup();
        triggerTimedPower('superMagnet', true);
      } else if (item.type === 'DOUBLE_MONEY') {
        sound.playPowerup();
        triggerTimedPower('coinFever', true);
      } else if (item.type === 'CHRONO_SLOW') {
        sound.playPowerup();
        triggerTimedPower('chronoSlow', true);
      } else if (item.type === 'CELESTIAL_NOVA') {
        sound.playPowerup();
        triggerTimedPower('celestialNova', true);
      } else if (item.type === 'HAZARD') {
        if (gameState.activeBoosts.aegisShield > 0) {
          sound.playShieldBlock();
          spawnBurst3D(pos, [0x22d3ee, 0xffffff], 18, 1.1);
          addPopup3D(pos, `SHIELD BLOCKED 🛡️`, '#22d3ee');
          return;
        }

        gameState.combo = 0;
        gameState.lives -= 1;
        sound.playHitHazard();
        gameState.shakeTime = 0.34;
        gameState.shakeMagnitude = 0.48;
        playerState.squashX = 1.26;
        playerState.squashY = 0.76;
        spawnBurst3D(pos, [0xef4444, 0xf97316, 0xffffff], 22, 1.3);
        addPopup3D(pos, '-1 ❤️', '#fb7185');

        if (gameState.lives <= 0) {
          if (gameState.dragonReviveAvailable) {
            gameState.dragonReviveAvailable = false;
            gameState.lives = 2;
            sound.playLevelUp();
            triggerTimedPower('aegisShield', false);
            showAnnouncementBanner('🐉 CRYSTAL DRAGON 🐉', 'DRAGON REBIRTH!', 'Revived with 2 ❤️ & Aegis Shield!');
            updateHUD();
            return;
          }
          gameState.lives = 0;
          updateHUD();
          triggerGameOver();
          return;
        }
      }

      if (gameState.score > playerSave.bestScore) playerSave.bestScore = gameState.score;
      persistSave();
      updateHUD();
    }

    // =========================================================================
    // 7. HUD, STORE (WITH 1X & 3X PACKS), QUESTS, MEDALS & WHEEL UI
    // =========================================================================
    function getAvatarSvg(id) {
      const av = PFP_AVATARS.find(a => a.id === id) || PFP_AVATARS[0];
      return `<svg viewBox="0 0 80 80" class="w-full h-full block"><rect width="80" height="80" fill="${av.bg}"/><circle cx="20" cy="20" r="2" fill="#fff" opacity="0.7"/><circle cx="62" cy="24" r="2" fill="${av.accent}"/><text x="40" y="53" text-anchor="middle" font-size="38">${av.emoji}</text></svg>`;
    }

    function buildHotbarSlots() {
      const container = document.getElementById('boostHotbarInner');
      container.innerHTML = '';
      BOOST_CATALOG.forEach(b => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.boost = b.id;
        btn.className = 'btn-action relative w-11 h-12 sm:w-14 sm:h-14 rounded-xl bg-slate-900/85 border border-white/20 flex flex-col items-center justify-center text-white cursor-pointer overflow-hidden shrink-0';
        btn.innerHTML = `
          <span class="absolute top-0.5 left-1 text-[9px] font-extrabold text-slate-400 hidden sm:inline">${b.keyNum}</span>
          <span id="boostCount_${b.id}" class="absolute top-0.5 right-1 px-1 rounded bg-amber-400 text-slate-950 text-[9px] font-extrabold leading-tight">0</span>
          <span class="text-base sm:text-xl leading-none">${b.icon}</span>
          <span class="text-[8px] sm:text-[9px] font-extrabold text-slate-200 mt-0.5 truncate max-w-[46px]">${b.name.split(' ')[0]}</span>
          <div id="boostProgress_${b.id}" class="absolute bottom-0 left-0 h-1 bg-amber-400" style="width: 0%"></div>
        `;
        btn.addEventListener('click', () => activateHotbarBoost(b.id));
        container.appendChild(btn);
      });
    }
    buildHotbarSlots();

    function applyJoystickCustomization() {
      const c = playerSave.controls;
      const zone = document.getElementById('joystickZone');
      const knob = document.getElementById('joystickKnob');
      const mobileAct = document.getElementById('mobileActionBtns');
      const size = Number(c.joySize) || 120;
      const knobSize = Math.round(size * 0.42);

      zone.style.width = `${size}px`;
      zone.style.height = `${size}px`;
      zone.style.opacity = `${(Number(c.joyOpacity) || 75) / 100}`;
      zone.style.bottom = '82px';

      if (c.joySide === 'RIGHT') {
        zone.style.left = 'auto';
        zone.style.right = '16px';
        mobileAct.style.right = 'auto';
        mobileAct.style.left = '16px';
      } else {
        zone.style.right = 'auto';
        zone.style.left = '16px';
        mobileAct.style.left = 'auto';
        mobileAct.style.right = '16px';
      }

      knob.style.width = `${knobSize}px`;
      knob.style.height = `${knobSize}px`;
      knob.style.marginLeft = `${-knobSize / 2}px`;
      knob.style.marginTop = `${-knobSize / 2}px`;

      const grads = {
        gold: 'radial-gradient(circle at 35% 35%, #fef08a, #f59e0b)',
        cyan: 'radial-gradient(circle at 35% 35%, #a5f3fc, #06b6d4)',
        emerald: 'radial-gradient(circle at 35% 35%, #a7f3d0, #10b981)',
        rose: 'radial-gradient(circle at 35% 35%, #fecdd3, #f43f5e)'
      };
      knob.style.background = grads[c.joyColor] || grads.gold;
    }

    function updateHUD() {
      const stats = getEffectivePlayerStats();
      const diff = DIFFICULTY_MODES[playerSave.selectedDifficulty] || DIFFICULTY_MODES.EASY;

      document.getElementById('hudScore').textContent = gameState.score;
      document.getElementById('hudBotScore').textContent = gameState.botScore;
      document.getElementById('hudCoins').textContent = playerSave.coins;
      document.getElementById('hudDiamonds').textContent = playerSave.diamonds;

      document.getElementById('menuCoinBalance').textContent = playerSave.coins;
      document.getElementById('menuDiamondBalance').textContent = playerSave.diamonds;
      document.getElementById('menuBestScore').textContent = playerSave.bestScore;
      document.getElementById('menuLevelNum').textContent = playerSave.level;
      document.getElementById('menuRankTitle').textContent = getRankForLevel(playerSave.level);

      document.getElementById('storeCoinBalance').textContent = playerSave.coins;
      document.getElementById('storeDiamondBalance').textContent = playerSave.diamonds;

      document.getElementById('hudLevelNum').textContent = playerSave.level;
      document.getElementById('hudRankTitle').textContent = getRankForLevel(playerSave.level);
      document.getElementById('hudPetBadge').textContent = stats.pet.id === 'none' ? 'Solo' : `${stats.pet.icon} ${stats.pet.name.split(' ')[0]}`;
      const reqXp = getXpRequiredForLevel(playerSave.level);
      document.getElementById('hudXpBar').style.width = `${Math.min(100, Math.round((playerSave.xp / reqXp) * 100))}%`;

      // Overdrive HUD Meter
      const odCard = document.getElementById('hudOverdriveCard');
      const odLabel = document.getElementById('hudOverdriveLabel');
      const odPct = document.getElementById('hudOverdrivePct');
      const odBar = document.getElementById('hudOverdriveBar');
      if (gameState.overdriveTimer > 0) {
        odCard.classList.add('overdrive-active');
        odLabel.textContent = 'FEVER 2X!';
        odPct.textContent = `${gameState.overdriveTimer.toFixed(1)}s`;
        odBar.style.width = `${Math.min(100, (gameState.overdriveTimer / gameState.overdriveMaxDuration) * 100)}%`;
      } else {
        odCard.classList.remove('overdrive-active');
        odLabel.textContent = 'Overdrive';
        odPct.textContent = `${Math.round(gameState.overdriveCharge)}%`;
        odBar.style.width = `${Math.min(100, gameState.overdriveCharge)}%`;
      }

      const avHtml = getAvatarSvg(playerSave.profile.avatarId);
      document.getElementById('menuAvatarBadge').innerHTML = avHtml;
      document.getElementById('hudAvatarBadge').innerHTML = avHtml;
      document.getElementById('menuCatcherName').textContent = playerSave.profile.name;
      document.getElementById('hudCatcherName').textContent = playerSave.profile.name;

      const modeBadge = document.getElementById('hudModeBadge');
      modeBadge.textContent = diff.label;
      modeBadge.className = `text-[9px] font-extrabold uppercase mt-0.5 ${diff.badgeCls}`;

      document.getElementById('menuEquippedCatcher').textContent = stats.catcher.name;
      document.getElementById('menuEquippedPet').textContent = stats.pet.name;

      const camNames = { HIGH: 'High Overview', CLASSIC: 'Classic Arena', FOLLOW: 'Smooth Follow' };
      document.getElementById('btnMenuCam').textContent = camNames[playerSave.controls.camMode] || 'High Overview';
      document.getElementById('hudCamLabel').textContent = (camNames[playerSave.controls.camMode] || 'High').split(' ')[0];

      const hudLives = document.getElementById('hudLives');
      hudLives.innerHTML = '';
      for (let i = 0; i < gameState.maxLives; i++) {
        const s = document.createElement('span');
        s.className = `text-sm sm:text-base ${i < gameState.lives ? 'opacity-100' : 'opacity-25 grayscale'}`;
        s.textContent = '❤️';
        hudLives.appendChild(s);
      }

      BOOST_CATALOG.forEach(b => {
        const cEl = document.getElementById(`boostCount_${b.id}`);
        const pEl = document.getElementById(`boostProgress_${b.id}`);
        if (cEl) cEl.textContent = playerSave.boosts[b.id] || 0;
        if (pEl) {
          const rem = gameState.activeBoosts[b.id] || 0;
          const maxD = gameState.activeBoostMaxDurations[b.id] || getPowerDurationSeconds(b.id);
          pEl.style.width = `${Math.min(100, (rem / maxD) * 100)}%`;
        }
      });

      const hp = document.getElementById('hudPowerups');
      hp.innerHTML = '';
      BOOST_CATALOG.forEach(b => {
        const rem = gameState.activeBoosts[b.id] || 0;
        if (rem > 0) {
          const pill = document.createElement('div');
          pill.className = 'hud-glass rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-cyan-200 border-cyan-400/40';
          pill.textContent = `${b.icon} ${rem.toFixed(1)}s`;
          hp.appendChild(pill);
        }
      });

      const odMult = gameState.overdriveTimer > 0 ? 2 : 1;
      const mult = (gameState.combo >= 12 ? 4 : gameState.combo >= 7 ? 3 : gameState.combo >= 3 ? 2 : 1) * odMult;
      const cw = document.getElementById('hudComboWrap');
      if (mult > 1 && gameState.status === 'PLAYING') {
        cw.classList.remove('hidden');
        cw.classList.add('flex');
        document.getElementById('hudCombo').textContent = `x${mult} COMBO`;
      } else {
        cw.classList.add('hidden');
        cw.classList.remove('flex');
      }

      document.getElementById('dailyReadyDot').classList.toggle('hidden', !canClaimDailyToday());
      const anyQuestReady = QUEST_CATALOG.some(q => !playerSave.claimedQuests.includes(q.id) && (playerSave.stats[q.statKey] || 0) >= q.target);
      const anyMedalReady = MEDAL_CATALOG.some(m => !playerSave.claimedMedals.includes(m.id) && (playerSave.stats[m.statKey] || 0) >= m.target);
      document.getElementById('questsReadyDot').classList.toggle('hidden', !(anyQuestReady || anyMedalReady));
    }

    // Store Rendering (5 Tabs + 1x & 3x Packs)
    function renderStore(tab) {
      gameState.activeStoreTab = tab;
      document.getElementById('storeCoinBalance').textContent = playerSave.coins;
      document.getElementById('storeDiamondBalance').textContent = playerSave.diamonds;

      document.querySelectorAll('.store-tab-btn').forEach(btn => {
        const active = btn.dataset.storeTab === tab;
        btn.className = active
          ? 'store-tab-btn py-2 px-1 rounded-xl font-display text-[11px] sm:text-sm font-bold cursor-pointer bg-amber-400 text-slate-950'
          : 'store-tab-btn py-2 px-1 rounded-xl font-display text-[11px] sm:text-sm font-bold cursor-pointer text-slate-300 hover:text-white';
      });

      const box = document.getElementById('storeItemsContainer');
      box.innerHTML = '';

      if (tab === 'upgrades') {
        UPGRADE_CATALOG.forEach(u => {
          const lvl = playerSave.upgrades[u.id] || 0;
          const isMax = lvl >= u.maxLevel;
          const cost = isMax ? 0 : u.costs[lvl];
          const ok = !isMax && playerSave.coins >= cost;
          const card = document.createElement('div');
          card.className = 'p-3.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between gap-2';
          card.innerHTML = `
            <div>
              <div class="flex items-center gap-2">
                <span class="text-2xl">${u.icon}</span>
                <div>
                  <div class="font-display font-bold text-sm text-white">${u.name}</div>
                  <div class="text-[10px] font-extrabold text-amber-300">Tier ${lvl} / ${u.maxLevel}</div>
                </div>
              </div>
              <p class="mt-1.5 text-xs text-slate-300">${u.desc}</p>
            </div>
            <button type="button" data-buy-upg="${u.id}" ${isMax || !ok ? 'disabled' : ''}
              class="btn-action w-full py-2 rounded-xl font-display text-xs sm:text-sm font-bold ${
                isMax ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40' : ok ? 'bg-amber-400 text-slate-950 cursor-pointer' : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }">
              ${isMax ? 'MAXED ✓' : `Upgrade · 🪙 ${cost}`}
            </button>
          `;
          box.appendChild(card);
        });
      } else if (tab === 'powers') {
        BOOST_CATALOG.forEach(b => {
          const owned = playerSave.boosts[b.id] || 0;
          const dur = getPowerDurationSeconds(b.id);
          const mTier = playerSave.powerMastery[b.id] || 0;
          const mMax = mTier >= POWER_MAX_TIER;
          const mCost = mMax ? 0 : b.masteryCosts[mTier];
          const canBuy1 = playerSave.coins >= b.singleCost;
          const canBuy3 = playerSave.coins >= b.packCost;
          const canBuyDur = !mMax && playerSave.coins >= mCost;

          const card = document.createElement('div');
          card.className = 'p-3.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between gap-2';
          card.innerHTML = `
            <div>
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="text-2xl">${b.icon}</span>
                  <div>
                    <div class="font-display font-bold text-sm text-white">${b.name}</div>
                    <div class="text-[10px] font-extrabold text-cyan-300">Duration: ${dur.toFixed(0)}s / 15s Cap · Owned: ${owned}</div>
                  </div>
                </div>
              </div>
              <p class="mt-1.5 text-xs text-slate-300">${b.desc}</p>
            </div>
            <div class="grid grid-cols-3 gap-1.5">
              <button type="button" data-buy-boost="${b.id}" data-qty="1" ${!canBuy1 ? 'disabled' : ''}
                class="btn-action py-2 px-1.5 rounded-xl font-display text-[11px] font-bold ${canBuy1 ? 'bg-amber-400 text-slate-950 cursor-pointer' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}">
                +1 · 🪙${b.singleCost}
              </button>
              <button type="button" data-buy-boost="${b.id}" data-qty="3" ${!canBuy3 ? 'disabled' : ''}
                class="btn-action py-2 px-1.5 rounded-xl font-display text-[11px] font-bold ${canBuy3 ? 'bg-orange-400 text-slate-950 cursor-pointer' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}">
                3x · 🪙${b.packCost}
              </button>
              <button type="button" data-buy-dur="${b.id}" ${mMax || !canBuyDur ? 'disabled' : ''}
                class="btn-action py-2 px-1.5 rounded-xl font-display text-[11px] font-bold ${mMax ? 'bg-emerald-500/20 text-emerald-300' : canBuyDur ? 'bg-cyan-400 text-slate-950 cursor-pointer' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}">
                ${mMax ? '15s ✓' : `+1s · 🪙${mCost}`}
              </button>
            </div>
          `;
          box.appendChild(card);
        });
      } else if (tab === 'catchers') {
        CATCHER_CATALOG.forEach(c => {
          const unlocked = playerSave.unlockedCatchers.includes(c.id);
          const equipped = playerSave.equippedCatcher === c.id;
          const bal = c.currency === 'diamonds' ? playerSave.diamonds : playerSave.coins;
          const ok = bal >= c.cost;
          const icon = c.currency === 'diamonds' ? '💎' : '🪙';

          const card = document.createElement('div');
          card.className = `p-3.5 rounded-2xl border flex flex-col justify-between gap-2 ${equipped ? 'bg-amber-400/15 border-amber-400' : 'bg-white/5 border-white/10'}`;
          card.innerHTML = `
            <div>
              <div class="flex items-center justify-between">
                <div class="font-display font-bold text-base text-white">🦸 ${c.name}</div>
                <span class="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-white/10 text-amber-200">${c.role}</span>
              </div>
              <p class="mt-1.5 text-xs text-slate-300">${c.desc}</p>
            </div>
            <button type="button" data-catcher-act="${c.id}" ${!unlocked && !ok ? 'disabled' : ''}
              class="btn-action w-full py-2 rounded-xl font-display text-xs sm:text-sm font-bold ${
                equipped ? 'bg-emerald-400 text-slate-950' : unlocked ? 'bg-white/15 text-white cursor-pointer' : ok ? 'bg-gradient-to-r from-amber-400 to-cyan-400 text-slate-950 cursor-pointer' : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }">
              ${equipped ? 'ACTIVE CATCHER ✓' : unlocked ? 'SELECT CATCHER' : `Unlock · ${icon} ${c.cost}`}
            </button>
          `;
          box.appendChild(card);
        });
      } else if (tab === 'pets') {
        PET_CATALOG.forEach(p => {
          const unlocked = playerSave.unlockedPets.includes(p.id);
          const equipped = playerSave.equippedPet === p.id;
          const bal = p.currency === 'diamonds' ? playerSave.diamonds : playerSave.coins;
          const ok = bal >= p.cost;
          const icon = p.currency === 'diamonds' ? '💎' : '🪙';

          const card = document.createElement('div');
          card.className = `p-3.5 rounded-2xl border flex flex-col justify-between gap-2 ${equipped ? 'bg-fuchsia-500/20 border-fuchsia-400' : 'bg-white/5 border-white/10'}`;
          card.innerHTML = `
            <div>
              <div class="flex items-center gap-2">
                <span class="text-2xl">${p.icon}</span>
                <div class="font-display font-bold text-base text-white">${p.name}</div>
              </div>
              <p class="mt-1.5 text-xs text-slate-300">${p.desc}</p>
            </div>
            <button type="button" data-pet-act="${p.id}" ${!unlocked && !ok ? 'disabled' : ''}
              class="btn-action w-full py-2 rounded-xl font-display text-xs sm:text-sm font-bold ${
                equipped ? 'bg-emerald-400 text-slate-950' : unlocked ? 'bg-white/15 text-white cursor-pointer' : ok ? 'bg-gradient-to-r from-fuchsia-400 to-cyan-400 text-slate-950 cursor-pointer' : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }">
              ${equipped ? 'EQUIPPED PET ✓' : unlocked ? 'EQUIP PET' : `Adopt · ${icon} ${p.cost}`}
            </button>
          `;
          box.appendChild(card);
        });
      } else if (tab === 'skins') {
        SKIN_CATALOG.forEach(sk => {
          const unlocked = playerSave.unlockedSkins.includes(sk.id);
          const equipped = playerSave.equippedSkin === sk.id;
          const ok = playerSave.coins >= sk.cost;
          const card = document.createElement('div');
          card.className = `p-3.5 rounded-2xl border flex flex-col justify-between gap-2 ${equipped ? 'bg-amber-400/15 border-amber-400' : 'bg-white/5 border-white/10'}`;
          card.innerHTML = `
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl border border-white/25" style="background: linear-gradient(135deg, ${sk.tunicHex} 50%, ${sk.scarfHex} 50%);"></div>
              <div>
                <div class="font-display font-bold text-sm text-white">${sk.name}</div>
                <div class="text-[10px] font-bold text-amber-200">${sk.badge}</div>
              </div>
            </div>
            <button type="button" data-skin-act="${sk.id}" ${!unlocked && !ok ? 'disabled' : ''}
              class="btn-action w-full py-2 rounded-xl font-display text-xs sm:text-sm font-bold ${
                equipped ? 'bg-emerald-400 text-slate-950' : unlocked ? 'bg-white/15 text-white cursor-pointer' : ok ? 'bg-amber-400 text-slate-950 cursor-pointer' : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }">
              ${equipped ? 'EQUIPPED ✓' : unlocked ? 'EQUIP OUTFIT' : `Unlock · 🪙 ${sk.cost}`}
            </button>
          `;
          box.appendChild(card);
        });
      }
    }

    // Quests & 12 Milestone Medals Rendering
    function renderQuestsAndMedals(tab = gameState.activeQmTab) {
      gameState.activeQmTab = tab;
      document.querySelectorAll('.qm-tab-btn').forEach(btn => {
        const active = btn.dataset.qmTab === tab;
        btn.className = active
          ? 'qm-tab-btn py-2 rounded-xl font-display text-xs sm:text-sm font-bold bg-sky-400 text-slate-950 cursor-pointer'
          : 'qm-tab-btn py-2 rounded-xl font-display text-xs sm:text-sm font-bold text-slate-300 cursor-pointer';
      });

      const box = document.getElementById('questsListContainer');
      box.innerHTML = '';

      if (tab === 'quests') {
        QUEST_CATALOG.forEach(q => {
          const cur = playerSave.stats[q.statKey] || 0;
          const claimed = playerSave.claimedQuests.includes(q.id);
          const ready = !claimed && cur >= q.target;
          const pct = Math.min(100, Math.round((cur / q.target) * 100));

          const card = document.createElement('div');
          card.className = `p-3.5 rounded-2xl border flex flex-col justify-between gap-2 ${ready ? 'bg-emerald-500/15 border-emerald-400' : 'bg-white/5 border-white/10'}`;
          card.innerHTML = `
            <div>
              <div class="flex justify-between items-center">
                <span class="font-display font-bold text-sm text-white">${q.title}</span>
                <span class="text-xs font-extrabold text-amber-300">+${q.coins}🪙 +${q.diamonds}💎</span>
              </div>
              <p class="text-xs text-slate-300 mt-1">${q.desc}</p>
              <div class="mt-2 w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div class="h-full bg-gradient-to-r from-sky-400 to-emerald-400" style="width: ${pct}%"></div>
              </div>
              <div class="text-[10px] font-bold text-slate-400 mt-1">${Math.min(cur, q.target)} / ${q.target}</div>
            </div>
            <button type="button" data-claim-quest="${q.id}" ${!ready ? 'disabled' : ''}
              class="btn-action w-full py-2 rounded-xl font-display text-xs font-bold ${
                claimed ? 'bg-slate-800 text-emerald-400' : ready ? 'bg-emerald-400 text-slate-950 cursor-pointer' : 'bg-slate-800/70 text-slate-500 cursor-not-allowed'
              }">
              ${claimed ? 'CLAIMED ✓' : ready ? 'CLAIM REWARD ✨' : 'IN PROGRESS'}
            </button>
          `;
          box.appendChild(card);
        });
      } else {
        MEDAL_CATALOG.forEach(m => {
          const cur = playerSave.stats[m.statKey] || 0;
          const claimed = playerSave.claimedMedals.includes(m.id);
          const ready = !claimed && cur >= m.target;
          const pct = Math.min(100, Math.round((cur / m.target) * 100));

          const card = document.createElement('div');
          card.className = `p-3.5 rounded-2xl border flex flex-col justify-between gap-2 ${claimed ? 'bg-amber-400/10 border-amber-400/40' : ready ? 'bg-emerald-500/15 border-emerald-400' : 'bg-white/5 border-white/10'}`;
          card.innerHTML = `
            <div>
              <div class="flex justify-between items-center">
                <div class="flex items-center gap-2">
                  <span class="text-xl">${m.icon}</span>
                  <span class="font-display font-bold text-sm text-white">${m.title}</span>
                </div>
                <span class="text-xs font-extrabold text-amber-300">+${m.coins}🪙 +${m.diamonds}💎</span>
              </div>
              <p class="text-xs text-slate-300 mt-1">${m.desc}</p>
              <div class="mt-2 w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div class="h-full bg-gradient-to-r from-amber-400 to-cyan-400" style="width: ${pct}%"></div>
              </div>
              <div class="text-[10px] font-bold text-slate-400 mt-1">${Math.min(Math.floor(cur), m.target)} / ${m.target}</div>
            </div>
            <button type="button" data-claim-medal="${m.id}" ${!ready ? 'disabled' : ''}
              class="btn-action w-full py-2 rounded-xl font-display text-xs font-bold ${
                claimed ? 'bg-amber-400/20 text-amber-300' : ready ? 'bg-emerald-400 text-slate-950 cursor-pointer' : 'bg-slate-800/70 text-slate-500 cursor-not-allowed'
              }">
              ${claimed ? 'MEDAL UNLOCKED 🏅' : ready ? 'CLAIM MEDAL 🏅' : 'LOCKED'}
            </button>
          `;
          box.appendChild(card);
        });
      }
    }

    // Lucky Spin Wheel
    const WHEEL_SLICES = [
      { label: '+150 🪙', color: '#f59e0b', type: 'coins', val: 150 },
      { label: '+5 💎', color: '#06b6d4', type: 'diamonds', val: 5 },
      { label: '+300 🪙', color: '#d97706', type: 'coins', val: 300 },
      { label: 'Shield 🛡️', color: '#3b82f6', type: 'boost', val: 'aegisShield' },
      { label: '+15 💎', color: '#0891b2', type: 'diamonds', val: 15 },
      { label: '+650 🪙', color: '#ea580c', type: 'coins', val: 650 },
      { label: 'Nova ☀️', color: '#e11d48', type: 'boost', val: 'celestialNova' },
      { label: '+30 💎', color: '#7c3aed', type: 'diamonds', val: 30 }
    ];
    let wheelAngle = 0;
    let isWheelSpinning = false;

    function drawLuckyWheel() {
      const canvas = document.getElementById('wheelCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const cx = 130, cy = 130, r = 126;
      ctx.clearRect(0, 0, 260, 260);
      const sliceArc = (Math.PI * 2) / WHEEL_SLICES.length;

      WHEEL_SLICES.forEach((s, i) => {
        const start = wheelAngle + i * sliceArc;
        const end = start + sliceArc;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, start, end);
        ctx.closePath();
        ctx.fillStyle = s.color;
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(start + sliceArc / 2);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(s.label, r - 12, 4);
        ctx.restore();
      });

      ctx.beginPath();
      ctx.arc(cx, cy, 20, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    drawLuckyWheel();

    function spinLuckyWheel(useDiamonds) {
      if (isWheelSpinning) return;
      if (useDiamonds) {
        if (playerSave.diamonds < 6) {
          document.getElementById('wheelResultText').textContent = 'Not enough Diamonds (need 6 💎)!';
          return;
        }
        playerSave.diamonds -= 6;
      } else {
        if (playerSave.coins < 120) {
          document.getElementById('wheelResultText').textContent = 'Not enough Star Coins (need 120 🪙)!';
          return;
        }
        playerSave.coins -= 120;
      }
      persistSave();
      updateHUD();

      isWheelSpinning = true;
      document.getElementById('wheelResultText').textContent = 'Spinning the stars... ✨';
      let speed = 0.42 + Math.random() * 0.18;
      let lastTickIdx = -1;

      function stepWheel() {
        wheelAngle = (wheelAngle + speed) % (Math.PI * 2);
        speed *= 0.985;
        drawLuckyWheel();

        const sliceArc = (Math.PI * 2) / WHEEL_SLICES.length;
        const pointerAng = (Math.PI * 1.5 - wheelAngle + Math.PI * 4) % (Math.PI * 2);
        const idx = Math.floor(pointerAng / sliceArc) % WHEEL_SLICES.length;
        if (idx !== lastTickIdx) {
          lastTickIdx = idx;
          sound.playWheelTick();
        }

        if (speed > 0.003) {
          requestAnimationFrame(stepWheel);
        } else {
          isWheelSpinning = false;
          const prize = WHEEL_SLICES[idx];
          const mult = useDiamonds ? 2 : 1;
          if (prize.type === 'coins') {
            const won = prize.val * mult;
            playerSave.coins += won;
            document.getElementById('wheelResultText').textContent = `🎉 Won +${won} Star Coins!`;
          } else if (prize.type === 'diamonds') {
            const won = prize.val * mult;
            playerSave.diamonds += won;
            document.getElementById('wheelResultText').textContent = `💎 Won +${won} Diamonds!`;
          } else {
            playerSave.boosts[prize.val] = (playerSave.boosts[prize.val] || 0) + mult;
            document.getElementById('wheelResultText').textContent = `⚡ Won +${mult} ${prize.label}!`;
          }
          sound.playPurchase();
          persistSave();
          updateHUD();
        }
      }
      requestAnimationFrame(stepWheel);
    }

    // =========================================================================
    // 8. MENU & MODAL EVENT WIRING
    // =========================================================================
    function syncMenuConfigUI() {
      document.querySelectorAll('.diff-btn').forEach(btn => {
        const active = btn.dataset.diff === playerSave.selectedDifficulty;
        btn.className = active
          ? 'diff-btn p-2.5 rounded-2xl border-2 text-left transition-all cursor-pointer bg-amber-400/20 border-amber-400'
          : 'diff-btn p-2.5 rounded-2xl border-2 text-left transition-all cursor-pointer bg-white/5 border-white/15';
      });

      const botOn = playerSave.botSettings.enabled;
      const btnBot = document.getElementById('btnToggleBot');
      btnBot.textContent = botOn ? 'ON 🤖' : 'OFF';
      btnBot.className = botOn
        ? 'btn-action px-3.5 py-1.5 rounded-xl font-display text-xs font-bold bg-rose-500 text-white cursor-pointer'
        : 'btn-action px-3.5 py-1.5 rounded-xl font-display text-xs font-bold bg-slate-800 border border-white/20 text-slate-300 cursor-pointer';
      document.getElementById('botConfigPanel').classList.toggle('hidden', !botOn);

      document.querySelectorAll('.bot-diff-btn').forEach(btn => {
        const active = btn.dataset.botDiff === playerSave.botSettings.difficulty;
        btn.className = active
          ? 'bot-diff-btn py-1 rounded-lg text-[11px] font-bold bg-rose-500 text-white cursor-pointer'
          : 'bot-diff-btn py-1 rounded-lg text-[11px] font-bold bg-white/5 border border-white/15 text-slate-300 cursor-pointer';
      });

      const bLvl = playerSave.botSettings.level;
      document.getElementById('botLevelDisplay').textContent = bLvl;
      document.getElementById('sliderBotLevel').value = bLvl;
      const diffMult = playerSave.botSettings.difficulty === 'EXTREME' ? 3 : playerSave.botSettings.difficulty === 'HARD' ? 2 : 1;
      document.getElementById('botRewardPreview').textContent = `Win: +${(40 + bLvl * 20) * diffMult}🪙 +${bLvl * diffMult}💎`;
    }
    syncMenuConfigUI();

    document.querySelectorAll('.diff-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        playerSave.selectedDifficulty = btn.dataset.diff;
        persistSave();
        syncMenuConfigUI();
        updateHUD();
      });
    });

    document.getElementById('btnToggleBot').addEventListener('click', () => {
      sound.playClick();
      playerSave.botSettings.enabled = !playerSave.botSettings.enabled;
      persistSave();
      syncMenuConfigUI();
    });

    document.querySelectorAll('.bot-diff-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        playerSave.botSettings.difficulty = btn.dataset.botDiff;
        persistSave();
        syncMenuConfigUI();
      });
    });

    document.getElementById('sliderBotLevel').addEventListener('input', (e) => {
      playerSave.botSettings.level = Number(e.target.value);
      persistSave();
      syncMenuConfigUI();
    });

    function cycleCameraView() {
      sound.playClick();
      const order = ['HIGH', 'CLASSIC', 'FOLLOW'];
      const next = order[(order.indexOf(playerSave.controls.camMode) + 1) % order.length];
      playerSave.controls.camMode = next;
      persistSave();
      updateHUD();
    }
    document.getElementById('btnCamToggle').addEventListener('click', cycleCameraView);
    document.getElementById('btnMenuCam').addEventListener('click', cycleCameraView);

    // Changelog Modal
    document.getElementById('btnOpenChangelog').addEventListener('click', () => {
      sound.playClick();
      document.getElementById('startOverlay').classList.add('hidden');
      document.getElementById('changelogOverlay').classList.remove('hidden');
    });
    const closeChangelog = () => {
      sound.playClick();
      document.getElementById('changelogOverlay').classList.add('hidden');
      document.getElementById('startOverlay').classList.remove('hidden');
    };
    document.getElementById('btnCloseChangelog').addEventListener('click', closeChangelog);
    document.getElementById('btnDoneChangelog').addEventListener('click', closeChangelog);

    // Store Events
    document.getElementById('btnOpenStoreMenu').addEventListener('click', () => {
      sound.playClick();
      gameState.previousStatusBeforeModal = 'MENU';
      document.getElementById('startOverlay').classList.add('hidden');
      document.getElementById('storeOverlay').classList.remove('hidden');
      renderStore(gameState.activeStoreTab);
    });
    document.getElementById('btnOpenStoreGameOver').addEventListener('click', () => {
      sound.playClick();
      gameState.previousStatusBeforeModal = 'GAMEOVER';
      document.getElementById('gameOverOverlay').classList.add('hidden');
      document.getElementById('storeOverlay').classList.remove('hidden');
      renderStore(gameState.activeStoreTab);
    });
    document.getElementById('btnCloseStore').addEventListener('click', () => {
      sound.playClick();
      document.getElementById('storeOverlay').classList.add('hidden');
      document.getElementById(gameState.previousStatusBeforeModal === 'GAMEOVER' ? 'gameOverOverlay' : 'startOverlay').classList.remove('hidden');
      updateHUD();
    });
    document.querySelectorAll('.store-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => { sound.playClick(); renderStore(btn.dataset.storeTab); });
    });

    document.getElementById('storeItemsContainer').addEventListener('click', (e) => {
      const upgBtn = e.target.closest('[data-buy-upg]');
      if (upgBtn) {
        const u = UPGRADE_CATALOG.find(x => x.id === upgBtn.dataset.buyUpg);
        const lvl = playerSave.upgrades[u.id] || 0;
        if (u && lvl < u.maxLevel && playerSave.coins >= u.costs[lvl]) {
          playerSave.coins -= u.costs[lvl];
          playerSave.upgrades[u.id] = lvl + 1;
          persistSave();
          sound.playPurchase();
          renderStore('upgrades');
          updateHUD();
        }
        return;
      }

      const bstBtn = e.target.closest('[data-buy-boost]');
      if (bstBtn) {
        const b = BOOST_CATALOG.find(x => x.id === bstBtn.dataset.buyBoost);
        const qty = Number(bstBtn.dataset.qty) || 1;
        const cost = qty === 3 ? b.packCost : b.singleCost;
        if (b && playerSave.coins >= cost) {
          playerSave.coins -= cost;
          playerSave.boosts[b.id] = (playerSave.boosts[b.id] || 0) + qty;
          persistSave();
          sound.playPurchase();
          renderStore('powers');
          updateHUD();
        }
        return;
      }

      const durBtn = e.target.closest('[data-buy-dur]');
      if (durBtn) {
        const b = BOOST_CATALOG.find(x => x.id === durBtn.dataset.buyDur);
        const tier = playerSave.powerMastery[b.id] || 0;
        if (b && tier < POWER_MAX_TIER && playerSave.coins >= b.masteryCosts[tier]) {
          playerSave.coins -= b.masteryCosts[tier];
          playerSave.powerMastery[b.id] = tier + 1;
          persistSave();
          sound.playPurchase();
          renderStore('powers');
          updateHUD();
        }
        return;
      }

      const catBtn = e.target.closest('[data-catcher-act]');
      if (catBtn) {
        const c = CATCHER_CATALOG.find(x => x.id === catBtn.dataset.catcherAct);
        if (!c) return;
        if (playerSave.unlockedCatchers.includes(c.id)) {
          playerSave.equippedCatcher = c.id;
          persistSave();
          applyPlayerAppearance();
          sound.playClick();
          renderStore('catchers');
          updateHUD();
        } else {
          const bal = c.currency === 'diamonds' ? playerSave.diamonds : playerSave.coins;
          if (bal >= c.cost) {
            if (c.currency === 'diamonds') playerSave.diamonds -= c.cost;
            else playerSave.coins -= c.cost;
            playerSave.unlockedCatchers.push(c.id);
            playerSave.equippedCatcher = c.id;
            persistSave();
            applyPlayerAppearance();
            sound.playPurchase();
            renderStore('catchers');
            updateHUD();
          }
        }
        return;
      }

      const petBtn = e.target.closest('[data-pet-act]');
      if (petBtn) {
        const p = PET_CATALOG.find(x => x.id === petBtn.dataset.petAct);
        if (!p) return;
        if (playerSave.unlockedPets.includes(p.id)) {
          playerSave.equippedPet = p.id;
          persistSave();
          applyPlayerAppearance();
          sound.playClick();
          renderStore('pets');
          updateHUD();
        } else {
          const bal = p.currency === 'diamonds' ? playerSave.diamonds : playerSave.coins;
          if (bal >= p.cost) {
            if (p.currency === 'diamonds') playerSave.diamonds -= p.cost;
            else playerSave.coins -= p.cost;
            playerSave.unlockedPets.push(p.id);
            playerSave.equippedPet = p.id;
            persistSave();
            applyPlayerAppearance();
            sound.playPurchase();
            renderStore('pets');
            updateHUD();
          }
        }
        return;
      }

      const skBtn = e.target.closest('[data-skin-act]');
      if (skBtn) {
        const s = SKIN_CATALOG.find(x => x.id === skBtn.dataset.skinAct);
        if (!s) return;
        if (playerSave.unlockedSkins.includes(s.id)) {
          playerSave.equippedSkin = s.id;
          persistSave();
          applyPlayerAppearance();
          sound.playClick();
          renderStore('skins');
        } else if (playerSave.coins >= s.cost) {
          playerSave.coins -= s.cost;
          playerSave.unlockedSkins.push(s.id);
          playerSave.equippedSkin = s.id;
          persistSave();
          applyPlayerAppearance();
          sound.playPurchase();
          renderStore('skins');
          updateHUD();
        }
      }
    });

    // Quests & Medals Modal
    document.getElementById('btnOpenQuests').addEventListener('click', () => {
      sound.playClick();
      document.getElementById('startOverlay').classList.add('hidden');
      document.getElementById('questsOverlay').classList.remove('hidden');
      renderQuestsAndMedals(gameState.activeQmTab);
    });
    document.getElementById('btnCloseQuests').addEventListener('click', () => {
      sound.playClick();
      document.getElementById('questsOverlay').classList.add('hidden');
      document.getElementById('startOverlay').classList.remove('hidden');
      updateHUD();
    });
    document.querySelectorAll('.qm-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => { sound.playClick(); renderQuestsAndMedals(btn.dataset.qmTab); });
    });
    document.getElementById('questsListContainer').addEventListener('click', (e) => {
      const qBtn = e.target.closest('[data-claim-quest]');
      if (qBtn) {
        const q = QUEST_CATALOG.find(x => x.id === qBtn.dataset.claimQuest);
        if (q && !playerSave.claimedQuests.includes(q.id) && (playerSave.stats[q.statKey] || 0) >= q.target) {
          playerSave.claimedQuests.push(q.id);
          playerSave.coins += q.coins;
          playerSave.diamonds += q.diamonds;
          persistSave();
          sound.playPurchase();
          renderQuestsAndMedals('quests');
          updateHUD();
        }
        return;
      }

      const mBtn = e.target.closest('[data-claim-medal]');
      if (mBtn) {
        const m = MEDAL_CATALOG.find(x => x.id === mBtn.dataset.claimMedal);
        if (m && !playerSave.claimedMedals.includes(m.id) && (playerSave.stats[m.statKey] || 0) >= m.target) {
          playerSave.claimedMedals.push(m.id);
          playerSave.coins += m.coins;
          playerSave.diamonds += m.diamonds;
          persistSave();
          sound.playLevelUp();
          renderQuestsAndMedals('medals');
          updateHUD();
        }
      }
    });

    // Wheel Modal
    document.getElementById('btnOpenWheel').addEventListener('click', () => {
      sound.playClick();
      document.getElementById('startOverlay').classList.add('hidden');
      document.getElementById('wheelOverlay').classList.remove('hidden');
      drawLuckyWheel();
    });
    document.getElementById('btnCloseWheel').addEventListener('click', () => {
      if (isWheelSpinning) return;
      sound.playClick();
      document.getElementById('wheelOverlay').classList.add('hidden');
      document.getElementById('startOverlay').classList.remove('hidden');
    });
    document.getElementById('btnSpinCoins').addEventListener('click', () => spinLuckyWheel(false));
    document.getElementById('btnSpinDiamonds').addEventListener('click', () => spinLuckyWheel(true));

    // Controls & Joystick Modal
    document.getElementById('btnOpenControls').addEventListener('click', () => {
      sound.playClick();
      document.getElementById('startOverlay').classList.add('hidden');
      document.getElementById('controlsOverlay').classList.remove('hidden');
      document.getElementById('sliderJoySize').value = playerSave.controls.joySize;
      document.getElementById('joySizeLabel').textContent = `${playerSave.controls.joySize}px`;
      document.getElementById('sliderJoyOpacity').value = playerSave.controls.joyOpacity;
      document.getElementById('joyOpacityLabel').textContent = `${playerSave.controls.joyOpacity}%`;
      document.getElementById('btnToggleTouchAlways').textContent = `Show on PC: ${playerSave.controls.showTouchOnPc ? 'ON' : 'OFF'}`;
    });
    const closeControls = () => {
      sound.playClick();
      applyJoystickCustomization();
      document.getElementById('controlsOverlay').classList.add('hidden');
      document.getElementById('startOverlay').classList.remove('hidden');
      updateHUD();
    };
    document.getElementById('btnCloseControls').addEventListener('click', closeControls);
    document.getElementById('btnDoneControls').addEventListener('click', closeControls);

    document.querySelectorAll('.cam-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        playerSave.controls.camMode = btn.dataset.camMode;
        persistSave();
        document.querySelectorAll('.cam-opt-btn').forEach(b => {
          b.className = b.dataset.camMode === playerSave.controls.camMode
            ? 'cam-opt-btn p-2.5 rounded-xl border text-center cursor-pointer bg-sky-500/20 border-sky-400'
            : 'cam-opt-btn p-2.5 rounded-xl border text-center cursor-pointer bg-white/5 border-white/15';
        });
      });
    });

    document.getElementById('sliderJoySize').addEventListener('input', (e) => {
      playerSave.controls.joySize = Number(e.target.value);
      document.getElementById('joySizeLabel').textContent = `${playerSave.controls.joySize}px`;
      persistSave();
    });
    document.getElementById('sliderJoyOpacity').addEventListener('input', (e) => {
      playerSave.controls.joyOpacity = Number(e.target.value);
      document.getElementById('joyOpacityLabel').textContent = `${playerSave.controls.joyOpacity}%`;
      persistSave();
    });
    document.querySelectorAll('.joy-side-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        playerSave.controls.joySide = btn.dataset.joySide;
        persistSave();
        document.querySelectorAll('.joy-side-btn').forEach(b => {
          b.className = b.dataset.joySide === playerSave.controls.joySide
            ? 'joy-side-btn py-1.5 rounded-lg text-xs font-bold bg-amber-400 text-slate-950 cursor-pointer'
            : 'joy-side-btn py-1.5 rounded-lg text-xs font-bold bg-white/10 text-slate-300 cursor-pointer';
        });
      });
    });
    document.querySelectorAll('.joy-color-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        playerSave.controls.joyColor = btn.dataset.joyColor;
        persistSave();
        document.querySelectorAll('.joy-color-btn').forEach(b => b.classList.toggle('border-white', b.dataset.joyColor === playerSave.controls.joyColor));
      });
    });
    document.getElementById('btnToggleTouchAlways').addEventListener('click', (e) => {
      sound.playClick();
      playerSave.controls.showTouchOnPc = !playerSave.controls.showTouchOnPc;
      e.target.textContent = `Show on PC: ${playerSave.controls.showTouchOnPc ? 'ON' : 'OFF'}`;
      persistSave();
    });

    // Daily Rewards Modal
    function renderDailyModal() {
      const canClaim = canClaimDailyToday();
      const cur = playerSave.daily.streakDay;
      document.getElementById('dailyStatusSubtitle').textContent = canClaim ? `Day ${cur} reward is ready!` : `Claimed today! Return tomorrow for Day ${cur}.`;
      const grid = document.getElementById('dailyGridContainer');
      grid.innerHTML = '';
      DAILY_REWARDS_SCHEDULE.forEach(item => {
        const card = document.createElement('div');
        card.className = `p-3 rounded-2xl border text-center ${item.day === 7 ? 'col-span-2 ' : ''}${item.day === cur && canClaim ? 'bg-emerald-500/20 border-emerald-400' : 'bg-white/5 border-white/10'}`;
        card.innerHTML = `
          <div class="text-[10px] font-extrabold text-amber-300">${item.title}</div>
          <div class="font-display font-bold text-xs text-white mt-1">+${item.coins} 🪙 &amp; +${item.diamonds} 💎</div>
        `;
        grid.appendChild(card);
      });
      const btn = document.getElementById('btnClaimDaily');
      btn.disabled = !canClaim;
      btn.textContent = canClaim ? `CLAIM DAY ${cur} REWARD ✨` : 'CLAIMED TODAY ✓';
    }
    document.getElementById('btnOpenDaily').addEventListener('click', () => {
      sound.playClick();
      document.getElementById('startOverlay').classList.add('hidden');
      document.getElementById('dailyOverlay').classList.remove('hidden');
      renderDailyModal();
    });
    document.getElementById('btnCloseDaily').addEventListener('click', () => {
      sound.playClick();
      document.getElementById('dailyOverlay').classList.add('hidden');
      document.getElementById('startOverlay').classList.remove('hidden');
      updateHUD();
    });
    document.getElementById('btnClaimDaily').addEventListener('click', () => {
      if (!canClaimDailyToday()) return;
      const idx = Math.min(7, Math.max(1, playerSave.daily.streakDay));
      const r = DAILY_REWARDS_SCHEDULE[idx - 1];
      playerSave.coins += r.coins;
      playerSave.diamonds += r.diamonds;
      if (r.boostId) playerSave.boosts[r.boostId] = (playerSave.boosts[r.boostId] || 0) + 1;
      playerSave.daily.lastClaimDate = formatLocalDateKey();
      playerSave.daily.streakDay = idx >= 7 ? 1 : idx + 1;
      persistSave();
      sound.playPurchase();
      renderDailyModal();
      updateHUD();
    });

    // Profile & Backup Save Modal
    function renderProfile() {
      document.getElementById('profilePreviewAvatar').innerHTML = getAvatarSvg(playerSave.profile.avatarId);
      document.getElementById('inputCatcherName').value = playerSave.profile.name;
      document.getElementById('profileRankLine').textContent = `Rank Lv.${playerSave.level} · ${getRankForLevel(playerSave.level)}`;
      document.getElementById('statTotalStars').textContent = playerSave.stats.totalStarsCaught;
      document.getElementById('statTotalDiamonds').textContent = playerSave.stats.diamondsFound;
      document.getElementById('statBotWins').textContent = playerSave.stats.botWins;
      document.getElementById('statBossWins').textContent = playerSave.stats.bossWavesSurvived;

      const ag = document.getElementById('avatarGridContainer');
      ag.innerHTML = '';
      PFP_AVATARS.forEach(av => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `p-1.5 rounded-2xl border flex flex-col items-center cursor-pointer ${playerSave.profile.avatarId === av.id ? 'bg-amber-400/20 border-amber-400' : 'bg-white/5 border-white/10'}`;
        btn.innerHTML = `<div class="w-10 h-10 rounded-full overflow-hidden">${getAvatarSvg(av.id)}</div><span class="text-[9px] font-bold mt-1">${av.label}</span>`;
        btn.addEventListener('click', () => {
          playerSave.profile.avatarId = av.id;
          persistSave();
          sound.playClick();
          renderProfile();
          updateHUD();
        });
        ag.appendChild(btn);
      });
    }
    document.getElementById('btnOpenProfile').addEventListener('click', () => {
      sound.playClick();
      document.getElementById('startOverlay').classList.add('hidden');
      document.getElementById('profileOverlay').classList.remove('hidden');
      renderProfile();
    });
    document.getElementById('btnCloseProfile').addEventListener('click', () => {
      sound.playClick();
      document.getElementById('profileOverlay').classList.add('hidden');
      document.getElementById('startOverlay').classList.remove('hidden');
    });
    document.getElementById('btnSaveName').addEventListener('click', () => {
      playerSave.profile.name = document.getElementById('inputCatcherName').value.trim().slice(0, 16) || 'Astra';
      persistSave();
      sound.playClick();
      updateHUD();
      document.getElementById('saveFeedbackText').textContent = 'Name saved!';
    });
    document.getElementById('btnExportSave').addEventListener('click', () => {
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(playerSave))));
      const box = document.getElementById('saveCodeBox');
      box.value = code;
      box.select();
      document.execCommand('copy');
      document.getElementById('saveFeedbackText').textContent = 'Copied save code!';
    });
    document.getElementById('btnImportSave').addEventListener('click', () => {
      try {
        const parsed = JSON.parse(decodeURIComponent(escape(atob(document.getElementById('saveCodeBox').value.trim()))));
        playerSave = sanitizeSave(parsed);
        persistSave();
        applyPlayerAppearance();
        syncMenuConfigUI();
        renderProfile();
        updateHUD();
        document.getElementById('saveFeedbackText').textContent = 'Save loaded!';
      } catch {
        document.getElementById('saveFeedbackText').textContent = 'Invalid save code!';
      }
    });
    document.getElementById('btnResetSave').addEventListener('click', () => {
      playerSave = JSON.parse(JSON.stringify(DEFAULT_SAVE));
      persistSave();
      applyPlayerAppearance();
      syncMenuConfigUI();
      renderProfile();
      updateHUD();
      document.getElementById('saveFeedbackText').textContent = 'Reset complete.';
    });

    // =========================================================================
    // 9. RUN LIFECYCLE (START, PAUSE, RESUME, GAME OVER)
    // =========================================================================
    function startGame() {
      sound.init();
      sound.playClick();
      clearDynamicObjects();
      endSkyEvent();

      const stats = getEffectivePlayerStats();
      const diff = DIFFICULTY_MODES[playerSave.selectedDifficulty] || DIFFICULTY_MODES.EASY;

      playerSave.stats.runsPlayed += 1;
      persistSave();

      playerState.x = 0;
      playerState.z = 1.5;
      playerState.y = GROUND_Y;
      playerState.vx = playerState.vz = playerState.vy = 0;
      playerState.isGrounded = true;
      playerState.radius = 1.15 * stats.radiusMult;
      playerState.maxSpeed = 13.0 * stats.speedMult;
      playerState.dashTimer = 0;
      playerState.dashCooldown = 0;
      playerState.dashMaxCooldown = 1.45 * stats.dashCdMult;
      playerState.spinTimer = 0;
      playerState.squashX = 1;
      playerState.squashY = 1;
      playerRig.root.position.set(0, 0, 1.5);
      playerRig.shieldSphere.visible = false;

      botState.active = playerSave.botSettings.enabled;
      botRig.root.visible = botState.active;
      if (botState.active) {
        botState.x = 3.5;
        botState.z = -2.0;
        botState.y = GROUND_Y;
        botState.vx = botState.vz = botState.vy = 0;
        botRig.root.position.set(3.5, 0, -2.0);
        document.getElementById('hudBotScoreBox').classList.remove('hidden');
        document.getElementById('hudBotScoreBox').classList.add('flex');
        document.getElementById('hudBotLabel').textContent = `🤖 ${playerSave.botSettings.difficulty} Lv.${playerSave.botSettings.level}`;
      } else {
        document.getElementById('hudBotScoreBox').classList.add('hidden');
        document.getElementById('hudBotScoreBox').classList.remove('flex');
      }

      gameState.status = 'PLAYING';
      gameState.score = 0;
      gameState.botScore = 0;
      gameState.runCoins = 0;
      gameState.runDiamonds = 0;
      gameState.runXp = 0;
      gameState.maxLives = stats.maxLives;
      gameState.lives = stats.maxLives;
      gameState.dragonReviveAvailable = stats.pet.id === 'dragon';
      gameState.combo = 0;
      gameState.maxCombo = 1;
      gameState.comboTimer = 0;
      gameState.overdriveCharge = 0;
      gameState.overdriveTimer = 0;
      gameState.bossActive = false;
      gameState.bossTimer = 0;
      gameState.nextBossTimer = diff.bossInterval;
      bossCoreGroup.visible = false;
      document.getElementById('hudBossBar').classList.add('hidden');
      gameState.surviveTimer = diff.surviveInterval;
      gameState.dragonTransmuteTimer = 16.0;
      gameState.nextSkyEventTimer = 24.0;
      gameState.elapsedTime = 0;
      Object.keys(gameState.activeBoosts).forEach(k => gameState.activeBoosts[k] = 0);

      document.getElementById('hudSurviveReward').textContent = `+${diff.surviveCoins + stats.extraSurviveCoins}🪙`;
      document.getElementById('startOverlay').classList.add('hidden');
      document.getElementById('pauseOverlay').classList.add('hidden');
      document.getElementById('gameOverOverlay').classList.add('hidden');
      document.getElementById('hudBar').classList.remove('hidden');
      document.getElementById('boostHotbar').classList.remove('hidden');

      applyJoystickCustomization();
      const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      document.getElementById('mobileControls').classList.toggle('hidden', !(isTouchDevice || playerSave.controls.showTouchOnPc));

      if (Math.random() < stats.startShieldChance) {
        triggerTimedPower('aegisShield', true);
      }

      updateHUD();
      sound.startMusic();
    }

    function returnToMenu() {
      sound.playClick();
      sound.stopMusic();
      endSkyEvent();
      clearDynamicObjects();
      botRig.root.visible = false;
      bossCoreGroup.visible = false;
      gameState.bossActive = false;
      gameState.overdriveTimer = 0;
      applySkyAtmosphereForCurrentState();
      gameState.status = 'MENU';
      document.getElementById('hudBar').classList.add('hidden');
      document.getElementById('boostHotbar').classList.add('hidden');
      document.getElementById('mobileControls').classList.add('hidden');
      document.getElementById('pauseOverlay').classList.add('hidden');
      document.getElementById('gameOverOverlay').classList.add('hidden');
      document.getElementById('startOverlay').classList.remove('hidden');
      updateHUD();
    }

    function triggerGameOver() {
      gameState.status = 'GAMEOVER';
      sound.stopMusic();
      endSkyEvent();
      bossCoreGroup.visible = false;
      gameState.bossActive = false;
      gameState.overdriveTimer = 0;
      applySkyAtmosphereForCurrentState();

      const isNewBest = gameState.score > 0 && gameState.score >= playerSave.bestScore;
      if (gameState.score > playerSave.bestScore) playerSave.bestScore = gameState.score;

      const botBanner = document.getElementById('botMatchOutcomeBanner');
      if (botState.active) {
        botBanner.classList.remove('hidden');
        if (gameState.score >= gameState.botScore) {
          const bLvl = playerSave.botSettings.level;
          const mult = playerSave.botSettings.difficulty === 'EXTREME' ? 3 : playerSave.botSettings.difficulty === 'HARD' ? 2 : 1;
          const winCoins = (40 + bLvl * 20) * mult;
          const winGems = bLvl * mult;
          playerSave.coins += winCoins;
          playerSave.diamonds += winGems;
          playerSave.stats.botWins += 1;
          gameState.runCoins += winCoins;
          gameState.runDiamonds += winGems;
          botBanner.className = 'mb-2 px-4 py-1.5 rounded-2xl font-display text-sm font-bold bg-emerald-500/25 border border-emerald-400 text-emerald-200';
          botBanner.textContent = `🏆 DEFEATED BOT (${gameState.score} vs ${gameState.botScore})! +${winCoins}🪙 +${winGems}💎`;
        } else {
          botBanner.className = 'mb-2 px-4 py-1.5 rounded-2xl font-display text-sm font-bold bg-rose-500/25 border border-rose-400 text-rose-200';
          botBanner.textContent = `🤖 BOT WON (${gameState.botScore} vs ${gameState.score}) — Try Again!`;
        }
      } else {
        botBanner.classList.add('hidden');
      }

      persistSave();
      updateHUD();

      document.getElementById('finalScore').textContent = gameState.score;
      document.getElementById('finalBestScore').textContent = playerSave.bestScore;
      document.getElementById('finalRunCoins').textContent = `+${gameState.runCoins}`;
      document.getElementById('finalRunDiamonds').textContent = `+${gameState.runDiamonds}`;
      document.getElementById('finalLevelNum').textContent = playerSave.level;
      document.getElementById('finalRankTitle').textContent = getRankForLevel(playerSave.level);
      document.getElementById('finalTotalCoins').textContent = playerSave.coins;
      document.getElementById('finalTotalDiamonds').textContent = playerSave.diamonds;
      const req = getXpRequiredForLevel(playerSave.level);
      document.getElementById('finalXpBar').style.width = `${Math.min(100, Math.round((playerSave.xp / req) * 100))}%`;
      document.getElementById('newBestBadge').classList.toggle('hidden', !isNewBest);

      document.getElementById('hudBar').classList.add('hidden');
      document.getElementById('boostHotbar').classList.add('hidden');
      document.getElementById('mobileControls').classList.add('hidden');
      document.getElementById('gameOverOverlay').classList.remove('hidden');
    }

    document.getElementById('btnPlay').addEventListener('click', startGame);
    document.getElementById('btnRestart').addEventListener('click', startGame);
    document.getElementById('btnPauseRestart').addEventListener('click', startGame);
    document.getElementById('btnPauseMenu').addEventListener('click', returnToMenu);
    document.getElementById('btnGameOverMenu').addEventListener('click', returnToMenu);

    document.getElementById('btnPause').addEventListener('click', () => {
      if (gameState.status !== 'PLAYING') return;
      sound.playClick();
      gameState.status = 'PAUSED';
      sound.stopMusic();
      document.getElementById('pauseOverlay').classList.remove('hidden');
    });
    document.getElementById('btnResume').addEventListener('click', () => {
      if (gameState.status !== 'PAUSED') return;
      sound.playClick();
      gameState.status = 'PLAYING';
      document.getElementById('pauseOverlay').classList.add('hidden');
      sound.startMusic();
    });
    document.getElementById('btnMute').addEventListener('click', () => {
      const m = sound.toggleMute();
      document.getElementById('iconSound').textContent = m ? '🔇' : '🔊';
    });

    // =========================================================================
    // 10. KEYBOARD & MULTI-TOUCH JOYSTICK INPUT
    // =========================================================================
    function triggerJump() {
      if (gameState.status !== 'PLAYING') return;
      if (playerState.isGrounded || playerState.coyoteTimer > 0) {
        playerState.isGrounded = false;
        playerState.coyoteTimer = 0;
        playerState.vy = 16.4;
        playerState.squashX = 0.78;
        playerState.squashY = 1.25;
        sound.playJump();
        spawnBurst3D(new THREE.Vector3(playerState.x, 0.1, playerState.z), [0xe2e8f0, 0xfbbf24], 6, 0.45);
      }
    }

    function triggerDash() {
      if (gameState.status !== 'PLAYING' || playerState.dashCooldown > 0 || playerState.dashTimer > 0) return;
      let dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      let dz = (input.down ? 1 : 0) - (input.up ? 1 : 0);
      if (input.joyActive) { dx = input.joyX; dz = input.joyZ; }
      const len = Math.hypot(dx, dz);
      playerState.dashDirX = len > 0.05 ? dx / len : Math.sin(playerState.facingAngle);
      playerState.dashDirZ = len > 0.05 ? dz / len : Math.cos(playerState.facingAngle);
      playerState.dashTimer = 0.22;
      playerState.dashCooldown = playerState.dashMaxCooldown;
      playerState.squashX = 0.82;
      playerState.squashY = 1.18;
      sound.playDash();
      spawnBurst3D(new THREE.Vector3(playerState.x, playerState.y + 0.8, playerState.z), [0x38bdf8, 0xffffff], 10, 0.7);
    }

    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') input.left = true;
      else if (k === 'arrowright' || k === 'd') input.right = true;
      else if (k === 'arrowup' || k === 'w') input.up = true;
      else if (k === 'arrowdown' || k === 's') input.down = true;
      else if (k === ' ' && gameState.status === 'PLAYING') { e.preventDefault(); triggerJump(); }
      else if ((k === 'shift' || k === 'e') && gameState.status === 'PLAYING') { e.preventDefault(); triggerDash(); }
      else if (k === 'c') cycleCameraView();
      else if (k === '1') activateHotbarBoost('coinFever');
      else if (k === '2') activateHotbarBoost('superMagnet');
      else if (k === '3') activateHotbarBoost('starRush');
      else if (k === '4') activateHotbarBoost('aegisShield');
      else if (k === '5') activateHotbarBoost('chronoSlow');
      else if (k === '6') activateHotbarBoost('celestialNova');
      else if (k === 'escape' || k === 'p') {
        if (gameState.status === 'PLAYING') document.getElementById('btnPause').click();
        else if (gameState.status === 'PAUSED') document.getElementById('btnResume').click();
      }
    });

    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') input.left = false;
      else if (k === 'arrowright' || k === 'd') input.right = false;
      else if (k === 'arrowup' || k === 'w') input.up = false;
      else if (k === 'arrowdown' || k === 's') input.down = false;
    });

    const joyZone = document.getElementById('joystickZone');
    const joyKnob = document.getElementById('joystickKnob');
    let joyTouchId = null;

    function updateJoy(cx, cy) {
      const r = joyZone.getBoundingClientRect();
      const maxR = r.width * 0.36;
      let dx = cx - (r.left + r.width * 0.5);
      let dy = cy - (r.top + r.height * 0.5);
      const d = Math.hypot(dx, dy);
      if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
      joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      input.joyX = dx / maxR;
      input.joyZ = dy / maxR;
      input.joyActive = true;
    }

    joyZone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      sound.init();
      const t = e.changedTouches[0];
      joyTouchId = t.identifier;
      updateJoy(t.clientX, t.clientY);
    }, { passive: false });

    joyZone.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === joyTouchId) updateJoy(e.changedTouches[i].clientX, e.changedTouches[i].clientY);
      }
    }, { passive: false });

    function endJoy(e) {
      if (e && e.changedTouches) {
        let match = false;
        for (let i = 0; i < e.changedTouches.length; i++) if (e.changedTouches[i].identifier === joyTouchId) match = true;
        if (!match) return;
      }
      joyTouchId = null;
      input.joyActive = false;
      input.joyX = input.joyZ = 0;
      joyKnob.style.transform = 'translate(0px, 0px)';
    }
    joyZone.addEventListener('touchend', endJoy);
    joyZone.addEventListener('touchcancel', endJoy);
    document.getElementById('btnMobileJump').addEventListener('touchstart', (e) => { e.preventDefault(); triggerJump(); }, { passive: false });
    document.getElementById('btnMobileDash').addEventListener('touchstart', (e) => { e.preventDefault(); triggerDash(); }, { passive: false });

    // =========================================================================
    // 11. 3D SIMULATION, LAUNCHPADS, BOSS WAVES & REALISTIC ANIMATION LOOP
    // =========================================================================
    function animateRigRealistic(rigObj, stateObj, dt, speed, t) {
      const ratio = Math.min(1, speed / 13.0);
      if (ratio > 0.05 && stateObj.isGrounded) {
        stateObj.gaitPhase += dt * (8 + ratio * 11);
        const swing = Math.sin(stateObj.gaitPhase) * 0.72 * ratio;
        rigObj.leftLeg.rotation.x = swing;
        rigObj.rightLeg.rotation.x = -swing;
        rigObj.leftArm.rotation.x = -swing * 0.65;
        rigObj.rightArm.rotation.x = swing * 0.65;
        rigObj.hips.position.y = 0.96 + Math.abs(Math.sin(stateObj.gaitPhase)) * 0.08 * ratio;
        rigObj.torso.rotation.z = Math.cos(stateObj.gaitPhase) * 0.055 * ratio;
        rigObj.torso.rotation.x = 0.14 * ratio;
        rigObj.scarfTailPivot.rotation.x = 0.35 + ratio * 0.65 + Math.sin(t * 14) * 0.14;
      } else if (!stateObj.isGrounded) {
        rigObj.leftLeg.rotation.x = THREE.MathUtils.lerp(rigObj.leftLeg.rotation.x, 0.45, 0.18);
        rigObj.rightLeg.rotation.x = THREE.MathUtils.lerp(rigObj.rightLeg.rotation.x, -0.35, 0.18);
        rigObj.leftArm.rotation.x = THREE.MathUtils.lerp(rigObj.leftArm.rotation.x, -0.85, 0.18);
        rigObj.rightArm.rotation.x = THREE.MathUtils.lerp(rigObj.rightArm.rotation.x, -0.85, 0.18);
        rigObj.scarfTailPivot.rotation.x = 0.9 + Math.sin(t * 16) * 0.18;
      } else {
        rigObj.leftLeg.rotation.x = THREE.MathUtils.lerp(rigObj.leftLeg.rotation.x, 0, 0.16);
        rigObj.rightLeg.rotation.x = THREE.MathUtils.lerp(rigObj.rightLeg.rotation.x, 0, 0.16);
        rigObj.leftArm.rotation.x = THREE.MathUtils.lerp(rigObj.leftArm.rotation.x, Math.sin(t * 2.2) * 0.05, 0.16);
        rigObj.rightArm.rotation.x = THREE.MathUtils.lerp(rigObj.rightArm.rotation.x, -Math.sin(t * 2.2) * 0.05, 0.16);
        rigObj.hips.position.y = 0.96 + Math.sin(t * 2.6) * 0.025;
        rigObj.torso.rotation.z = THREE.MathUtils.lerp(rigObj.torso.rotation.z, 0, 0.16);
        rigObj.torso.rotation.x = THREE.MathUtils.lerp(rigObj.torso.rotation.x, 0, 0.16);
        rigObj.scarfTailPivot.rotation.x = 0.35 + Math.sin(t * 3.5) * 0.08;
      }

      rigObj.blinkTimer -= dt;
      if (rigObj.blinkTimer <= 0) rigObj.blinkTimer = 2.6 + Math.random() * 2.4;
      const isBlinking = rigObj.blinkTimer < 0.12;
      rigObj.eyelids.forEach(lid => { lid.scale.y = isBlinking ? 1.05 : 0.1; });
    }

    function updateGameplay(dt, t) {
      const diff = DIFFICULTY_MODES[playerSave.selectedDifficulty] || DIFFICULTY_MODES.EASY;
      const stats = getEffectivePlayerStats();
      gameState.elapsedTime += dt;

      if (playerSave.selectedDifficulty === 'EXTREME') {
        playerSave.stats.extremeSeconds += dt;
      }

      // Overdrive Timer
      if (gameState.overdriveTimer > 0) {
        gameState.overdriveTimer = Math.max(0, gameState.overdriveTimer - dt);
        if (Math.random() < 0.45) {
          spawnBurst3D(new THREE.Vector3(playerState.x, playerState.y + 0.5, playerState.z), [0xfde047, 0xf59e0b], 1, 0.35);
        }
        if (gameState.overdriveTimer === 0) {
          applySkyAtmosphereForCurrentState();
          updateHUD();
        }
      }

      // Boss Wave Scheduling & Active Boss Barrage
      if (!gameState.bossActive) {
        gameState.nextBossTimer -= dt;
        if (gameState.nextBossTimer <= 0) {
          gameState.nextBossTimer = diff.bossInterval;
          startBossWave();
        }
      } else {
        gameState.bossTimer -= dt;
        bossCoreGroup.position.x = Math.sin(t * 1.4) * 5.2;
        bossCoreGroup.position.z = Math.cos(t * 0.9) * 3.5 - 1.5;
        bossHeart.rotation.y += dt * 2.6;
        bossRing1.rotation.x += dt * 1.8;
        bossRing1.rotation.y += dt * 1.2;
        bossRing2.rotation.y -= dt * 2.2;
        bossRing2.rotation.z += dt * 1.5;

        document.getElementById('hudBossTimerText').textContent = `${Math.max(0, gameState.bossTimer).toFixed(1)}s`;
        document.getElementById('hudBossProgress').style.width = `${Math.min(100, (gameState.bossTimer / gameState.bossMaxDuration) * 100)}%`;

        gameState.bossSpawnPulse -= dt;
        if (gameState.bossSpawnPulse <= 0) {
          gameState.bossSpawnPulse = playerSave.selectedDifficulty === 'EXTREME' ? 0.52 : 0.68;
          // Boss drops high-value treasure + telegraphed meteor
          spawnFallingObject(Math.random() < 0.32 ? 'DIAMOND' : 'SUPER_STAR', bossCoreGroup.position.x + (Math.random() - 0.5) * 4, bossCoreGroup.position.z + (Math.random() - 0.5) * 4);
          spawnFallingObject('HAZARD', playerState.x + (Math.random() - 0.5) * 5.5, playerState.z + (Math.random() - 0.5) * 5.5);
        }

        if (gameState.bossTimer <= 0) {
          completeBossWave();
        }
      }

      // Survival Coin Timer
      gameState.surviveTimer -= dt;
      if (gameState.surviveTimer <= 0) {
        gameState.surviveTimer = diff.surviveInterval;
        const reward = diff.surviveCoins + stats.extraSurviveCoins;
        playerSave.coins += reward;
        playerSave.stats.lifetimeCoins += reward;
        gameState.runCoins += reward;
        persistSave();
        sound.playCoinCatch();
        addPopup3D(new THREE.Vector3(playerState.x, playerState.y + 2.2, playerState.z), `SURVIVAL +${reward} 🪙`, '#4ade80');
        updateHUD();
      }
      document.getElementById('hudSurviveTimer').textContent = `${Math.max(0, gameState.surviveTimer).toFixed(1)}s`;
      document.getElementById('hudSurviveBar').style.width = `${Math.min(100, ((diff.surviveInterval - gameState.surviveTimer) / diff.surviveInterval) * 100)}%`;

      // Sky Events
      if (!gameState.skyEvent && !gameState.bossActive) {
        gameState.nextSkyEventTimer -= dt;
        if (gameState.nextSkyEventTimer <= 0) {
          gameState.nextSkyEventTimer = 28.0;
          triggerRandomSkyEvent();
        }
      } else if (gameState.skyEvent) {
        gameState.skyEvent.timer -= dt;
        const pill = document.getElementById('hudSkyEventPill');
        pill.classList.remove('hidden');
        pill.textContent = `${gameState.skyEvent.title} · ${Math.ceil(gameState.skyEvent.timer)}s`;
        if (gameState.skyEvent.timer <= 0) {
          endSkyEvent();
          pill.classList.add('hidden');
        }
      }

      // Timed Powers Countdown
      let hudDirty = false;
      Object.keys(gameState.activeBoosts).forEach(k => {
        if (gameState.activeBoosts[k] > 0) {
          gameState.activeBoosts[k] = Math.max(0, gameState.activeBoosts[k] - dt);
          hudDirty = true;
          if (k === 'aegisShield' && gameState.activeBoosts[k] === 0) playerRig.shieldSphere.visible = false;
        }
      });

      if (gameState.combo > 0) {
        gameState.comboTimer -= dt;
        if (gameState.comboTimer <= 0) {
          gameState.combo = 0;
          hudDirty = true;
        } else {
          document.getElementById('hudComboBar').style.width = `${(gameState.comboTimer / gameState.comboMaxDuration) * 100}%`;
        }
      }
      if (hudDirty || gameState.overdriveTimer > 0) updateHUD();

      // Crystal Dragon Pet Transmute
      if (stats.pet.id === 'dragon') {
        gameState.dragonTransmuteTimer -= dt;
        if (gameState.dragonTransmuteTimer <= 0) {
          gameState.dragonTransmuteTimer = 16.0;
          const hz = fallingItems.find(it => it.type === 'HAZARD');
          if (hz) {
            hz.type = 'COIN';
            disposeObj3D(hz.mesh);
            hz.mesh = createItemMesh('COIN');
            hz.mesh.position.set(hz.x, hz.y, hz.z);
            scene.add(hz.mesh);
            hz.targetRing.material.color.setHex(0xfbbf24);
            hz.lightBeam.material.color.setHex(0xfbbf24);
            addPopup3D(new THREE.Vector3(hz.x, hz.y, hz.z), '🐉 TRANSMUTED!', '#34d399');
          }
        }
      }

      // Player Movement & Dash
      if (playerState.dashCooldown > 0) playerState.dashCooldown = Math.max(0, playerState.dashCooldown - dt);
      const dashPct = Math.round((1 - playerState.dashCooldown / playerState.dashMaxCooldown) * 100);
      document.getElementById('hudDashBar').style.width = `${dashPct}%`;
      document.getElementById('hudDashText').textContent = playerState.dashCooldown <= 0 ? 'Ready' : `${playerState.dashCooldown.toFixed(1)}s`;

      const odSpeedBoost = gameState.overdriveTimer > 0 ? 1.24 : 1.0;
      if (playerState.dashTimer > 0) {
        playerState.dashTimer -= dt;
        playerState.vx = playerState.dashDirX * playerState.dashSpeed;
        playerState.vz = playerState.dashDirZ * playerState.dashSpeed;
      } else {
        let ix = (input.right ? 1 : 0) - (input.left ? 1 : 0);
        let iz = (input.down ? 1 : 0) - (input.up ? 1 : 0);
        if (input.joyActive) { ix = input.joyX; iz = input.joyZ; }
        const m = Math.hypot(ix, iz);
        if (m > 1) { ix /= m; iz /= m; }
        const curMax = playerState.maxSpeed * odSpeedBoost;
        playerState.vx = THREE.MathUtils.lerp(playerState.vx, ix * curMax, 1 - Math.exp(-16 * dt));
        playerState.vz = THREE.MathUtils.lerp(playerState.vz, iz * curMax, 1 - Math.exp(-16 * dt));
      }

      playerState.x += playerState.vx * dt;
      playerState.z += playerState.vz * dt;
      const distC = Math.hypot(playerState.x, playerState.z);
      if (distC > ARENA_RADIUS - 0.5) {
        const s = (ARENA_RADIUS - 0.5) / distC;
        playerState.x *= s;
        playerState.z *= s;
      }

      // 3D Celestial Launchpads Check
      launchpads.forEach(pad => {
        if (pad.cooldown > 0) pad.cooldown = Math.max(0, pad.cooldown - dt);
        const dPad = Math.hypot(playerState.x - pad.x, playerState.z - pad.z);
        if (dPad <= pad.radius && playerState.y <= 0.65 && pad.cooldown <= 0) {
          pad.cooldown = 1.2;
          playerState.isGrounded = false;
          playerState.coyoteTimer = 0;
          playerState.vy = 25.5;
          playerState.spinTimer = 0.65;
          playerState.squashX = 0.72;
          playerState.squashY = 1.32;
          playerSave.stats.launchpadsUsed += 1;
          persistSave();
          sound.playLaunchpad();
          spawnBurst3D(new THREE.Vector3(pad.x, 0.25, pad.z), [0x22d3ee, 0xfbbf24, 0xffffff], 22, 1.35);
          addPopup3D(new THREE.Vector3(pad.x, 1.4, pad.z), 'CELESTIAL LAUNCH! 🌀', '#22d3ee');
        }
      });

      // Jump & Gravity
      if (!playerState.isGrounded) {
        playerState.vy -= 42.0 * dt;
        playerState.y += playerState.vy * dt;
        if (playerState.y <= GROUND_Y) {
          playerState.y = GROUND_Y;
          playerState.vy = 0;
          playerState.isGrounded = true;
          playerState.squashX = 1.18;
          playerState.squashY = 0.84;
        }
      } else {
        playerState.coyoteTimer = 0.14;
      }

      const spd = Math.hypot(playerState.vx, playerState.vz);
      if (spd > 0.35) {
        const targetAng = Math.atan2(playerState.vx, playerState.vz);
        let diffAng = targetAng - playerState.facingAngle;
        while (diffAng > Math.PI) diffAng -= Math.PI * 2;
        while (diffAng < -Math.PI) diffAng += Math.PI * 2;
        playerState.facingAngle += diffAng * 0.24;
      }

      if (playerState.spinTimer > 0) {
        playerState.spinTimer = Math.max(0, playerState.spinTimer - dt);
        playerRig.rig.rotation.y = playerState.facingAngle + (playerState.spinTimer / 0.65) * Math.PI * 4;
      } else {
        playerRig.rig.rotation.y = playerState.facingAngle;
      }

      playerState.squashX = THREE.MathUtils.lerp(playerState.squashX, 1, 0.2);
      playerState.squashY = THREE.MathUtils.lerp(playerState.squashY, 1, 0.2);
      const baseScale = stats.catcher.scale || 1.0;
      playerRig.rig.scale.set(baseScale * playerState.squashX, baseScale * playerState.squashY, baseScale * playerState.squashX);
      playerRig.root.position.set(playerState.x, playerState.y, playerState.z);
      animateRigRealistic(playerRig, playerState, dt, spd, t);

      if (playerRig.shieldSphere.visible) {
        playerRig.shieldSphere.rotation.y += dt * 1.4;
      }
      const magOn = gameState.activeBoosts.superMagnet > 0 || gameState.overdriveTimer > 0;
      playerRig.magnetRing.visible = magOn;
      if (magOn) {
        const pulse = 1 + Math.sin(t * 7) * 0.14;
        playerRig.magnetRing.scale.set(pulse, pulse, 1);
      }

      // AI Rival Bot Logic
      if (botState.active) {
        const bDiff = playerSave.botSettings.difficulty;
        const bLvl = playerSave.botSettings.level;
        const botSpeed = (bDiff === 'EXTREME' ? 11.2 : bDiff === 'HARD' ? 8.8 : 6.4) + bLvl * 0.42;

        let targetItem = null;
        let bestDist = Infinity;
        for (const it of fallingItems) {
          if (it.type === 'HAZARD') continue;
          const d = Math.hypot(it.x - botState.x, it.z - botState.z);
          if (d < bestDist) { bestDist = d; targetItem = it; }
        }

        let bVx = 0, bVz = 0;
        if (targetItem) {
          const dx = targetItem.x - botState.x;
          const dz = targetItem.z - botState.z;
          const len = Math.hypot(dx, dz);
          if (len > 0.15) {
            bVx = (dx / len) * botSpeed;
            bVz = (dz / len) * botSpeed;
          }
        }
        botState.x += bVx * dt;
        botState.z += bVz * dt;
        const bDistC = Math.hypot(botState.x, botState.z);
        if (bDistC > ARENA_RADIUS - 0.6) {
          const s = (ARENA_RADIUS - 0.6) / bDistC;
          botState.x *= s;
          botState.z *= s;
        }
        const bSpd = Math.hypot(bVx, bVz);
        if (bSpd > 0.3) botState.facingAngle = Math.atan2(bVx, bVz);
        botRig.rig.rotation.y = botState.facingAngle;
        botRig.root.position.set(botState.x, GROUND_Y, botState.z);
        animateRigRealistic(botRig, botState, dt, bSpd, t);
      }

      // Spawn Falling Items
      gameState.spawnTimer -= dt;
      if (gameState.spawnTimer <= 0) {
        spawnFallingObject();
        const isRush = gameState.activeBoosts.starRush > 0 || (gameState.skyEvent && gameState.skyEvent.id === 'GOLDEN_STARFALL');
        gameState.spawnTimer = isRush ? 0.17 : Math.max(0.28, (0.76 - Math.min(0.32, gameState.elapsedTime * 0.004)) * diff.spawnRateMult);
      }

      // Update Falling Items & Collisions
      const timeScale = gameState.activeBoosts.chronoSlow > 0 ? 0.55 : 1.0;
      const magnetRadius = (gameState.activeBoosts.superMagnet > 0 ? 11.5 : gameState.overdriveTimer > 0 ? 7.2 : 3.2) * stats.magnetRangeMult;
      const catchHeight = playerState.y + 1.5;

      for (let i = fallingItems.length - 1; i >= 0; i--) {
        const it = fallingItems[i];
        it.mesh.rotation.y += it.rotY * dt;

        if (gameState.activeBoosts.celestialNova > 0) {
          if (it.type === 'HAZARD') {
            it.type = 'COIN';
            disposeObj3D(it.mesh);
            it.mesh = createItemMesh('COIN');
            it.mesh.position.set(it.x, it.y, it.z);
            scene.add(it.mesh);
            it.targetRing.material.color.setHex(0xfbbf24);
            it.lightBeam.material.color.setHex(0xfbbf24);
          } else if (it.y < 14) {
            it.x = THREE.MathUtils.lerp(it.x, playerState.x, 1 - Math.exp(-8 * dt));
            it.z = THREE.MathUtils.lerp(it.z, playerState.z, 1 - Math.exp(-8 * dt));
          }
        } else if (it.type !== 'HAZARD' && (gameState.activeBoosts.superMagnet > 0 || gameState.overdriveTimer > 0 || stats.pet.id === 'owl')) {
          const dx = playerState.x - it.x;
          const dz = playerState.z - it.z;
          const d = Math.hypot(dx, dz);
          if (d < magnetRadius && d > 0.05) {
            const pull = gameState.activeBoosts.superMagnet > 0 ? 15.0 : 8.5;
            it.x += (dx / d) * pull * dt;
            it.z += (dz / d) * pull * dt;
          }
        }

        it.y -= it.vy * timeScale * dt;
        it.mesh.position.set(it.x, it.y, it.z);
        it.targetRing.position.set(it.x, 0.03, it.z);
        it.lightBeam.position.set(it.x, 0.03, it.z);

        const prog = 1 - THREE.MathUtils.clamp(it.y / SPAWN_HEIGHT, 0, 1);
        it.targetRing.scale.setScalar(0.5 + prog * 0.72);
        it.targetRing.material.opacity = 0.22 + prog * 0.65;

        const dPlayer = Math.hypot(it.x - playerState.x, it.z - playerState.z);
        const caughtByPlayer = dPlayer <= (playerState.radius + it.radius) && it.y <= catchHeight + 0.65 && it.y >= playerState.y - 0.5;

        let caughtByBot = false;
        if (!caughtByPlayer && botState.active && it.type !== 'HAZARD') {
          const dBot = Math.hypot(it.x - botState.x, it.z - botState.z);
          if (dBot <= 1.35 && it.y <= 1.8 && it.y >= -0.4) caughtByBot = true;
        }

        if (caughtByPlayer) {
          handlePlayerCatch(it);
          disposeObj3D(it.mesh);
          disposeObj3D(it.targetRing);
          disposeObj3D(it.lightBeam);
          fallingItems.splice(i, 1);
          continue;
        }

        if (caughtByBot) {
          const pts = it.type === 'DIAMOND' ? 60 : it.type === 'SUPER_STAR' ? 40 : it.type === 'COIN' ? 20 : 10;
          gameState.botScore += pts;
          spawnBurst3D(new THREE.Vector3(it.x, it.y, it.z), [0xf43f5e, 0xfbbf24], 8, 0.7);
          updateHUD();
          disposeObj3D(it.mesh);
          disposeObj3D(it.targetRing);
          disposeObj3D(it.lightBeam);
          fallingItems.splice(i, 1);
          continue;
        }

        if (it.y <= GROUND_Y) {
          if (it.type === 'HAZARD') {
            spawnBurst3D(new THREE.Vector3(it.x, 0.25, it.z), [0xef4444, 0xf97316], 10, 0.8);
          }
          disposeObj3D(it.mesh);
          disposeObj3D(it.targetRing);
          disposeObj3D(it.lightBeam);
          fallingItems.splice(i, 1);
        }
      }
    }

    function updateCamera(dt, t) {
      const camMode = playerSave.controls.camMode || 'HIGH';
      let targetPos, lookTarget;

      if (gameState.status === 'MENU') {
        targetPos = new THREE.Vector3(Math.sin(t * 0.22) * 14, 15.5, 22);
        lookTarget = new THREE.Vector3(0, 1.5, 0);
      } else if (camMode === 'HIGH') {
        targetPos = new THREE.Vector3(playerState.x * 0.28, 22.5, 21.5 + playerState.z * 0.28);
        lookTarget = new THREE.Vector3(playerState.x * 0.35, 0.6, playerState.z * 0.35);
      } else if (camMode === 'FOLLOW') {
        targetPos = new THREE.Vector3(playerState.x * 0.72, 13.8 + playerState.y * 0.35, playerState.z * 0.72 + 15.5);
        lookTarget = new THREE.Vector3(playerState.x * 0.85, 1.4 + playerState.y * 0.35, playerState.z * 0.85);
      } else {
        targetPos = new THREE.Vector3(playerState.x * 0.2, 15.6, 22.8);
        lookTarget = new THREE.Vector3(playerState.x * 0.25, 1.2, playerState.z * 0.2);
      }

      if (gameState.shakeTime > 0) {
        gameState.shakeTime -= dt;
        targetPos.x += (Math.random() - 0.5) * gameState.shakeMagnitude;
        targetPos.y += (Math.random() - 0.5) * gameState.shakeMagnitude;
      }

      camera.position.lerp(targetPos, 1 - Math.exp(-8 * dt));
      camera.lookAt(lookTarget);
    }

    let lastTime = performance.now();
    function animateLoop(now) {
      requestAnimationFrame(animateLoop);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const t = now * 0.001;

      lanternFlames.forEach(lf => {
        lf.mesh.position.y = lf.baseY + Math.sin(t * 2.8 + lf.phase) * 0.12;
        lf.mesh.rotation.y += dt * 1.4;
      });
      launchpads.forEach(pad => {
        pad.holoRing.position.y = 0.16 + ((t * 1.4 + pad.phase) % 1) * 0.55;
        pad.holoRing.material.opacity = 1 - ((t * 1.4 + pad.phase) % 1);
      });
      clouds3D.forEach(c => {
        c.mesh.position.x += c.speed * dt;
        if (c.mesh.position.x > 42) c.mesh.position.x = -42;
      });
      fireflies.forEach(f => {
        f.mesh.position.set(
          f.baseX + Math.sin(t * f.speed + f.phase) * 1.4,
          f.baseY + Math.cos(t * f.speed * 1.2 + f.phase) * 0.6,
          f.baseZ + Math.cos(t * f.speed * 0.9 + f.phase) * 1.4
        );
      });

      if (petGroup.visible) {
        const orbitAng = t * 2.4;
        const targetPetX = playerState.x + Math.cos(orbitAng) * 1.28;
        const targetPetZ = playerState.z + Math.sin(orbitAng) * 1.28;
        const targetPetY = playerState.y + 1.85 + Math.sin(t * 4.5) * 0.16;
        petGroup.position.lerp(new THREE.Vector3(targetPetX, targetPetY, targetPetZ), 1 - Math.exp(-10 * dt));
        petGroup.rotation.y = -orbitAng;
        petLeftWing.rotation.z = Math.sin(t * 15) * 0.45;
        petRightWing.rotation.z = -Math.sin(t * 15) * 0.45;
      }

      if (gameState.status === 'MENU') {
        playerRig.root.position.set(0, 0, 0);
        playerRig.rig.rotation.y = Math.sin(t * 0.8) * 0.4;
        animateRigRealistic(playerRig, playerState, dt, 0, t);
      } else if (gameState.status === 'PLAYING') {
        updateGameplay(dt, t);
      }

      for (let i = particles3D.length - 1; i >= 0; i--) {
        const p = particles3D[i];
        p.life -= dt;
        p.vy -= 14 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        const r = Math.max(0, p.life / p.maxLife);
        p.mesh.scale.setScalar(r);
        p.mesh.material.opacity = r;
        if (p.life <= 0) { disposeObj3D(p.mesh); particles3D.splice(i, 1); }
      }

      for (let i = floatingPopups.length - 1; i >= 0; i--) {
        const pop = floatingPopups[i];
        pop.life -= dt;
        pop.y += pop.vy * dt;
        pop.el.style.top = `${pop.y}px`;
        pop.el.style.opacity = `${Math.max(0, pop.life / pop.maxLife)}`;
        if (pop.life <= 0) { pop.el.remove(); floatingPopups.splice(i, 1); }
      }

      updateCamera(dt, t);
      renderer.render(scene, camera);
    }

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    window.onload = function () {
      updateHUD();
      requestAnimationFrame(animateLoop);
    };
    
