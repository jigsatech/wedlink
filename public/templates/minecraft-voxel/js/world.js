/**
 * ============================================================================
 * MINECRAFT WORLD ENGINE — "Cherry Grove Wedding"
 * Mesin dunia interaktif 2.5D side-scrolling bertema Minecraft:
 * - Fisika kecepatan, akselerasi, inersia sentuhan & scroll halus.
 * - Kamera look-ahead berbasis pegas eksponensial (frame-rate independent).
 * - Rendering pixel-art tajam (imageSmoothingEnabled = false) berpadu shader
 *   cahaya lembut (god-rays, pendar lentera, partikel blok, & lebah Minecraft).
 * ============================================================================
 */
(function () {
  var TIME_PHASES = [
    {
      id: "pagi",
      label: "Pagi",
      skyTop: [124, 192, 240],
      skyMid: [188, 226, 248],
      skyBot: [252, 234, 198],
      tint: [255, 244, 214, 0.06],
      starAlpha: 0,
      sunAlpha: 0.94,
      sunYRatio: 0.32,
      sunXRatio: 0.24,
      sunColor: [255, 248, 200],
      moonAlpha: 0,
      lanternGlow: 0.18,
      fireflyAlpha: 0,
      petalAlpha: 0.72,
      beeAlpha: 0.9,
      rayAlpha: 0.22,
      isNight: false
    },
    {
      id: "siang",
      label: "Siang",
      skyTop: [102, 178, 245],
      skyMid: [158, 212, 250],
      skyBot: [224, 244, 246],
      tint: [255, 255, 255, 0.0],
      starAlpha: 0,
      sunAlpha: 1,
      sunYRatio: 0.16,
      sunXRatio: 0.52,
      sunColor: [255, 252, 216],
      moonAlpha: 0,
      lanternGlow: 0.05,
      fireflyAlpha: 0,
      petalAlpha: 0.92,
      beeAlpha: 1.0,
      rayAlpha: 0.12,
      isNight: false
    },
    {
      id: "senja",
      label: "Senja",
      skyTop: [96, 92, 152],
      skyMid: [216, 132, 118],
      skyBot: [249, 198, 134],
      tint: [232, 136, 88, 0.14],
      starAlpha: 0.24,
      sunAlpha: 0.96,
      sunYRatio: 0.42,
      sunXRatio: 0.78,
      sunColor: [255, 192, 114],
      moonAlpha: 0.22,
      lanternGlow: 0.72,
      fireflyAlpha: 0.48,
      petalAlpha: 0.5,
      beeAlpha: 0.3,
      rayAlpha: 0.26,
      isNight: false
    },
    {
      id: "malam",
      label: "Malam",
      skyTop: [16, 22, 46],
      skyMid: [28, 40, 76],
      skyBot: [56, 76, 118],
      tint: [18, 26, 56, 0.26],
      starAlpha: 0.96,
      sunAlpha: 0,
      sunYRatio: 0.65,
      sunXRatio: 0.85,
      sunColor: [255, 210, 140],
      moonAlpha: 0.98,
      lanternGlow: 1.0,
      fireflyAlpha: 1.0,
      petalAlpha: 0.2,
      beeAlpha: 0,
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

  class MinecraftWorldEngine {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.opts = opts || {};

      this.worldLength = 3400;
      this.mode = "cover"; // "cover" | "explore"
      this.character = "man"; // "man" | "woman"
      this.manualTimeIndex = null;
      this.timeBlend = 2.65;

      // Fluid Player & Camera Physics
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

      this.nextBlinkAt = 2.2;
      this.blinkAmount = 0;
      this.foxBounceY = 0;
      this.foxBounceVel = 0;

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
        { x: 40, asset: "propCherry", scale: 1.02, phase: 0.2 },
        { x: 640, asset: "propOak", scale: 0.96, phase: 1.1 },
        { x: 1180, asset: "propCherry", scale: 0.98, phase: 2.0 },
        { x: 1600, asset: "propCherry", scale: 1.08, phase: 2.7 },
        { x: 2180, asset: "propOak", scale: 0.94, phase: 0.8 },
        { x: 2740, asset: "propCherry", scale: 1.02, phase: 1.8 },
        { x: 3510, asset: "propCherry", scale: 1.05, phase: 3.1 }
      ];
      this.lampposts = [210, 1130, 1680, 2310, 2855];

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
          heightUnit: 235,
          bubble: "Sambutan",
          action: "Buka Undangan",
          bubbleOffset: 245,
          bubbleVis: 0
        },
        {
          id: "story",
          x: 960,
          radius: 155,
          asset: "propStoryboard",
          heightUnit: 265,
          bubble: "Profil & Galeri",
          action: "Profil & Galeri",
          bubbleOffset: 275,
          bubbleVis: 0
        },
        {
          id: "fox",
          x: 1380,
          radius: 115,
          asset: "propFox",
          heightUnit: 96,
          bubble: null,
          action: "Sapa Rubah Lucu",
          bubbleOffset: 105,
          bubbleVis: 0
        },
        {
          id: "rsvp",
          x: 1860,
          radius: 145,
          asset: "propConcierge",
          heightUnit: 205,
          bubble: "Acara & RSVP",
          action: "Jadwal & RSVP",
          bubbleOffset: 220,
          bubbleVis: 0
        },
        {
          id: "gift",
          x: 2480,
          radius: 155,
          asset: "propGiftCart",
          heightUnit: 195,
          bubble: "Kado & Amplop",
          action: "Kirim Hadiah",
          bubbleOffset: 208,
          bubbleVis: 0
        },
        {
          id: "couple",
          x: 3120,
          radius: 215,
          asset: "propGazebo",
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
          size: 2 + Math.floor(Math.random() * 2) * 1.5,
          phase: Math.random() * Math.PI * 2
        });
      }

      this.clouds = [];
      for (i = 0; i < 7; i++) {
        this.clouds.push({
          x: i * 520 + Math.random() * 140,
          yRatio: 0.1 + Math.random() * 0.2,
          w: 96 + Math.floor(Math.random() * 3) * 28,
          h: 22 + Math.floor(Math.random() * 2) * 8,
          speed: 5 + Math.random() * 5
        });
      }

      // Square Cherry Blossom petals
      this.petals = [];
      for (i = 0; i < 32; i++) {
        this.petals.push({
          x: Math.random() * 1600,
          y: Math.random() * 650,
          vx: -14 - Math.random() * 18,
          vy: 16 + Math.random() * 18,
          swayPhase: Math.random() * Math.PI * 2,
          size: 4 + Math.floor(Math.random() * 3) * 2,
          color: i % 3 === 0 ? "#ffd4e8" : i % 3 === 1 ? "#f6a6c8" : "#ffe6f2"
        });
      }

      // Glowing square fireflies / XP-style orbs
      this.fireflies = [];
      for (i = 0; i < 32; i++) {
        this.fireflies.push({
          x: Math.random() * 1600,
          yRatio: 0.36 + Math.random() * 0.44,
          phase: Math.random() * Math.PI * 2,
          speedX: (Math.random() - 0.5) * 16,
          size: 4 + (i % 2) * 2,
          isGreenXp: i % 5 === 0
        });
      }

      // Blocky Minecraft Bees near cherry trees
      this.bees = [
        { x: 160, baseY: 160, phase: 0.4, speed: 24 },
        { x: 1220, baseY: 148, phase: 1.7, speed: -22 },
        { x: 1640, baseY: 172, phase: 2.9, speed: 26 },
        { x: 2760, baseY: 155, phase: 4.1, speed: -24 }
      ];

      // Interactive pixel grass blades & blossoms
      this.fgGrass = [];
      for (var gx = 28; gx < this.worldLength + 140; gx += 36) {
        this.fgGrass.push({
          x: gx + (Math.random() - 0.5) * 12,
          h: 15 + Math.random() * 16,
          bend: 0,
          bendVel: 0,
          phase: gx * 0.015,
          hasFlower: Math.random() < 0.3,
          flowerCol: Math.random() < 0.5 ? "#f6b2ce" : "#e84a42",
          col: Math.random() < 0.5 ? "#4e8a3c" : "#6ea84d"
        });
      }

      this.stepPuffs = [];
      this.heartBurst = [];
      this.walkRipples = [];
      this.zzzParticles = [{ t: 0 }, { t: 0.33 }, { t: 0.66 }];
    }

    loadAssets(onProgress) {
      var manifest = {
        bgMountains: "assets/bg-mountains.png",
        groundStrip: "assets/ground-strip.png",
        propCherry: "assets/prop-cherry-tree.png",
        propOak: "assets/prop-oak-tree.png",
        propMailbox: "assets/prop-mailbox.png",
        propStoryboard: "assets/prop-storyboard.png",
        propFox: "assets/prop-fox.png",
        propConcierge: "assets/prop-concierge.png",
        propGiftCart: "assets/prop-gift-cart.png",
        propGazebo: "assets/prop-gazebo-couple.png"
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
        if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          this.keysHeld.right = false;
        } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          this.keysHeld.left = false;
        }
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

    triggerFoxHearts() {
      var foxStop = this.stops.find((s) => s.id === "fox");
      if (!foxStop) return;
      this.foxBounceVel = 168;
      for (var i = 0; i < 10; i++) {
        this.heartBurst.push({
          x: foxStop.x + (Math.random() - 0.5) * 48,
          y: 66 + Math.random() * 24,
          vx: (Math.random() - 0.5) * 28,
          vy: 42 + Math.random() * 28,
          life: 1.0,
          size: 3.5 + Math.random() * 2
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

      if (this.foxBounceY > 0 || this.foxBounceVel !== 0) {
        this.foxBounceVel -= 620 * dt;
        this.foxBounceY += this.foxBounceVel * dt;
        if (this.foxBounceY <= 0) {
          this.foxBounceY = 0;
          this.foxBounceVel = 0;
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

          // Square pixel dirt/grass step particles synced with stride contact
          var stepIdx = Math.floor(this.walkPhase / Math.PI);
          if (stepIdx !== this.prevWalkStep) {
            this.prevWalkStep = stepIdx;
            for (var p = 0; p < 3; p++) {
              this.stepPuffs.push({
                x: this.playerX - this.facing * (6 + p * 4),
                y: 3,
                vx: -this.facing * (14 + Math.random() * 20),
                vy: 16 + Math.random() * 18,
                life: 1.0,
                size: 3.5 + Math.random() * 2.5,
                col: p % 2 === 0 ? "#c8b078" : "#866043"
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
        var gazeboCenter = 3115 - viewUnitsCover * 0.5;
        this.cameraX = clamp(gazeboCenter, 0, Math.max(0, this.worldLength + 180 - viewUnitsCover));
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
        if (p.y > this.h * 0.85 || p.x < -30) {
          p.x = Math.random() * (this.w + 180);
          p.y = -20 - Math.random() * 80;
        }
      }

      for (i = 0; i < this.bees.length; i++) {
        var bf = this.bees[i];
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
        sp.vy -= 44 * dt;
        sp.life -= dt * 1.9;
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
        beeAlpha: lerp(p0.beeAlpha, p1.beeAlpha, f),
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

      // 2. Square Pixel Stars
      if (phase.starAlpha > 0.02) {
        for (var s = 0; s < this.stars.length; s++) {
          var st = this.stars[s];
          var twinkle = 0.5 + 0.5 * Math.sin(tSec * 2.4 + st.phase);
          ctx.fillStyle = "rgba(255, 250, 226, " + (phase.starAlpha * twinkle).toFixed(3) + ")";
          ctx.fillRect(st.rx * w, st.ry * h, st.size, st.size);
        }
      }

      // 3. Square Minecraft Sun, Square Moon & Shader God-Rays
      if (phase.sunAlpha > 0.02) {
        var sx = w * phase.sunXRatio;
        var sy = h * phase.sunYRatio;
        var sunHalo = ctx.createRadialGradient(sx, sy, 14, sx, sy, 160);
        sunHalo.addColorStop(0, "rgba(" + phase.sunColor.join(",") + "," + (0.75 * phase.sunAlpha) + ")");
        sunHalo.addColorStop(0.4, "rgba(" + phase.sunColor.join(",") + "," + (0.24 * phase.sunAlpha) + ")");
        sunHalo.addColorStop(1, "rgba(" + phase.sunColor.join(",") + ",0)");
        ctx.fillStyle = sunHalo;
        ctx.beginPath();
        ctx.arc(sx, sy, 160, 0, Math.PI * 2);
        ctx.fill();

        // Square Pixel Sun
        ctx.fillStyle = "rgba(255, 249, 212, " + phase.sunAlpha + ")";
        ctx.fillRect(sx - 28, sy - 28, 56, 56);
        ctx.fillStyle = "rgba(255, 255, 244, " + phase.sunAlpha + ")";
        ctx.fillRect(sx - 20, sy - 20, 40, 40);

        if (phase.rayAlpha > 0.02) {
          this._drawSunbeams(ctx, sx, sy, w, h, phase.rayAlpha, tSec);
        }
      }

      if (phase.moonAlpha > 0.02) {
        var mx = w * 0.74;
        var my = h * 0.19;
        var moonHalo = ctx.createRadialGradient(mx, my, 12, mx, my, 115);
        moonHalo.addColorStop(0, "rgba(250, 243, 210, " + (0.42 * phase.moonAlpha) + ")");
        moonHalo.addColorStop(1, "rgba(250, 243, 210, 0)");
        ctx.fillStyle = moonHalo;
        ctx.beginPath();
        ctx.arc(mx, my, 115, 0, Math.PI * 2);
        ctx.fill();

        // Square Pixel Moon
        ctx.fillStyle = "rgba(252, 246, 216, " + phase.moonAlpha + ")";
        ctx.fillRect(mx - 22, my - 22, 44, 44);
        ctx.fillStyle = "rgba(208, 198, 164, " + (0.52 * phase.moonAlpha) + ")";
        ctx.fillRect(mx - 12, my - 10, 8, 8);
        ctx.fillRect(mx + 6, my + 4, 6, 6);
      }

      // 4. Drifting Blocky Minecraft Clouds (Parallax 0.15x)
      for (var c = 0; c < this.clouds.length; c++) {
        var cl = this.clouds[c];
        var cx = ((cl.x - this.cameraX * 0.15 * this.scale) % (w + 520)) - 160;
        var cy = cl.yRatio * h;
        this._drawBlockCloud(ctx, cx, cy, cl.w, cl.h, phase.starAlpha > 0.5 ? 0.24 : 0.78);
      }

      var groundY = h - 135 * this.scale;

      // Crisp pixel-art mode for tiled layers & sprites
      ctx.imageSmoothingEnabled = false;

      // 5. Parallax Stepped Mountains & Cherry Hills (0.35x)
      this._drawTiledLayer(ctx, this.assets.bgMountains, this.cameraX * 0.35 * this.scale, groundY + 40 * this.scale, 340 * this.scale);

      var worldToScreenX = (wx) => (wx - this.cameraX) * this.scale;

      // 6. Wind-Swaying Cherry Blossom & Oak Trees
      for (var ti = 0; ti < this.trees.length; ti++) {
        var tr = this.trees[ti];
        var treeImg = this.assets[tr.asset];
        if (!treeImg) continue;
        var tx = worldToScreenX(tr.x);
        var th = 365 * tr.scale * this.scale;
        var tw = th * (treeImg.naturalWidth / treeImg.naturalHeight);
        if (tx + tw * 0.6 > -40 && tx - tw * 0.6 < w + 40) {
          var windSkew = Math.sin(tSec * 1.15 + tr.phase) * 0.013 + Math.sin(tSec * 2.3 + tr.phase) * 0.005;
          ctx.save();
          ctx.translate(tx, groundY + 14 * this.scale);
          ctx.transform(1, 0, windSkew, 1, 0, 0);
          ctx.drawImage(treeImg, -tw / 2, -th, tw, th);
          ctx.restore();
        }
      }

      // 7. Ground Strip (Grass Path, Dirt, Stone & Ores)
      this._drawTiledLayer(ctx, this.assets.groundStrip, this.cameraX * this.scale, h + 6, 260 * this.scale);

      // 7b. Square Golden Destination Ripple on Path
      for (var ri = 0; ri < this.walkRipples.length; ri++) {
        var rp = this.walkRipples[ri];
        var rx = worldToScreenX(rp.x);
        var half = (1 - rp.life) * 26 * this.scale + 5 * this.scale;
        ctx.strokeStyle = "rgba(242, 206, 86, " + (rp.life * 0.88).toFixed(2) + ")";
        ctx.lineWidth = 2.2;
        ctx.strokeRect(rx - half, groundY + 2 * this.scale - half * 0.35, half * 2, half * 0.7);
      }

      // 8. Oak Fence Lampposts with Glowing Pixel Lanterns
      for (var li = 0; li < this.lampposts.length; li++) {
        var lx = worldToScreenX(this.lampposts[li]);
        if (lx > -80 && lx < w + 80) {
          this._drawLamppost(ctx, lx, groundY, this.scale, phase.lanternGlow, tSec + li);
        }
      }

      // 9. Oak Signpost near Gazebo
      var signX = worldToScreenX(2795);
      if (signX > -120 && signX < w + 120) {
        this._drawOakSignpost(ctx, signX, groundY, this.scale);
      }

      // 10. Interactive Landmarks
      for (var si = 0; si < this.stops.length; si++) {
        var st = this.stops[si];
        var sprite = this.assets[st.asset];
        var sxPos = worldToScreenX(st.x);
        if (!sprite) continue;

        var drawH = st.heightUnit * this.scale;
        var drawW = drawH * (sprite.naturalWidth / sprite.naturalHeight);
        if (sxPos + drawW * 0.6 < -60 || sxPos - drawW * 0.6 > w + 60) continue;

        var drawY = groundY - drawH + (st.id === "couple" ? 16 * this.scale : 10 * this.scale);

        if (st.id === "fox") {
          var foxBreath = Math.sin(tSec * 2.1) * 0.024;
          ctx.save();
          ctx.translate(sxPos, groundY + 10 * this.scale - this.foxBounceY * this.scale);
          ctx.scale(1 - foxBreath * 0.6, 1 + foxBreath);
          ctx.drawImage(sprite, -drawW / 2, -drawH, drawW, drawH);
          ctx.restore();
        } else if (st.id === "rsvp") {
          var usherBreath = Math.sin(tSec * 2.4) * 0.012;
          var nearUsher = this.mode === "explore" && Math.abs(this.playerX - st.x) < 220;
          var usherSway = nearUsher ? Math.sin(tSec * 4.2) * 0.022 : 0;
          ctx.save();
          ctx.translate(sxPos, groundY + 10 * this.scale);
          ctx.rotate(usherSway);
          ctx.scale(1 - usherBreath * 0.4, 1 + usherBreath);
          ctx.drawImage(sprite, -drawW / 2, -drawH, drawW, drawH);
          ctx.restore();
        } else {
          ctx.drawImage(sprite, sxPos - drawW / 2, drawY, drawW, drawH);
        }

        if (st.id === "gift" && phase.lanternGlow > 0.15) {
          this._drawPointGlow(ctx, sxPos + drawW * 0.39, drawY + drawH * 0.34, 52 * this.scale, phase.lanternGlow, tSec);
        }

        if (st.id === "couple" && phase.lanternGlow > 0.2) {
          this._drawGazeboLights(ctx, sxPos, drawY, drawW, drawH, phase.lanternGlow, tSec);
        }

        if (st.id === "fox") {
          for (var zi = 0; zi < this.zzzParticles.length; zi++) {
            var zt = this.zzzParticles[zi].t;
            var zx = sxPos - 22 * this.scale + zt * 14 * this.scale;
            var zy = groundY - 64 * this.scale - zt * 34 * this.scale;
            var za = Math.sin(zt * Math.PI) * 0.9;
            ctx.fillStyle = phase.isNight
              ? "rgba(255, 246, 214, " + za.toFixed(2) + ")"
              : "rgba(44, 34, 24, " + za.toFixed(2) + ")";
            ctx.font = "bold " + Math.round((10 + zt * 4) * this.scale) + "px 'Silkscreen', monospace";
            ctx.fillText("Z", zx, zy);
          }
        }

        // Minecraft Player-Nametag Floating Badges
        if (this.mode === "explore" && st.bubble && st.bubbleVis > 0.03) {
          var isNear = this.activeStopId === st.id;
          var bob = Math.sin(tSec * 2.4 + si) * 3 * this.scale;
          this._drawNametag(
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

      // 11. Minecraft Red Pixel Heart Particles
      for (var hi = 0; hi < this.heartBurst.length; hi++) {
        var hb = this.heartBurst[hi];
        this._drawPixelHeart(ctx, worldToScreenX(hb.x), groundY - hb.y * this.scale, hb.size * this.scale, hb.life);
      }

      // 12. Square Pixel Footstep Particles
      for (var pi = 0; pi < this.stepPuffs.length; pi++) {
        var pf = this.stepPuffs[pi];
        ctx.save();
        ctx.globalAlpha = clamp(pf.life * 0.85, 0, 1);
        ctx.fillStyle = pf.col;
        var ps = pf.size * this.scale;
        ctx.fillRect(worldToScreenX(pf.x) - ps / 2, groundY - pf.y * this.scale - ps / 2, ps, ps);
        ctx.restore();
      }

      // 13. Articulated Blocky Minecraft Character (Explore Mode)
      if (this.mode === "explore" && window.MinecraftCharacter) {
        window.MinecraftCharacter.draw(ctx, {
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

      // 14. Interactive Foreground Pixel Grass & Flowers
      this._drawForegroundGrass(ctx, groundY + 12 * this.scale, worldToScreenX, w);

      // 15. Buzzing Blocky Minecraft Bees (Daytime)
      if (phase.beeAlpha > 0.05) {
        this._drawMinecraftBees(ctx, groundY, worldToScreenX, w, phase.beeAlpha, tSec);
      }

      // 16. Atmospheric Shader Wash
      if (phase.tint[3] > 0.01) {
        ctx.fillStyle = "rgba(" + phase.tint[0] + "," + phase.tint[1] + "," + phase.tint[2] + "," + phase.tint[3].toFixed(3) + ")";
        ctx.fillRect(0, 0, w, h);
      }

      // 17. Drifting Square Sakura Blossom Petals
      if (phase.petalAlpha > 0.04) {
        for (var pt = 0; pt < this.petals.length; pt++) {
          var pet = this.petals[pt];
          ctx.globalAlpha = phase.petalAlpha * 0.88;
          ctx.fillStyle = pet.color;
          ctx.fillRect(pet.x, pet.y, pet.size, pet.size);
        }
        ctx.globalAlpha = 1;
      }

      // 18. Glowing Square Fireflies & XP Orbs (Senja & Malam)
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
          var colRgb = ff.isGreenXp ? "164, 245, 118" : "255, 232, 134";
          var grad = ctx.createRadialGradient(fx, fy, 1, fx, fy, ff.size * 3.6);
          grad.addColorStop(0, "rgba(" + colRgb + ", " + alpha.toFixed(2) + ")");
          grad.addColorStop(1, "rgba(" + colRgb + ", 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(fx, fy, ff.size * 3.6, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(255, 252, 224, " + alpha.toFixed(2) + ")";
          ctx.fillRect(fx - ff.size / 2, fy - ff.size / 2, ff.size, ff.size);
        }
        ctx.restore();
      }

      ctx.restore();
    }

    _drawSunbeams(ctx, sx, sy, w, h, alpha, tSec) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (var i = 0; i < 3; i++) {
        var sway = Math.sin(tSec * 0.45 + i * 1.3) * 34;
        var bx = sx + (i - 1) * 180 + sway;
        var rayGrad = ctx.createLinearGradient(sx, sy, bx, h * 0.86);
        rayGrad.addColorStop(0, "rgba(255, 246, 200, " + (alpha * 0.4).toFixed(3) + ")");
        rayGrad.addColorStop(1, "rgba(255, 246, 200, 0)");
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(sx - 20, sy);
        ctx.lineTo(sx + 20, sy);
        ctx.lineTo(bx + 150, h * 0.88);
        ctx.lineTo(bx - 120, h * 0.88);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    _drawBlockCloud(ctx, x, y, w, h, alpha) {
      ctx.save();
      ctx.fillStyle = "rgba(244, 248, 255, " + alpha.toFixed(2) + ")";
      ctx.fillRect(x, y, w, h);
      ctx.fillRect(x + 18, y - 10, w - 36, 10);
      ctx.fillStyle = "rgba(202, 218, 236, " + (alpha * 0.7).toFixed(2) + ")";
      ctx.fillRect(x, y + h - 5, w, 5);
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

    _drawLamppost(ctx, x, groundY, sc, glow, phase) {
      ctx.save();
      ctx.translate(x, groundY + 6 * sc);
      ctx.scale(sc, sc);

      ctx.fillStyle = "rgba(24, 20, 16, 0.25)";
      ctx.fillRect(-10, -2, 20, 4);

      // Oak fence post + overhang arm
      ctx.fillStyle = "#8a643b";
      ctx.strokeStyle = "#3a2818";
      ctx.lineWidth = 2;
      ctx.fillRect(-4, -155, 8, 155);
      ctx.strokeRect(-4, -155, 8, 155);
      ctx.fillRect(-4, -155, 22, 6);
      ctx.strokeRect(-4, -155, 22, 6);

      // Hanging Minecraft Pixel Lantern
      ctx.fillStyle = "#3f444c";
      ctx.fillRect(9, -149, 12, 4);
      ctx.fillRect(9, -135, 12, 4);
      ctx.fillStyle = "#ffe68a";
      ctx.fillRect(11, -145, 8, 10);
      ctx.fillStyle = "#fff8d4";
      ctx.fillRect(13, -143, 4, 6);

      if (glow > 0.05) {
        this._drawPointGlow(ctx, 15, -140, 76, glow, phase);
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

    _drawOakSignpost(ctx, x, groundY, sc) {
      var cfg = window.WEDDING_CONFIG || {};
      var initials = (cfg.couple && cfg.couple.initials) || "N & R";
      ctx.save();
      ctx.translate(x, groundY + 6 * sc);
      ctx.scale(sc, sc);

      ctx.fillStyle = "#8a643b";
      ctx.strokeStyle = "#3a2818";
      ctx.lineWidth = 2;
      ctx.fillRect(-3, -64, 6, 64);
      ctx.strokeRect(-3, -64, 6, 64);

      ctx.fillStyle = "#c4945a";
      ctx.fillRect(-26, -94, 52, 32);
      ctx.strokeRect(-26, -94, 52, 32);

      ctx.fillStyle = "#2b1d12";
      ctx.font = "bold 11px 'Silkscreen', monospace";
      ctx.textAlign = "center";
      ctx.fillText(initials, 0, -74);
      ctx.restore();
    }

    _drawGazeboLights(ctx, cx, drawY, drawW, drawH, glow, tSec) {
      var pts = [0.24, 0.42, 0.58, 0.76];
      for (var i = 0; i < pts.length; i++) {
        var gx = cx - drawW / 2 + drawW * pts[i];
        var gy = drawY + drawH * 0.46;
        this._drawPointGlow(ctx, gx, gy, 38 * this.scale, glow * 0.85, tSec + i * 1.1);
      }
    }

    _drawForegroundGrass(ctx, baseY, worldToScreenX, w) {
      ctx.save();
      for (var i = 0; i < this.fgGrass.length; i++) {
        var g = this.fgGrass[i];
        var sx = worldToScreenX(g.x);
        if (sx < -30 || sx > w + 30) continue;
        var bh = g.h * this.scale;
        var tipX = sx + g.bend * bh * 0.95;
        var tipY = baseY - bh;

        ctx.strokeStyle = g.col;
        ctx.lineWidth = 3 * this.scale;
        ctx.beginPath();
        ctx.moveTo(sx, baseY);
        ctx.quadraticCurveTo(sx + g.bend * bh * 0.35, baseY - bh * 0.55, tipX, tipY);
        ctx.stroke();

        if (g.hasFlower) {
          var fs = 5 * this.scale;
          ctx.fillStyle = g.flowerCol;
          ctx.fillRect(tipX - fs / 2, tipY - fs / 2, fs, fs);
        }
      }
      ctx.restore();
    }

    _drawMinecraftBees(ctx, groundY, worldToScreenX, w, alpha, tSec) {
      ctx.save();
      ctx.globalAlpha = alpha;
      for (var i = 0; i < this.bees.length; i++) {
        var bf = this.bees[i];
        var sx = worldToScreenX(bf.x);
        if (sx < -40 || sx > w + 40) continue;
        var sy = groundY - (bf.baseY + Math.sin(tSec * 2.8 + bf.phase) * 16) * this.scale;
        var wingH = (3 + Math.abs(Math.sin(tSec * 18 + bf.phase)) * 5) * this.scale;

        ctx.save();
        ctx.translate(sx, sy);
        ctx.scale(this.scale * (bf.speed >= 0 ? 1 : -1), this.scale);
        // Translucent wings
        ctx.fillStyle = "rgba(232, 246, 255, 0.85)";
        ctx.fillRect(-3, -4 - wingH / this.scale, 6, wingH / this.scale);
        // Yellow & dark brown striped blocky bee body
        ctx.fillStyle = "#f2c238";
        ctx.strokeStyle = "#2f2219";
        ctx.lineWidth = 1.2;
        ctx.fillRect(-7, -4, 14, 9);
        ctx.fillStyle = "#3a281e";
        ctx.fillRect(-3, -4, 3, 9);
        ctx.fillRect(2, -4, 3, 9);
        ctx.strokeRect(-7, -4, 14, 9);
        // Tiny blue eyes
        ctx.fillStyle = "#52c6e8";
        ctx.fillRect(5, -2, 2, 2);
        ctx.restore();
      }
      ctx.restore();
    }

    _drawNametag(ctx, x, y, text, sc, active, visAlpha) {
      ctx.save();
      var popScale = 0.84 + 0.16 * visAlpha;
      ctx.translate(x, y);
      ctx.scale(popScale, popScale);
      ctx.globalAlpha = clamp(visAlpha, 0, 1);

      ctx.font = "bold " + Math.round(11 * sc) + "px 'Silkscreen', monospace";
      var padX = 12 * sc;
      var textW = ctx.measureText(text).width;
      var boxW = textW + padX * 2;
      var boxH = 26 * sc;
      var rx = -boxW / 2;
      var ry = -boxH;

      // Minecraft translucent nametag plate + crisp pixel border
      ctx.fillStyle = active ? "rgba(60, 133, 39, 0.94)" : "rgba(22, 22, 26, 0.78)";
      ctx.fillRect(rx, ry, boxW, boxH);
      ctx.strokeStyle = active ? "#f5d76e" : "rgba(255, 255, 255, 0.28)";
      ctx.lineWidth = 2;
      ctx.strokeRect(rx, ry, boxW, boxH);

      // Little pixel pointer
      ctx.fillStyle = active ? "rgba(60, 133, 39, 0.94)" : "rgba(22, 22, 26, 0.78)";
      ctx.fillRect(-3 * sc, ry + boxH, 6 * sc, 4 * sc);

      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 0, ry + boxH / 2 + 0.5);
      ctx.restore();
    }

    _drawPixelHeart(ctx, x, y, unit, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = "#df3838";
      // Classic 5x4 Minecraft pixel heart
      ctx.fillRect(-2.5 * unit, -1.5 * unit, 2 * unit, 2 * unit);
      ctx.fillRect(0.5 * unit, -1.5 * unit, 2 * unit, 2 * unit);
      ctx.fillRect(-2.5 * unit, 0.5 * unit, 5 * unit, 1.5 * unit);
      ctx.fillRect(-1.5 * unit, 2 * unit, 3 * unit, 1 * unit);
      ctx.fillRect(-0.5 * unit, 3 * unit, 1 * unit, 1 * unit);
      ctx.restore();
    }
  }

  window.MinecraftWorldEngine = MinecraftWorldEngine;
})();
