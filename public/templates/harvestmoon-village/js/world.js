/**
 * ============================================================================
 * HARVEST MOON WORLD ENGINE — "Lembah Mineral"
 * Mesin dunia interaktif 2.5D side-scrolling bergaya pastoral RPG klasik:
 * - Fisika kecepatan, akselerasi, inersia sentuhan & scroll halus.
 * - Kamera look-ahead berbasis pegas eksponensial (frame-rate independent).
 * - Kincir angin berputar di latar lembah, pohon bergoyang tertiup angin,
 *   rumput menekuk saat dilewati, hewan ladang bernapas & melompat senang,
 *   kupu-kupu, sinar mentari, serta lentera kapel berkedip.
 * ============================================================================
 */
(function () {
  var TIME_PHASES = [
    {
      id: "pagi",
      label: "Pagi",
      skyTop: [122, 196, 238],
      skyMid: [194, 230, 240],
      skyBot: [255, 234, 196],
      tint: [255, 244, 218, 0.06],
      starAlpha: 0,
      sunAlpha: 0.94,
      sunYRatio: 0.32,
      sunXRatio: 0.24,
      sunColor: [255, 247, 202],
      moonAlpha: 0,
      lanternGlow: 0.16,
      fireflyAlpha: 0,
      petalAlpha: 0.68,
      birdAlpha: 0.45,
      butterflyAlpha: 0.9,
      rayAlpha: 0.24,
      isNight: false
    },
    {
      id: "siang",
      label: "Siang",
      skyTop: [96, 178, 235],
      skyMid: [164, 218, 244],
      skyBot: [232, 246, 232],
      tint: [255, 255, 248, 0.0],
      starAlpha: 0,
      sunAlpha: 1,
      sunYRatio: 0.16,
      sunXRatio: 0.52,
      sunColor: [255, 250, 212],
      moonAlpha: 0,
      lanternGlow: 0.05,
      fireflyAlpha: 0,
      petalAlpha: 0.85,
      birdAlpha: 0.65,
      butterflyAlpha: 1.0,
      rayAlpha: 0.12,
      isNight: false
    },
    {
      id: "senja",
      label: "Senja",
      skyTop: [96, 98, 152],
      skyMid: [222, 140, 120],
      skyBot: [252, 204, 138],
      tint: [236, 142, 92, 0.14],
      starAlpha: 0.22,
      sunAlpha: 0.96,
      sunYRatio: 0.42,
      sunXRatio: 0.78,
      sunColor: [255, 194, 118],
      moonAlpha: 0.2,
      lanternGlow: 0.72,
      fireflyAlpha: 0.48,
      petalAlpha: 0.45,
      birdAlpha: 0.85,
      butterflyAlpha: 0.3,
      rayAlpha: 0.28,
      isNight: false
    },
    {
      id: "malam",
      label: "Malam",
      skyTop: [22, 32, 62],
      skyMid: [38, 56, 96],
      skyBot: [72, 94, 136],
      tint: [24, 34, 68, 0.24],
      starAlpha: 0.96,
      sunAlpha: 0,
      sunYRatio: 0.65,
      sunXRatio: 0.85,
      sunColor: [255, 210, 140],
      moonAlpha: 0.98,
      lanternGlow: 1.0,
      fireflyAlpha: 1.0,
      petalAlpha: 0.16,
      birdAlpha: 0,
      butterflyAlpha: 0,
      rayAlpha: 0,
      isNight: true
    }
  ];

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function damp(a, b, lambda, dt) {
    return lerp(a, b, 1 - Math.exp(-lambda * dt));
  }

  function lerpRgb(c1, c2, t) {
    return [
      Math.round(lerp(c1[0], c2[0], t)),
      Math.round(lerp(c1[1], c2[1], t)),
      Math.round(lerp(c1[2], c2[2], t))
    ];
  }

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  class HarvestMoonWorldEngine {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.opts = opts || {};

      this.worldLength = 3400;
      this.mode = "cover";
      this.character = "man";
      this.manualTimeIndex = null;
      this.timeBlend = 2.65;

      this.playerX = 115;
      this.playerVelX = 0;
      this.cameraX = 2720;
      this.camLead = 0;
      this.facing = 1;
      this.facingScale = 1;
      this.walkPhase = 0;
      this.prevWalkStep = 0;
      this.moveBlend = 0;
      this.holdDir = 0;
      this.keysHeld = { left: false, right: false };
      this.autoWalkTarget = null;

      this.nextBlinkAt = 2.3;
      this.blinkAmount = 0;
      this.animalBounceY = 0;
      this.animalBounceVel = 0;

      this.activeStopId = null;
      this.lastCoupleZone = false;
      this.lastTimeLabel = "";
      this.isNightMode = true;

      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.scale = 1;

      this.assets = {};
      this.stops = this._buildStops();
      this.trees = [
        { x: 42, asset: "propApple", scale: 1.02, phase: 0.2 },
        { x: 640, asset: "propPine", scale: 0.98, phase: 1.1 },
        { x: 1180, asset: "propApple", scale: 0.96, phase: 2.0 },
        { x: 1620, asset: "propPine", scale: 1.06, phase: 2.8 },
        { x: 2180, asset: "propApple", scale: 0.95, phase: 0.7 },
        { x: 2740, asset: "propApple", scale: 1.02, phase: 1.8 },
        { x: 3500, asset: "propPine", scale: 1.05, phase: 3.1 }
      ];
      this.lampposts = [210, 1120, 1690, 2310, 2855];

      this._initParticles();
      this._bindEvents();
      this._resize();
    }

    _buildStops() {
      var cfg = window.WEDDING_CONFIG || {};
      var coupleName = (cfg.couple && cfg.couple.shortName) || "Nadia & Raka";
      return [
        {
          id: "greeting",
          x: 340,
          radius: 145,
          asset: "propMailbox",
          heightUnit: 240,
          bubble: "Sambutan",
          action: "Buka Undangan",
          bubbleOffset: 248,
          bubbleVis: 0
        },
        {
          id: "story",
          x: 960,
          radius: 155,
          asset: "propStoryboard",
          heightUnit: 268,
          bubble: "Profil & Galeri",
          action: "Profil & Galeri",
          bubbleOffset: 278,
          bubbleVis: 0
        },
        {
          id: "animals",
          x: 1385,
          radius: 125,
          asset: "propAnimals",
          heightUnit: 124,
          bubble: null,
          action: "Elus Hewan Ladang",
          bubbleOffset: 130,
          bubbleVis: 0
        },
        {
          id: "rsvp",
          x: 1860,
          radius: 145,
          asset: "propGuide",
          heightUnit: 212,
          bubble: "Acara & RSVP",
          action: "Jadwal & RSVP",
          bubbleOffset: 222,
          bubbleVis: 0
        },
        {
          id: "gift",
          x: 2480,
          radius: 155,
          asset: "propShippingBin",
          heightUnit: 205,
          bubble: "Shipping Bin",
          action: "Kirim Hadiah",
          bubbleOffset: 212,
          bubbleVis: 0
        },
        {
          id: "couple",
          x: 3120,
          radius: 215,
          asset: "propChapel",
          heightUnit: 375,
          bubble: coupleName,
          action: "Temui Mempelai",
          bubbleOffset: 300,
          bubbleVis: 0
        }
      ];
    }

    _initParticles() {
      var i;
      this.stars = [];
      for (i = 0; i < 66; i++) {
        this.stars.push({
          rx: Math.random(),
          ry: 0.04 + Math.random() * 0.44,
          size: 1 + Math.random() * 1.6,
          phase: Math.random() * Math.PI * 2
        });
      }

      this.clouds = [];
      for (i = 0; i < 7; i++) {
        this.clouds.push({
          x: i * 520 + Math.random() * 150,
          yRatio: 0.1 + Math.random() * 0.22,
          scale: 0.78 + Math.random() * 0.6,
          speed: 4.5 + Math.random() * 5.5
        });
      }

      this.petals = [];
      for (i = 0; i < 28; i++) {
        this.petals.push({
          x: Math.random() * 1600,
          y: Math.random() * 650,
          vx: -14 - Math.random() * 18,
          vy: 15 + Math.random() * 18,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 2.2,
          swayPhase: Math.random() * Math.PI * 2,
          size: 3.5 + Math.random() * 3.5,
          color: i % 3 === 0 ? "#ffd4e0" : i % 3 === 1 ? "#f7b2c6" : "#fff2e6"
        });
      }

      this.fireflies = [];
      for (i = 0; i < 32; i++) {
        this.fireflies.push({
          x: Math.random() * 1600,
          yRatio: 0.36 + Math.random() * 0.44,
          phase: Math.random() * Math.PI * 2,
          speedX: (Math.random() - 0.5) * 16,
          radius: 2 + Math.random() * 2.5
        });
      }

      this.birds = [];
      for (i = 0; i < 5; i++) {
        this.birds.push({
          x: 200 + i * 320,
          yRatio: 0.15 + (i % 3) * 0.06,
          speed: 22 + (i % 2) * 8,
          flapOffset: i * 1.2
        });
      }

      this.butterflies = [
        { x: 460, baseY: 96, phase: 0.4, speed: 24, colA: "#f7d488", colB: "#e8986b" },
        { x: 1180, baseY: 118, phase: 1.9, speed: -20, colA: "#f7c5d2", colB: "#d97a9a" },
        { x: 2040, baseY: 104, phase: 3.1, speed: 22, colA: "#9bd6f4", colB: "#4e92d4" },
        { x: 2680, baseY: 112, phase: 4.5, speed: -25, colA: "#f9dfc6", colB: "#d4986a" }
      ];

      this.fgGrass = [];
      for (var gx = 28; gx < this.worldLength + 140; gx += 36) {
        this.fgGrass.push({
          x: gx + (Math.random() - 0.5) * 12,
          h: 15 + Math.random() * 16,
          bend: 0,
          bendVel: 0,
          phase: gx * 0.015,
          hasFlower: Math.random() < 0.32,
          flowerCol: Math.random() < 0.5 ? "#fff7e6" : "#f7c948",
          col: Math.random() < 0.5 ? "#508a3c" : "#6ca44d"
        });
      }

      this.stepPuffs = [];
      this.heartBurst = [];
      this.walkRipples = [];
      this.zzzParticles = [{ t: 0 }, { t: 0.33 }, { t: 0.66 }];
    }

    loadAssets(onProgress) {
      var manifest = {
        bgMountains: "assets/bg-mountains.webp",
        groundStrip: "assets/ground-strip.webp",
        propApple: "assets/prop-apple-tree.webp",
        propPine: "assets/prop-pine-tree.webp",
        propMailbox: "assets/prop-mailbox.webp",
        propStoryboard: "assets/prop-storyboard.webp",
        propAnimals: "assets/prop-animals.webp",
        propGuide: "assets/prop-guide.webp",
        propShippingBin: "assets/prop-shipping-bin.webp",
        propChapel: "assets/prop-chapel-couple.webp"
      };

      var keys = Object.keys(manifest);
      var loadedCount = 0;
      var total = keys.length;

      return new Promise((resolve) => {
        var finishOne = () => {
          loadedCount += 1;
          if (typeof onProgress === "function") {
            onProgress(Math.round((loadedCount / total) * 100));
          }
          if (loadedCount >= total) resolve();
        };

        keys.forEach((key) => {
          var img = new Image();
          img.onload = () => {
            this.assets[key] = img;
            finishOne();
          };
          img.onerror = () => {
            this.assets[key] = null;
            finishOne();
          };
          img.src = manifest[key];
        });
      });
    }

    _bindEvents() {
      window.addEventListener("resize", () => this._resize());

      window.addEventListener(
        "wheel",
        (e) => {
          if (this.mode !== "explore" || this.opts.isOverlayOpen()) return;
          var delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
          if (Math.abs(delta) > 0.5) {
            this.autoWalkTarget = null;
            this.playerVelX = clamp(this.playerVelX + delta * 2.15, -520, 520);
          }
        },
        { passive: true }
      );

      var touchStartX = 0;
      var touchStartY = 0;
      var lastTouchX = 0;
      var lastTouchTime = 0;
      var touchVel = 0;
      var dragging = false;
      var movedDist = 0;

      this.canvas.addEventListener(
        "touchstart",
        (e) => {
          if (this.mode !== "explore" || this.opts.isOverlayOpen()) return;
          if (e.touches.length === 1) {
            dragging = true;
            touchStartX = lastTouchX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
            lastTouchTime = performance.now();
            touchVel = 0;
            movedDist = 0;
            this.autoWalkTarget = null;
          }
        },
        { passive: true }
      );

      this.canvas.addEventListener(
        "touchmove",
        (e) => {
          if (!dragging || this.mode !== "explore" || this.opts.isOverlayOpen()) return;
          var now = performance.now();
          var cx = e.touches[0].clientX;
          var cy = e.touches[0].clientY;
          var dx = lastTouchX - cx;
          var dtMs = Math.max(8, now - lastTouchTime);

          movedDist += Math.hypot(cx - touchStartX, cy - touchStartY);
          var stepUnits = (dx * 1.15) / this.scale;
          this.playerX = clamp(this.playerX + stepUnits, 80, this.worldLength - 180);

          var instVel = (stepUnits / dtMs) * 1000;
          touchVel = lerp(touchVel, instVel, 0.55);
          this.playerVelX = clamp(touchVel, -520, 520);

          lastTouchX = cx;
          lastTouchTime = now;
        },
        { passive: true }
      );

      window.addEventListener("touchend", () => {
        if (!dragging) return;
        dragging = false;
        if (movedDist < 12 && this.mode === "explore" && !this.opts.isOverlayOpen()) {
          var worldX = this.cameraX + touchStartX / this.scale;
          this._walkToWorldX(worldX);
        } else {
          this.playerVelX = clamp(touchVel, -480, 480);
        }
      });

      var mouseDownX = 0;
      this.canvas.addEventListener("mousedown", (e) => {
        mouseDownX = e.clientX;
      });
      this.canvas.addEventListener("click", (e) => {
        if (this.mode !== "explore" || this.opts.isOverlayOpen()) return;
        if (Math.abs(e.clientX - mouseDownX) > 8) return;
        var worldX = this.cameraX + e.clientX / this.scale;
        this._walkToWorldX(worldX);
      });

      window.addEventListener("keydown", (e) => {
        if (this.mode !== "explore" || this.opts.isOverlayOpen()) return;
        if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          this.keysHeld.right = true;
          this.autoWalkTarget = null;
        } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          this.keysHeld.left = true;
          this.autoWalkTarget = null;
        } else if (e.key === "Enter" || e.key === " ") {
          if (this.activeStopId && typeof this.opts.onTriggerStop === "function") {
            e.preventDefault();
            this.opts.onTriggerStop(this.activeStopId);
          }
        }
      });

      window.addEventListener("keyup", (e) => {
        if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") this.keysHeld.right = false;
        else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") this.keysHeld.left = false;
      });

      window.addEventListener("blur", () => {
        this.keysHeld.left = false;
        this.keysHeld.right = false;
        this.holdDir = 0;
      });
    }

    _walkToWorldX(wx) {
      var target = clamp(wx, 80, this.worldLength - 180);
      this.autoWalkTarget = target;
      this.walkRipples.push({ x: target, life: 1.0 });
    }

    _resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = Math.round(this.w * this.dpr);
      this.canvas.height = Math.round(this.h * this.dpr);
      this.canvas.style.width = this.w + "px";
      this.canvas.style.height = this.h + "px";
      this.scale = clamp(this.h / 760, 0.72, 1.24);
    }

    setCharacter(charType) {
      this.character = charType === "woman" ? "woman" : "man";
    }

    enterWorld() {
      this.mode = "explore";
      this.playerX = 115;
      this.playerVelX = 0;
      this.autoWalkTarget = 340;
      this.facing = 1;
      this.facingScale = 1;
    }

    moveBy(deltaUnits) {
      var base = this.autoWalkTarget !== null ? this.autoWalkTarget : this.playerX;
      this.autoWalkTarget = clamp(base + deltaUnits, 80, this.worldLength - 180);
    }

    setHoldDirection(dir) {
      this.autoWalkTarget = null;
      this.holdDir = dir;
    }

    walkToStop(stopId) {
      var found = this.stops.find((s) => s.id === stopId);
      if (!found) return;
      var offset = stopId === "couple" ? -115 : -25;
      this.autoWalkTarget = clamp(found.x + offset, 80, this.worldLength - 180);
    }

    cycleTimePhase() {
      if (this.manualTimeIndex === null) {
        this.manualTimeIndex = (Math.round(this.timeBlend) + 1) % TIME_PHASES.length;
      } else {
        this.manualTimeIndex = (this.manualTimeIndex + 1) % TIME_PHASES.length;
      }
      return TIME_PHASES[this.manualTimeIndex];
    }

    triggerAnimalHearts() {
      var st = this.stops.find((s) => s.id === "animals");
      if (!st) return;
      this.animalBounceVel = 162;
      for (var i = 0; i < 10; i++) {
        this.heartBurst.push({
          x: st.x + (Math.random() - 0.5) * 90,
          y: 78 + Math.random() * 24,
          vx: (Math.random() - 0.5) * 28,
          vy: 42 + Math.random() * 28,
          life: 1.0,
          size: 8 + Math.random() * 6
        });
      }
    }

    start() {
      var last = performance.now();
      var loop = (now) => {
        var dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        this._update(dt, now / 1000);
        this._render(now / 1000);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }

    _update(dt, tSec) {
      if (tSec >= this.nextBlinkAt) {
        var blinkElapsed = tSec - this.nextBlinkAt;
        if (blinkElapsed < 0.14) {
          this.blinkAmount = Math.sin((blinkElapsed / 0.14) * Math.PI);
        } else {
          this.blinkAmount = 0;
          this.nextBlinkAt = tSec + 2.8 + Math.random() * 2.6;
        }
      }

      if (this.animalBounceY > 0 || this.animalBounceVel !== 0) {
        this.animalBounceVel -= 620 * dt;
        this.animalBounceY += this.animalBounceVel * dt;
        if (this.animalBounceY <= 0) {
          this.animalBounceY = 0;
          this.animalBounceVel = 0;
        }
      }

      if (this.mode === "explore") {
        var overlayOpen = this.opts.isOverlayOpen();
        var inputDir = 0;
        if (!overlayOpen) {
          if (this.keysHeld.right) inputDir += 1;
          if (this.keysHeld.left) inputDir -= 1;
          if (this.holdDir !== 0) inputDir = this.holdDir;
        }

        if (inputDir !== 0) {
          this.playerVelX = damp(this.playerVelX, inputDir * 300, 9.5, dt);
        } else if (this.autoWalkTarget !== null && !overlayOpen) {
          var dist = this.autoWalkTarget - this.playerX;
          if (Math.abs(dist) < 5) {
            this.playerX = this.autoWalkTarget;
            this.autoWalkTarget = null;
            this.playerVelX = damp(this.playerVelX, 0, 14, dt);
          } else {
            var desiredSpeed = clamp(dist * 3.8, -330, 330);
            if (Math.abs(desiredSpeed) < 95) desiredSpeed = Math.sign(dist) * 95;
            this.playerVelX = damp(this.playerVelX, desiredSpeed, 8.5, dt);
          }
        } else {
          this.playerVelX *= Math.exp(-6.2 * dt);
          if (Math.abs(this.playerVelX) < 3) this.playerVelX = 0;
        }

        this.playerX = clamp(this.playerX + this.playerVelX * dt, 80, this.worldLength - 180);
        if (this.playerX <= 80 || this.playerX >= this.worldLength - 180) {
          if ((this.playerX <= 80 && this.playerVelX < 0) || (this.playerX >= this.worldLength - 180 && this.playerVelX > 0)) {
            this.playerVelX = 0;
          }
        }

        var speedAbs = Math.abs(this.playerVelX);
        var movingNow = speedAbs > 12;
        this.moveBlend = damp(this.moveBlend, movingNow ? clamp(speedAbs / 180, 0.45, 1) : 0, movingNow ? 12 : 9, dt);

        if (movingNow) {
          this.facing = this.playerVelX > 0 ? 1 : -1;
          this.walkPhase += speedAbs * 0.036 * dt;

          var stepIdx = Math.floor(this.walkPhase / Math.PI);
          if (stepIdx !== this.prevWalkStep) {
            this.prevWalkStep = stepIdx;
            for (var p = 0; p < 2; p++) {
              this.stepPuffs.push({
                x: this.playerX - this.facing * (6 + p * 5),
                y: 3,
                vx: -this.facing * (14 + Math.random() * 18),
                vy: 14 + Math.random() * 16,
                life: 1.0,
                size: 2.8 + Math.random() * 2.8
              });
            }
          }
        } else {
          var neutral = Math.round(this.walkPhase / Math.PI) * Math.PI;
          this.walkPhase = damp(this.walkPhase, neutral, 10, dt);
          this.prevWalkStep = Math.floor(this.walkPhase / Math.PI);
        }

        this.facingScale = damp(this.facingScale, this.facing, 13, dt);

        var targetLead = movingNow ? this.facing * clamp(speedAbs * 0.19, 15, 62) : 0;
        this.camLead = damp(this.camLead, targetLead, 3.2, dt);

        var viewWidthUnits = this.w / this.scale;
        var anchorRatio = this.w < 640 ? 0.30 : 0.34;
        var desiredCam = this.playerX + this.camLead - viewWidthUnits * anchorRatio;
        var maxCam = Math.max(0, this.worldLength + 180 - viewWidthUnits);
        desiredCam = clamp(desiredCam, 0, maxCam);
        this.cameraX = damp(this.cameraX, desiredCam, 6.2, dt);
      } else {
        var viewUnitsCover = this.w / this.scale;
        var chapelCenter = 3115 - viewUnitsCover * 0.5;
        this.cameraX = clamp(chapelCenter, 0, Math.max(0, this.worldLength + 180 - viewUnitsCover));
      }

      var targetTime;
      if (this.mode === "cover") {
        targetTime = 2.78;
      } else if (this.manualTimeIndex !== null) {
        targetTime = this.manualTimeIndex;
      } else {
        targetTime = clamp(((this.playerX - 180) / (this.worldLength - 460)) * 3.0, 0, 3);
      }
      this.timeBlend = damp(this.timeBlend, targetTime, 2.8, dt);

      if (this.mode === "explore") {
        var nearest = null;
        var bestDist = Infinity;
        for (var i = 0; i < this.stops.length; i++) {
          var st = this.stops[i];
          var d = Math.abs(this.playerX - st.x);
          st.bubbleVis = damp(st.bubbleVis, d < 360 ? 1 : 0, 8, dt);
          if (d <= st.radius && d < bestDist) {
            bestDist = d;
            nearest = st;
          }
        }
        var newId = nearest ? nearest.id : null;
        if (newId !== this.activeStopId) {
          this.activeStopId = newId;
          if (typeof this.opts.onStopChange === "function") {
            this.opts.onStopChange(nearest);
          }
        }

        var inCoupleZone = this.playerX > 2680;
        if (inCoupleZone !== this.lastCoupleZone) {
          this.lastCoupleZone = inCoupleZone;
          if (typeof this.opts.onCoupleZoneChange === "function") {
            this.opts.onCoupleZoneChange(inCoupleZone);
          }
        }
      }

      var curPhase = this._samplePhase();
      if (curPhase.label !== this.lastTimeLabel || curPhase.isNight !== this.isNightMode) {
        this.lastTimeLabel = curPhase.label;
        this.isNightMode = curPhase.isNight;
        if (typeof this.opts.onTimeChange === "function") {
          this.opts.onTimeChange(curPhase);
        }
      }

      this._updateParticles(dt, tSec);
    }

    _updateParticles(dt, tSec) {
      var i;
      for (i = 0; i < this.clouds.length; i++) {
        this.clouds[i].x += this.clouds[i].speed * dt;
        if (this.clouds[i].x > this.worldLength + 400) {
          this.clouds[i].x = -320;
        }
      }

      for (i = 0; i < this.petals.length; i++) {
        var p = this.petals[i];
        p.x += (p.vx + Math.sin(tSec * 1.8 + p.swayPhase) * 14) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.y > this.h * 0.85 || p.x < -30) {
          p.x = Math.random() * (this.w + 180);
          p.y = -20 - Math.random() * 80;
        }
      }

      for (i = 0; i < this.birds.length; i++) {
        var b = this.birds[i];
        b.x += b.speed * dt;
        if (b.x > this.w + 120) b.x = -120;
      }

      for (i = 0; i < this.butterflies.length; i++) {
        var bf = this.butterflies[i];
        bf.x += bf.speed * dt;
        if (bf.x > this.worldLength + 100) bf.x = 120;
        if (bf.x < 100) bf.x = this.worldLength;
      }

      for (i = 0; i < this.fgGrass.length; i++) {
        var g = this.fgGrass[i];
        var wind = Math.sin(tSec * 2.1 + g.phase) * 0.16 + Math.sin(tSec * 3.7 + g.phase * 1.5) * 0.06;
        var push = 0;
        if (this.mode === "explore") {
          var dx = g.x - this.playerX;
          if (Math.abs(dx) < 34) {
            push = (dx >= 0 ? 1 : -1) * (1 - Math.abs(dx) / 34) * (0.48 + Math.min(0.4, Math.abs(this.playerVelX) / 450));
          }
        }
        var targetBend = wind + push;
        g.bendVel += (targetBend - g.bend) * 48 * dt;
        g.bendVel *= Math.exp(-7.5 * dt);
        g.bend += g.bendVel * dt;
      }

      for (i = this.stepPuffs.length - 1; i >= 0; i--) {
        var sp = this.stepPuffs[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy -= 24 * dt;
        sp.life -= dt * 1.85;
        if (sp.life <= 0) this.stepPuffs.splice(i, 1);
      }

      for (i = this.heartBurst.length - 1; i >= 0; i--) {
        var hb = this.heartBurst[i];
        hb.x += hb.vx * dt;
        hb.y += hb.vy * dt;
        hb.life -= dt * 0.72;
        if (hb.life <= 0) this.heartBurst.splice(i, 1);
      }

      for (i = this.walkRipples.length - 1; i >= 0; i--) {
        this.walkRipples[i].life -= dt * 1.6;
        if (this.walkRipples[i].life <= 0) this.walkRipples.splice(i, 1);
      }

      for (i = 0; i < this.zzzParticles.length; i++) {
        this.zzzParticles[i].t = (this.zzzParticles[i].t + dt * 0.34) % 1;
      }
    }

    _samplePhase() {
      var b = clamp(this.timeBlend, 0, TIME_PHASES.length - 1);
      var i0 = Math.floor(b);
      var i1 = Math.min(TIME_PHASES.length - 1, i0 + 1);
      var f = b - i0;
      var p0 = TIME_PHASES[i0];
      var p1 = TIME_PHASES[i1];

      var nearest = f < 0.5 ? p0 : p1;
      return {
        id: nearest.id,
        label: nearest.label,
        isNight: lerp(p0.starAlpha, p1.starAlpha, f) > 0.5,
        skyTop: lerpRgb(p0.skyTop, p1.skyTop, f),
        skyMid: lerpRgb(p0.skyMid, p1.skyMid, f),
        skyBot: lerpRgb(p0.skyBot, p1.skyBot, f),
        tint: [
          Math.round(lerp(p0.tint[0], p1.tint[0], f)),
          Math.round(lerp(p0.tint[1], p1.tint[1], f)),
          Math.round(lerp(p0.tint[2], p1.tint[2], f)),
          lerp(p0.tint[3], p1.tint[3], f)
        ],
        starAlpha: lerp(p0.starAlpha, p1.starAlpha, f),
        sunAlpha: lerp(p0.sunAlpha, p1.sunAlpha, f),
        sunYRatio: lerp(p0.sunYRatio, p1.sunYRatio, f),
        sunXRatio: lerp(p0.sunXRatio, p1.sunXRatio, f),
        sunColor: lerpRgb(p0.sunColor, p1.sunColor, f),
        moonAlpha: lerp(p0.moonAlpha, p1.moonAlpha, f),
        lanternGlow: lerp(p0.lanternGlow, p1.lanternGlow, f),
        fireflyAlpha: lerp(p0.fireflyAlpha, p1.fireflyAlpha, f),
        petalAlpha: lerp(p0.petalAlpha, p1.petalAlpha, f),
        birdAlpha: lerp(p0.birdAlpha, p1.birdAlpha, f),
        butterflyAlpha: lerp(p0.butterflyAlpha, p1.butterflyAlpha, f),
        rayAlpha: lerp(p0.rayAlpha, p1.rayAlpha, f)
      };
    }

    _render(tSec) {
      var ctx = this.ctx;
      var w = this.w;
      var h = this.h;
      var phase = this._samplePhase();

      ctx.save();
      ctx.scale(this.dpr, this.dpr);

      // 1. Sky Gradient
      var skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.85);
      skyGrad.addColorStop(0, "rgb(" + phase.skyTop.join(",") + ")");
      skyGrad.addColorStop(0.55, "rgb(" + phase.skyMid.join(",") + ")");
      skyGrad.addColorStop(1, "rgb(" + phase.skyBot.join(",") + ")");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Twinkling Stars
      if (phase.starAlpha > 0.02) {
        for (var s = 0; s < this.stars.length; s++) {
          var st = this.stars[s];
          var twinkle = 0.55 + 0.45 * Math.sin(tSec * 2.2 + st.phase);
          ctx.fillStyle = "rgba(255, 249, 224, " + (phase.starAlpha * twinkle).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(st.rx * w, st.ry * h, st.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Sun, Moon & Golden Sunbeams
      if (phase.sunAlpha > 0.02) {
        var sx = w * phase.sunXRatio;
        var sy = h * phase.sunYRatio;
        var sunHalo = ctx.createRadialGradient(sx, sy, 8, sx, sy, 155);
        sunHalo.addColorStop(0, "rgba(" + phase.sunColor.join(",") + "," + (0.88 * phase.sunAlpha) + ")");
        sunHalo.addColorStop(0.35, "rgba(" + phase.sunColor.join(",") + "," + (0.28 * phase.sunAlpha) + ")");
        sunHalo.addColorStop(1, "rgba(" + phase.sunColor.join(",") + ",0)");
        ctx.fillStyle = sunHalo;
        ctx.beginPath();
        ctx.arc(sx, sy, 155, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(255, 252, 232, " + phase.sunAlpha + ")";
        ctx.beginPath();
        ctx.arc(sx, sy, 32, 0, Math.PI * 2);
        ctx.fill();

        if (phase.rayAlpha > 0.02) {
          this._drawSunbeams(ctx, sx, sy, w, h, phase.rayAlpha, tSec);
        }
      }

      if (phase.moonAlpha > 0.02) {
        var mx = w * 0.74;
        var my = h * 0.19;
        var moonHalo = ctx.createRadialGradient(mx, my, 12, mx, my, 115);
        moonHalo.addColorStop(0, "rgba(250, 243, 210, " + (0.45 * phase.moonAlpha) + ")");
        moonHalo.addColorStop(1, "rgba(250, 243, 210, 0)");
        ctx.fillStyle = moonHalo;
        ctx.beginPath();
        ctx.arc(mx, my, 115, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(253, 246, 214, " + phase.moonAlpha + ")";
        ctx.beginPath();
        ctx.arc(mx, my, 24, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Drifting Soft Clouds
      for (var c = 0; c < this.clouds.length; c++) {
        var cl = this.clouds[c];
        var cx = ((cl.x - this.cameraX * 0.15 * this.scale) % (w + 520)) - 160;
        var cy = cl.yRatio * h;
        this._drawCloud(ctx, cx, cy, cl.scale, phase.starAlpha > 0.5 ? 0.25 : 0.74);
      }

      // 5. Sunset Birds
      if (phase.birdAlpha > 0.05) {
        ctx.strokeStyle = "rgba(74, 44, 22, " + (phase.birdAlpha * 0.65).toFixed(2) + ")";
        ctx.lineWidth = 1.6;
        for (var bi = 0; bi < this.birds.length; bi++) {
          var bd = this.birds[bi];
          var bx = bd.x;
          var by = bd.yRatio * h + Math.sin(tSec * 2 + bd.flapOffset) * 5;
          var wing = Math.sin(tSec * 6.5 + bd.flapOffset) * 4.5;
          ctx.beginPath();
          ctx.moveTo(bx - 8, by + wing);
          ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
          ctx.quadraticCurveTo(bx + 4, by - 4, bx + 8, by + wing);
          ctx.stroke();
        }
      }

      var groundY = h - 135 * this.scale;

      // 6. Parallax Mother's Hill Mountains & Pastures (0.35x)
      this._drawTiledLayer(ctx, this.assets.bgMountains, this.cameraX * 0.35 * this.scale, groundY + 40 * this.scale, 340 * this.scale);

      var worldToScreenX = (wx) => (wx - this.cameraX) * this.scale;

      // 6b. Animated Rotating Pastoral Windmill in midground (0.72x parallax feel -> placed cleanly at world x=1520)
      var wmX = worldToScreenX(1520);
      if (wmX > -160 && wmX < w + 160) {
        this._drawWindmill(ctx, wmX, groundY - 12 * this.scale, this.scale, tSec);
      }

      // 7. Wind-Swaying Apple-Blossom & Pine Trees
      for (var ti = 0; ti < this.trees.length; ti++) {
        var tr = this.trees[ti];
        var treeImg = this.assets[tr.asset];
        if (!treeImg) continue;
        var tx = worldToScreenX(tr.x);
        var th = 355 * tr.scale * this.scale;
        var tw = th * (treeImg.naturalWidth / treeImg.naturalHeight);
        if (tx + tw * 0.6 > -40 && tx - tw * 0.6 < w + 40) {
          var windSkew = Math.sin(tSec * 1.15 + tr.phase) * 0.014 + Math.sin(tSec * 2.3 + tr.phase) * 0.006;
          ctx.save();
          ctx.translate(tx, groundY + 14 * this.scale);
          ctx.transform(1, 0, windSkew, 1, 0, 0);
          ctx.drawImage(treeImg, -tw / 2, -th, tw, th);
          ctx.restore();
        }
      }

      // 8. Ground Strip (Meadow, Dirt Road, Tilled Plots, Soil & Roots)
      this._drawTiledLayer(ctx, this.assets.groundStrip, this.cameraX * this.scale, h + 6, 260 * this.scale);

      // 8b. Tap-to-Walk Golden Destination Ripple
      for (var ri = 0; ri < this.walkRipples.length; ri++) {
        var rp = this.walkRipples[ri];
        var rx = worldToScreenX(rp.x);
        var rad = (1 - rp.life) * 28 * this.scale + 4 * this.scale;
        ctx.strokeStyle = "rgba(229, 176, 66, " + (rp.life * 0.88).toFixed(2) + ")";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(rx, groundY + 4 * this.scale, rad, rad * 0.36, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 9. Wooden Farm Lampposts
      for (var li = 0; li < this.lampposts.length; li++) {
        var lx = worldToScreenX(this.lampposts[li]);
        if (lx > -80 && lx < w + 80) {
          this._drawLamppost(ctx, lx, groundY, this.scale, phase.lanternGlow, tSec + li);
        }
      }

      // 10. Wooden Farm Signpost near Chapel
      var signX = worldToScreenX(2795);
      if (signX > -120 && signX < w + 120) {
        this._drawFarmSignpost(ctx, signX, groundY, this.scale);
      }

      // 11. Interactive Landmarks
      for (var si = 0; si < this.stops.length; si++) {
        var st = this.stops[si];
        var sprite = this.assets[st.asset];
        var sxPos = worldToScreenX(st.x);
        if (!sprite) continue;

        var drawH = st.heightUnit * this.scale;
        var drawW = drawH * (sprite.naturalWidth / sprite.naturalHeight);
        if (sxPos + drawW * 0.6 < -60 || sxPos - drawW * 0.6 > w + 60) continue;

        var drawY = groundY - drawH + (st.id === "couple" ? 16 * this.scale : 10 * this.scale);

        if (st.id === "animals") {
          var breath = Math.sin(tSec * 2.1) * 0.024;
          ctx.save();
          ctx.translate(sxPos, groundY + 10 * this.scale - this.animalBounceY * this.scale);
          ctx.scale(1 - breath * 0.5, 1 + breath);
          ctx.drawImage(sprite, -drawW / 2, -drawH, drawW, drawH);
          ctx.restore();
        } else if (st.id === "rsvp") {
          var gBreath = Math.sin(tSec * 2.4) * 0.012;
          var nearGuide = this.mode === "explore" && Math.abs(this.playerX - st.x) < 220;
          var sway = nearGuide ? Math.sin(tSec * 4.2) * 0.022 : 0;
          ctx.save();
          ctx.translate(sxPos, groundY + 10 * this.scale);
          ctx.rotate(sway);
          ctx.scale(1 - gBreath * 0.4, 1 + gBreath);
          ctx.drawImage(sprite, -drawW / 2, -drawH, drawW, drawH);
          ctx.restore();
        } else {
          ctx.drawImage(sprite, sxPos - drawW / 2, drawY, drawW, drawH);
        }

        if (st.id === "gift" && phase.lanternGlow > 0.15) {
          this._drawPointGlow(ctx, sxPos + drawW * 0.37, drawY + drawH * 0.39, 52 * this.scale, phase.lanternGlow, tSec);
        }

        if (st.id === "couple" && phase.lanternGlow > 0.2) {
          this._drawChapelLights(ctx, sxPos, drawY, drawW, drawH, phase.lanternGlow, tSec);
        }

        if (st.id === "animals") {
          for (var zi = 0; zi < this.zzzParticles.length; zi++) {
            var zt = this.zzzParticles[zi].t;
            var zx = sxPos + 20 * this.scale + zt * 14 * this.scale;
            var zy = groundY - 70 * this.scale - zt * 34 * this.scale;
            var za = Math.sin(zt * Math.PI) * 0.85;
            ctx.fillStyle = phase.isNight
              ? "rgba(255, 246, 214, " + za.toFixed(2) + ")"
              : "rgba(74, 44, 22, " + za.toFixed(2) + ")";
            ctx.font = "bold " + Math.round((11 + zt * 4) * this.scale) + "px 'Fredoka', sans-serif";
            ctx.fillText("Z", zx, zy);
          }
        }

        if (this.mode === "explore" && st.bubble && st.bubbleVis > 0.03) {
          var isNear = this.activeStopId === st.id;
          var bob = Math.sin(tSec * 2.4 + si) * 3.2 * this.scale;
          this._drawWoodenBadge(
            ctx,
            sxPos,
            groundY - st.bubbleOffset * this.scale + bob,
            st.bubble,
            this.scale,
            isNear,
            st.bubbleVis
          );
        }
      }

      // 12. Harvest Moon Affection Hearts
      for (var hi = 0; hi < this.heartBurst.length; hi++) {
        var hb = this.heartBurst[hi];
        this._drawHeart(ctx, worldToScreenX(hb.x), groundY - hb.y * this.scale, hb.size * this.scale, hb.life);
      }

      // 13. Footstep Dust Puffs
      for (var pi = 0; pi < this.stepPuffs.length; pi++) {
        var pf = this.stepPuffs[pi];
        ctx.fillStyle = "rgba(251, 242, 220, " + (pf.life * 0.7).toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(worldToScreenX(pf.x), groundY - pf.y * this.scale, pf.size * this.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      // 14. Articulated Harvest Moon Character
      if (this.mode === "explore" && window.HarvestMoonCharacter) {
        window.HarvestMoonCharacter.draw(ctx, {
          type: this.character,
          x: worldToScreenX(this.playerX),
          groundY: groundY + 5 * this.scale,
          height: 168 * this.scale,
          walkPhase: this.walkPhase,
          moveBlend: this.moveBlend,
          speedNorm: clamp(Math.abs(this.playerVelX) / 290, 0, 1.25),
          facingScale: this.facingScale,
          tSec: tSec,
          blinkAmount: this.blinkAmount
        });
      }

      // 14b. Interactive Foreground Grass & Daisies
      this._drawForegroundGrass(ctx, groundY + 12 * this.scale, worldToScreenX, w);

      // 15. Fluttering Butterflies
      if (phase.butterflyAlpha > 0.05) {
        this._drawButterflies(ctx, groundY, worldToScreenX, w, phase.butterflyAlpha, tSec);
      }

      // 16. Atmospheric Color Wash
      if (phase.tint[3] > 0.01) {
        ctx.fillStyle = "rgba(" + phase.tint[0] + "," + phase.tint[1] + "," + phase.tint[2] + "," + phase.tint[3].toFixed(3) + ")";
        ctx.fillRect(0, 0, w, h);
      }

      // 17. Drifting Spring Blossom Petals
      if (phase.petalAlpha > 0.04) {
        for (var pt = 0; pt < this.petals.length; pt++) {
          var pet = this.petals[pt];
          ctx.save();
          ctx.translate(pet.x, pet.y);
          ctx.rotate(pet.rot);
          ctx.globalAlpha = phase.petalAlpha * 0.85;
          ctx.fillStyle = pet.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, pet.size, pet.size * 0.58, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 18. Glowing Fireflies
      if (phase.fireflyAlpha > 0.04) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (var fi = 0; fi < this.fireflies.length; fi++) {
          var ff = this.fireflies[fi];
          var fx = ((ff.x + tSec * ff.speedX - this.cameraX * 0.65 * this.scale) % (w + 120));
          if (fx < -60) fx += w + 120;
          var fy = ff.yRatio * h + Math.sin(tSec * 1.8 + ff.phase) * 16;
          var pulse = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(tSec * 3.1 + ff.phase));
          var alpha = phase.fireflyAlpha * pulse;
          var rad = ff.radius * 5.2;
          var grad = ctx.createRadialGradient(fx, fy, 0, fx, fy, rad);
          grad.addColorStop(0, "rgba(255, 246, 175, " + alpha.toFixed(2) + ")");
          grad.addColorStop(0.4, "rgba(248, 212, 102, " + (alpha * 0.45).toFixed(2) + ")");
          grad.addColorStop(1, "rgba(248, 212, 102, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(fx, fy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.restore();
    }

    _drawWindmill(ctx, x, groundY, sc, tSec) {
      ctx.save();
      ctx.translate(x, groundY);
      ctx.scale(sc, sc);
      ctx.strokeStyle = "#4a2c16";
      ctx.lineWidth = 2.5;

      // White & Timber Tower
      ctx.fillStyle = "#f4ead4";
      ctx.beginPath();
      ctx.moveTo(-34, 0);
      ctx.lineTo(-22, -135);
      ctx.lineTo(22, -135);
      ctx.lineTo(34, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Barn-red conical cap
      ctx.fillStyle = "#c64838";
      ctx.beginPath();
      ctx.moveTo(-28, -135);
      ctx.lineTo(0, -172);
      ctx.lineTo(28, -135);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wooden door & window
      ctx.fillStyle = "#9c6234";
      ctx.beginPath();
      ctx.roundRect(-11, -38, 22, 38, [10, 10, 0, 0]);
      ctx.fill();
      ctx.stroke();

      // Rotating 4 Wooden Windmill Sails!
      ctx.save();
      ctx.translate(0, -118);
      ctx.rotate(tSec * 0.55);
      for (var i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = "#8a5228";
        ctx.fillRect(-3, 0, 6, 78);
        ctx.fillStyle = "rgba(251, 242, 220, 0.9)";
        ctx.strokeStyle = "#4a2c16";
        ctx.lineWidth = 1.6;
        ctx.fillRect(3, 18, 16, 56);
        ctx.strokeRect(3, 18, 16, 56);
      }
      ctx.fillStyle = "#e5b042";
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    }

    _drawSunbeams(ctx, sx, sy, w, h, alpha, tSec) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (var i = 0; i < 3; i++) {
        var sway = Math.sin(tSec * 0.45 + i * 1.3) * 36;
        var bx = sx + (i - 1) * 180 + sway;
        var rayGrad = ctx.createLinearGradient(sx, sy, bx, h * 0.86);
        rayGrad.addColorStop(0, "rgba(255, 245, 200, " + (alpha * 0.42).toFixed(3) + ")");
        rayGrad.addColorStop(1, "rgba(255, 245, 200, 0)");
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(sx - 18, sy);
        ctx.lineTo(sx + 18, sy);
        ctx.lineTo(bx + 150, h * 0.88);
        ctx.lineTo(bx - 120, h * 0.88);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    _drawForegroundGrass(ctx, baseY, worldToScreenX, w) {
      ctx.save();
      ctx.lineCap = "round";
      for (var i = 0; i < this.fgGrass.length; i++) {
        var g = this.fgGrass[i];
        var sx = worldToScreenX(g.x);
        if (sx < -30 || sx > w + 30) continue;
        var bh = g.h * this.scale;
        var tipX = sx + g.bend * bh * 0.95;
        var tipY = baseY - bh;

        ctx.strokeStyle = g.col;
        ctx.lineWidth = 2.2 * this.scale;
        ctx.beginPath();
        ctx.moveTo(sx, baseY);
        ctx.quadraticCurveTo(sx + g.bend * bh * 0.35, baseY - bh * 0.55, tipX, tipY);
        ctx.stroke();

        if (g.hasFlower) {
          ctx.fillStyle = g.flowerCol;
          ctx.beginPath();
          ctx.arc(tipX, tipY, 2.8 * this.scale, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    _drawButterflies(ctx, groundY, worldToScreenX, w, alpha, tSec) {
      ctx.save();
      ctx.globalAlpha = alpha;
      for (var i = 0; i < this.butterflies.length; i++) {
        var bf = this.butterflies[i];
        var sx = worldToScreenX(bf.x);
        if (sx < -40 || sx > w + 40) continue;
        var sy = groundY - (bf.baseY + Math.sin(tSec * 2.4 + bf.phase) * 18) * this.scale;
        var flap = Math.abs(Math.sin(tSec * 9.5 + bf.phase));

        ctx.save();
        ctx.translate(sx, sy);
        ctx.scale(this.scale * (bf.speed >= 0 ? 1 : -1), this.scale);
        ctx.fillStyle = bf.colA;
        ctx.strokeStyle = "#4a2c16";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(-2, -3 * flap, 5.5, 4.5 * Math.max(0.25, flap), -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = bf.colB;
        ctx.beginPath();
        ctx.ellipse(2, -2.5 * flap, 4.8, 3.8 * Math.max(0.25, flap), 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    _drawTiledLayer(ctx, img, scrollPx, bottomY, targetH) {
      if (!img || !img.naturalWidth) return;
      var drawW = targetH * (img.naturalWidth / img.naturalHeight);
      var offset = ((scrollPx % drawW) + drawW) % drawW;
      var startX = -offset;
      for (var x = startX; x < this.w + drawW; x += drawW) {
        ctx.drawImage(img, x, bottomY - targetH, drawW + 1, targetH);
      }
    }

    _drawCloud(ctx, x, y, scale, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.fillStyle = "rgba(255, 251, 244, " + alpha.toFixed(2) + ")";
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.arc(28, -6, 32, 0, Math.PI * 2);
      ctx.arc(62, -2, 24, 0, Math.PI * 2);
      ctx.arc(30, 10, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawLamppost(ctx, x, groundY, sc, glow, phase) {
      ctx.save();
      ctx.translate(x, groundY + 6 * sc);
      ctx.scale(sc, sc);

      ctx.fillStyle = "rgba(52, 32, 16, 0.22)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#4a2c16";
      ctx.lineWidth = 2;
      ctx.fillStyle = "#9c6234";
      ctx.fillRect(-4, -152, 8, 152);
      ctx.strokeRect(-4, -152, 8, 152);
      ctx.fillRect(-4, -152, 24, 7);
      ctx.strokeRect(-4, -152, 24, 7);

      ctx.fillStyle = "#ffe99e";
      ctx.beginPath();
      ctx.moveTo(8, -145);
      ctx.lineTo(24, -145);
      ctx.lineTo(21, -126);
      ctx.lineTo(11, -126);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#c64838";
      ctx.beginPath();
      ctx.moveTo(5, -145);
      ctx.lineTo(16, -157);
      ctx.lineTo(27, -145);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (glow > 0.05) {
        this._drawPointGlow(ctx, 16, -135, 82, glow, phase);
      }
      ctx.restore();
    }

    _drawPointGlow(ctx, x, y, radius, glow, phase) {
      var shimmer = 0.88 + 0.12 * Math.sin(phase * 3.0);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      var grad = ctx.createRadialGradient(x, y, 2, x, y, radius * shimmer);
      grad.addColorStop(0, "rgba(255, 232, 148, " + (0.72 * glow * shimmer).toFixed(2) + ")");
      grad.addColorStop(0.45, "rgba(247, 193, 96, " + (0.28 * glow).toFixed(2) + ")");
      grad.addColorStop(1, "rgba(247, 193, 96, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, radius * shimmer, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawFarmSignpost(ctx, x, groundY, sc) {
      var cfg = window.WEDDING_CONFIG || {};
      var initials = (cfg.couple && cfg.couple.initials) || "N & R";
      ctx.save();
      ctx.translate(x, groundY + 6 * sc);
      ctx.scale(sc, sc);

      ctx.strokeStyle = "#4a2c16";
      ctx.lineWidth = 2;
      ctx.fillStyle = "#9c6234";
      ctx.fillRect(-4, -66, 8, 66);
      ctx.strokeRect(-4, -66, 8, 66);

      ctx.fillStyle = "#fbf2dc";
      ctx.beginPath();
      ctx.roundRect(-28, -98, 56, 36, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#4a2c16";
      ctx.font = "700 13px 'Fredoka', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(initials, 0, -75);
      ctx.restore();
    }

    _drawChapelLights(ctx, cx, drawY, drawW, drawH, glow, tSec) {
      var pts = [0.25, 0.38, 0.5, 0.62, 0.75];
      for (var i = 0; i < pts.length; i++) {
        var gx = cx - drawW / 2 + drawW * pts[i];
        var gy = drawY + drawH * 0.44;
        this._drawPointGlow(ctx, gx, gy, 36 * this.scale, glow * 0.85, tSec + i * 1.1);
      }
    }

    _drawWoodenBadge(ctx, x, y, text, sc, active, visAlpha) {
      ctx.save();
      var popScale = 0.82 + 0.18 * visAlpha;
      ctx.translate(x, y);
      ctx.scale(popScale, popScale);
      ctx.globalAlpha = clamp(visAlpha, 0, 1);

      ctx.font = "600 " + Math.round(12.5 * sc) + "px 'Fredoka', sans-serif";
      var padX = 14 * sc;
      var textW = ctx.measureText(text).width;
      var pillW = textW + padX * 2;
      var pillH = 29 * sc;
      var rx = -pillW / 2;
      var ry = -pillH;

      ctx.fillStyle = "rgba(74, 44, 22, 0.2)";
      ctx.beginPath();
      ctx.roundRect(rx, ry + 3 * sc, pillW, pillH, 12 * sc);
      ctx.fill();

      ctx.fillStyle = active ? "#c64838" : "#fbf2dc";
      ctx.strokeStyle = active ? "#e5b042" : "#8d5528";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(rx, ry, pillW, pillH, 12 * sc);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = active ? "#c64838" : "#fbf2dc";
      ctx.beginPath();
      ctx.moveTo(-5 * sc, ry + pillH - 1);
      ctx.lineTo(5 * sc, ry + pillH - 1);
      ctx.lineTo(0, ry + pillH + 6 * sc);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = active ? "#ffffff" : "#4a2c16";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 0, ry + pillH / 2 + 0.5);
      ctx.restore();
    }

    _drawHeart(ctx, x, y, size, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = "#e44c62";
      ctx.strokeStyle = "#4a2c16";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, size * 0.35);
      ctx.bezierCurveTo(-size, -size * 0.4, -size * 0.5, -size, 0, -size * 0.35);
      ctx.bezierCurveTo(size * 0.5, -size, size, -size * 0.4, 0, size * 0.35);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  window.HarvestMoonWorldEngine = HarvestMoonWorldEngine;
})();
