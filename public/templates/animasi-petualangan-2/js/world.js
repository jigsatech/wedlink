/**
 * ============================================================================
 * PAINTED WORLD ENGINE — "Lembah Senja" (Fluid Game-Grade Edition)
 * Mesin dunia interaktif 2.5D side-scrolling di atas HTML5 <canvas>.
 * - Fisika kecepatan, akselerasi, inersia sentuhan & scroll halus.
 * - Kamera look-ahead berbasis pegas eksponensial (frame-rate independent).
 * - Karakter artikulasi 2D (tulang kaki, tangan, napas, kedip, ayunan rok/rambut).
 * - Dunia hidup: angin pohon & rumput interaktif, kupu-kupu, sinar mentari,
 *   napas & lompatan rubah, lentera berkedip, serta riak klik jalan.
 * ============================================================================
 */
(function () {
  var TIME_PHASES = [
    {
      id: "pagi",
      label: "Pagi",
      skyTop: [130, 193, 232],
      skyMid: [195, 226, 238],
      skyBot: [253, 231, 198],
      tint: [255, 244, 222, 0.06],
      starAlpha: 0,
      sunAlpha: 0.92,
      sunYRatio: 0.34,
      sunXRatio: 0.24,
      sunColor: [255, 247, 206],
      moonAlpha: 0,
      lanternGlow: 0.18,
      fireflyAlpha: 0,
      petalAlpha: 0.55,
      birdAlpha: 0.45,
      butterflyAlpha: 0.85,
      rayAlpha: 0.24,
      isNight: false
    },
    {
      id: "siang",
      label: "Siang",
      skyTop: [96, 174, 229],
      skyMid: [164, 214, 241],
      skyBot: [232, 244, 236],
      tint: [255, 255, 248, 0.0],
      starAlpha: 0,
      sunAlpha: 1,
      sunYRatio: 0.17,
      sunXRatio: 0.52,
      sunColor: [255, 250, 216],
      moonAlpha: 0,
      lanternGlow: 0.06,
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
      skyTop: [92, 95, 148],
      skyMid: [212, 134, 126],
      skyBot: [249, 200, 140],
      tint: [232, 138, 92, 0.14],
      starAlpha: 0.22,
      sunAlpha: 0.95,
      sunYRatio: 0.42,
      sunXRatio: 0.78,
      sunColor: [255, 194, 122],
      moonAlpha: 0.2,
      lanternGlow: 0.68,
      fireflyAlpha: 0.45,
      petalAlpha: 0.45,
      birdAlpha: 0.85,
      butterflyAlpha: 0.35,
      rayAlpha: 0.28,
      isNight: false
    },
    {
      id: "malam",
      label: "Malam",
      skyTop: [19, 28, 54],
      skyMid: [35, 51, 88],
      skyBot: [67, 87, 125],
      tint: [24, 34, 68, 0.26],
      starAlpha: 0.95,
      sunAlpha: 0,
      sunYRatio: 0.65,
      sunXRatio: 0.85,
      sunColor: [255, 210, 140],
      moonAlpha: 0.96,
      lanternGlow: 1.0,
      fireflyAlpha: 1.0,
      petalAlpha: 0.15,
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

  class PaintedWorldEngine {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.opts = opts || {};

      this.worldLength = 3400;
      this.mode = "cover"; // "cover" | "explore"
      this.character = "man"; // "man" | "woman"
      this.manualTimeIndex = null;
      this.timeBlend = 2.65;

      // Player & Camera Physics (logical world units)
      this.playerX = 110;
      this.playerVelX = 0;
      this.cameraX = 2720;
      this.camLead = 0;
      this.facing = 1;
      this.facingScale = 1; // smoothly eases between -1 and 1
      this.walkPhase = 0;
      this.prevWalkStep = 0;
      this.moveBlend = 0; // 0 = idle, 1 = walking
      this.holdDir = 0;
      this.keysHeld = { left: false, right: false };
      this.autoWalkTarget = null;

      // Blink & Fox Micro-Animation
      this.nextBlinkAt = 2.4;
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
      this.svgCache = {};
      this.stops = this._buildStops();
      this.trees = [
        { x: 42, scale: 1.02, phase: 0.2 },
        { x: 660, scale: 0.96, phase: 1.4 },
        { x: 1580, scale: 1.08, phase: 2.5 },
        { x: 2180, scale: 0.92, phase: 0.8 },
        { x: 2740, scale: 0.98, phase: 1.9 },
        { x: 3500, scale: 1.05, phase: 3.1 }
      ];
      this.lampposts = [210, 1140, 1680, 2320, 2860];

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
          heightUnit: 255,
          bubble: "Sambutan",
          action: "Buka Undangan",
          bubbleOffset: 242,
          bubbleVis: 0
        },
        {
          id: "story",
          x: 960,
          radius: 155,
          asset: "propStoryboard",
          heightUnit: 270,
          bubble: "Profil & Galeri",
          action: "Profil & Galeri",
          bubbleOffset: 256,
          bubbleVis: 0
        },
        {
          id: "fox",
          x: 1380,
          radius: 115,
          asset: "propFox",
          heightUnit: 102,
          bubble: null,
          action: "Sapa Rubah Lucu",
          bubbleOffset: 100,
          bubbleVis: 0
        },
        {
          id: "rsvp",
          x: 1860,
          radius: 145,
          asset: "propConcierge",
          heightUnit: 215,
          bubble: "Acara & RSVP",
          action: "Jadwal & RSVP",
          bubbleOffset: 222,
          bubbleVis: 0
        },
        {
          id: "gift",
          x: 2480,
          radius: 155,
          asset: "propGiftCart",
          heightUnit: 205,
          bubble: "Kado & Amplop",
          action: "Kirim Hadiah",
          bubbleOffset: 205,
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
          bubbleOffset: 295,
          bubbleVis: 0
        }
      ];
    }

    _initParticles() {
      var i;
      this.stars = [];
      for (i = 0; i < 68; i++) {
        this.stars.push({
          rx: Math.random(),
          ry: 0.04 + Math.random() * 0.44,
          size: 0.9 + Math.random() * 1.7,
          phase: Math.random() * Math.PI * 2
        });
      }

      this.clouds = [];
      for (i = 0; i < 7; i++) {
        this.clouds.push({
          x: i * 520 + Math.random() * 160,
          yRatio: 0.1 + Math.random() * 0.22,
          scale: 0.75 + Math.random() * 0.65,
          speed: 4 + Math.random() * 6
        });
      }

      this.petals = [];
      for (i = 0; i < 30; i++) {
        this.petals.push({
          x: Math.random() * 1600,
          y: Math.random() * 650,
          vx: -14 - Math.random() * 18,
          vy: 15 + Math.random() * 18,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 2.2,
          swayPhase: Math.random() * Math.PI * 2,
          size: 3.5 + Math.random() * 3.5,
          color: i % 3 === 0 ? "#f7c4b8" : i % 3 === 1 ? "#f29fb5" : "#ffe2da"
        });
      }

      this.fireflies = [];
      for (i = 0; i < 34; i++) {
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
          yRatio: 0.16 + (i % 3) * 0.06,
          speed: 22 + (i % 2) * 8,
          flapOffset: i * 1.2
        });
      }

      // Fluttering painted butterflies along garden path
      this.butterflies = [
        { x: 460, baseY: 92, phase: 0.4, speed: 24, colA: "#f7d488", colB: "#e8986b" },
        { x: 1180, baseY: 118, phase: 1.9, speed: -20, colA: "#f7c5d2", colB: "#d97a9a" },
        { x: 2040, baseY: 102, phase: 3.1, speed: 22, colA: "#d3e6c3", colB: "#7aa677" },
        { x: 2680, baseY: 110, phase: 4.5, speed: -25, colA: "#f9dfc6", colB: "#d4986a" }
      ];

      // Interactive foreground grass blades & tiny blossoms
      this.fgGrass = [];
      for (var gx = 30; gx < this.worldLength + 140; gx += 38) {
        this.fgGrass.push({
          x: gx + (Math.random() - 0.5) * 14,
          h: 16 + Math.random() * 18,
          bend: 0,
          bendVel: 0,
          phase: gx * 0.015,
          hasFlower: Math.random() < 0.28,
          flowerCol: Math.random() < 0.5 ? "#fff6e6" : "#f4b1a3",
          col: Math.random() < 0.5 ? "#4a733f" : "#679252"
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
        propSakura: "assets/prop-sakura-tree.webp",
        propMailbox: "assets/prop-arch-mailbox.webp",
        propStoryboard: "assets/prop-storyboard.webp",
        propFox: "assets/prop-fox.svg",
        propConcierge: "assets/prop-concierge.svg",
        propGiftCart: "assets/prop-gift-cart.svg",
        propGazebo: "assets/prop-gazebo-couple.svg"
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
          var src = manifest[key];
          var img = new Image();
          img.onload = () => {
            this.assets[key] = img;
            if (src.endsWith(".svg")) {
              this._cacheSvgBitmap(key, img);
            }
            finishOne();
          };
          img.onerror = () => {
            this.assets[key] = null;
            finishOne();
          };
          img.src = src;
        });
      });
    }

    _cacheSvgBitmap(key, img) {
      try {
        var w = (img.naturalWidth || 300) * 2;
        var h = (img.naturalHeight || 300) * 2;
        var off = document.createElement("canvas");
        off.width = w;
        off.height = h;
        var octx = off.getContext("2d");
        octx.drawImage(img, 0, 0, w, h);
        this.svgCache[key] = off;
      } catch (_e) {
        this.svgCache[key] = img;
      }
    }

    _getSprite(key) {
      return this.svgCache[key] || this.assets[key] || null;
    }

    _bindEvents() {
      window.addEventListener("resize", () => this._resize());

      // Smooth wheel velocity impulse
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

      // Touch drag with velocity flick momentum + tap-on-path to walk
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
          // Tap-to-walk on path
          var worldX = this.cameraX + touchStartX / this.scale;
          this._walkToWorldX(worldX);
        } else {
          this.playerVelX = clamp(touchVel, -480, 480);
        }
      });

      // Mouse click on canvas path to walk smoothly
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

      // Continuous held keyboard navigation (zero OS key-repeat stutter)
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
      this.foxBounceVel = 165; // joyful hop!
      for (var i = 0; i < 10; i++) {
        this.heartBurst.push({
          x: foxStop.x + (Math.random() - 0.5) * 48,
          y: 66 + Math.random() * 24,
          vx: (Math.random() - 0.5) * 30,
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
      // Natural periodic blinking
      if (tSec >= this.nextBlinkAt) {
        var blinkElapsed = tSec - this.nextBlinkAt;
        if (blinkElapsed < 0.14) {
          this.blinkAmount = Math.sin((blinkElapsed / 0.14) * Math.PI);
        } else {
          this.blinkAmount = 0;
          this.nextBlinkAt = tSec + 2.8 + Math.random() * 2.6;
        }
      }

      // Fox bounce spring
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

        // Smooth Acceleration / Friction / Auto-walk velocity
        if (inputDir !== 0) {
          var targetSpeed = inputDir * 300;
          this.playerVelX = damp(this.playerVelX, targetSpeed, 9.5, dt);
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
          // Smooth inertia coasting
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

          // Sync dust/petal puffs precisely with foot contact crossings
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
                size: 2.6 + Math.random() * 2.8
              });
            }
          }
        } else {
          // Gently relax walkPhase toward neutral stance (multiples of PI)
          var neutral = Math.round(this.walkPhase / Math.PI) * Math.PI;
          this.walkPhase = damp(this.walkPhase, neutral, 10, dt);
          this.prevWalkStep = Math.floor(this.walkPhase / Math.PI);
        }

        // Smooth character pivot turn
        this.facingScale = damp(this.facingScale, this.facing, 13, dt);

        // Cinematic Look-Ahead Spring Camera
        var targetLead = movingNow ? this.facing * clamp(speedAbs * 0.19, 15, 62) : 0;
        this.camLead = damp(this.camLead, targetLead, 3.2, dt);

        var viewWidthUnits = this.w / this.scale;
        var anchorRatio = this.w < 640 ? 0.30 : 0.34;
        var desiredCam = this.playerX + this.camLead - viewWidthUnits * anchorRatio;
        var maxCam = Math.max(0, this.worldLength + 180 - viewWidthUnits);
        desiredCam = clamp(desiredCam, 0, maxCam);
        this.cameraX = damp(this.cameraX, desiredCam, 6.2, dt);
      } else {
        // Cover mode centers gracefully on Gazebo finale
        var viewUnitsCover = this.w / this.scale;
        var gazeboCenter = 3115 - viewUnitsCover * 0.5;
        this.cameraX = clamp(gazeboCenter, 0, Math.max(0, this.worldLength + 180 - viewUnitsCover));
      }

      // Time-of-day interpolation
      var targetTime;
      if (this.mode === "cover") {
        targetTime = 2.78;
      } else if (this.manualTimeIndex !== null) {
        targetTime = this.manualTimeIndex;
      } else {
        targetTime = clamp(((this.playerX - 180) / (this.worldLength - 460)) * 3.0, 0, 3);
      }
      this.timeBlend = damp(this.timeBlend, targetTime, 2.8, dt);

      // Update active stop & bubble visibility animations
      if (this.mode === "explore") {
        var nearest = null;
        var bestDist = Infinity;
        for (var i = 0; i < this.stops.length; i++) {
          var st = this.stops[i];
          var d = Math.abs(this.playerX - st.x);
          var nearBubble = d < 360 ? 1 : 0;
          st.bubbleVis = damp(st.bubbleVis, nearBubble, 8, dt);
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

      // Notify HUD time state
      var curPhase = this._samplePhase();
      if (curPhase.label !== this.lastTimeLabel || curPhase.isNight !== this.isNightMode) {
        this.lastTimeLabel = curPhase.label;
        this.isNightMode = curPhase.isNight;
        if (typeof this.opts.onTimeChange === "function") {
          this.opts.onTimeChange(curPhase);
        }
      }

      // Update particles & interactive foreground grass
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

      // Foreground grass bends gently away when character walks past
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
        sp.vy -= 22 * dt;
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

      // 3. Sun, Moon & Soft God-Rays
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

        ctx.fillStyle = "rgba(218, 206, 168, " + (0.42 * phase.moonAlpha) + ")";
        ctx.beginPath();
        ctx.arc(mx - 6, my - 4, 4.5, 0, Math.PI * 2);
        ctx.arc(mx + 7, my + 5, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Drifting Soft Painted Clouds (Parallax 0.15x)
      for (var c = 0; c < this.clouds.length; c++) {
        var cl = this.clouds[c];
        var cx = ((cl.x - this.cameraX * 0.15 * this.scale) % (w + 520)) - 160;
        var cy = cl.yRatio * h;
        this._drawCloud(ctx, cx, cy, cl.scale, phase.starAlpha > 0.5 ? 0.25 : 0.72);
      }

      // 5. Distant Sunset Birds
      if (phase.birdAlpha > 0.05) {
        ctx.strokeStyle = "rgba(74, 58, 48, " + (phase.birdAlpha * 0.65).toFixed(2) + ")";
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

      // 6. Parallax Distant Mountains & Tea Hills (0.35x)
      this._drawTiledLayer(ctx, this.assets.bgMountains, this.cameraX * 0.35 * this.scale, groundY + 40 * this.scale, 340 * this.scale);

      var worldToScreenX = (wx) => (wx - this.cameraX) * this.scale;

      // 7. Wind-Swaying Sakura & Bougainvillea Trees
      var treeImg = this.assets.propSakura;
      if (treeImg) {
        for (var ti = 0; ti < this.trees.length; ti++) {
          var tr = this.trees[ti];
          var tx = worldToScreenX(tr.x);
          var th = 370 * tr.scale * this.scale;
          var tw = th * (treeImg.naturalWidth / treeImg.naturalHeight);
          if (tx + tw * 0.6 > -40 && tx - tw * 0.6 < w + 40) {
            var windSkew = Math.sin(tSec * 1.15 + tr.phase) * 0.014 + Math.sin(tSec * 2.3 + tr.phase) * 0.006;
            ctx.save();
            ctx.translate(tx, groundY + 16 * this.scale);
            ctx.transform(1, 0, windSkew, 1, 0, 0);
            ctx.drawImage(treeImg, -tw / 2, -th, tw, th);
            ctx.restore();
          }
        }
      }

      // 8. Ground Strip (Grass, Path, Soil & Roots)
      this._drawTiledLayer(ctx, this.assets.groundStrip, this.cameraX * this.scale, h + 6, 260 * this.scale);

      // 8b. Tap-to-Walk Destination Ripples on Path
      for (var ri = 0; ri < this.walkRipples.length; ri++) {
        var rp = this.walkRipples[ri];
        var rx = worldToScreenX(rp.x);
        var rad = (1 - rp.life) * 28 * this.scale + 4 * this.scale;
        ctx.strokeStyle = "rgba(212, 160, 74, " + (rp.life * 0.85).toFixed(2) + ")";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(rx, groundY + 4 * this.scale, rad, rad * 0.36, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 9. Procedural Vintage Garden Lampposts
      for (var li = 0; li < this.lampposts.length; li++) {
        var lx = worldToScreenX(this.lampposts[li]);
        if (lx > -80 && lx < w + 80) {
          this._drawLamppost(ctx, lx, groundY, this.scale, phase.lanternGlow, tSec + li);
        }
      }

      // 10. Floral Welcome Easel near Gazebo
      var easelX = worldToScreenX(2795);
      if (easelX > -120 && easelX < w + 120) {
        this._drawWelcomeEasel(ctx, easelX, groundY, this.scale);
      }

      // 11. Interactive Landmarks with Living Breathing / Shimmer
      for (var si = 0; si < this.stops.length; si++) {
        var st = this.stops[si];
        var sprite = this._getSprite(st.asset);
        var sxPos = worldToScreenX(st.x);
        if (!sprite) continue;

        var sw = sprite.width || sprite.naturalWidth || 200;
        var sh = sprite.height || sprite.naturalHeight || 200;
        var drawH = st.heightUnit * this.scale;
        var drawW = drawH * (sw / sh);

        if (sxPos + drawW * 0.6 < -60 || sxPos - drawW * 0.6 > w + 60) continue;

        var drawY = groundY - drawH + (st.id === "couple" ? 18 * this.scale : 10 * this.scale);

        if (st.id === "fox") {
          // Breathing squish/stretch + joyful hop
          var foxBreath = Math.sin(tSec * 2.1) * 0.025;
          ctx.save();
          ctx.translate(sxPos, groundY + 10 * this.scale - this.foxBounceY * this.scale);
          ctx.scale(1 - foxBreath * 0.6, 1 + foxBreath);
          ctx.drawImage(sprite, -drawW / 2, -drawH, drawW, drawH);
          ctx.restore();
        } else if (st.id === "rsvp") {
          // Usher gentle breathing + friendly greeting sway when near player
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

        // Gift cart paper lantern warm pulse
        if (st.id === "gift" && phase.lanternGlow > 0.15) {
          this._drawCartLanternGlow(ctx, sxPos + drawW * 0.37, drawY + drawH * 0.37, phase.lanternGlow, tSec);
        }

        // Gazebo fairy-light additive shimmer
        if (st.id === "couple" && phase.lanternGlow > 0.2) {
          this._drawGazeboLights(ctx, sxPos, drawY, drawW, drawH, phase.lanternGlow, tSec);
        }

        // Fox sleeping Zzz
        if (st.id === "fox") {
          for (var zi = 0; zi < this.zzzParticles.length; zi++) {
            var zt = this.zzzParticles[zi].t;
            var zx = sxPos - 18 * this.scale + zt * 14 * this.scale;
            var zy = groundY - 68 * this.scale - zt * 36 * this.scale;
            var za = Math.sin(zt * Math.PI) * 0.85;
            ctx.fillStyle = phase.isNight
              ? "rgba(255, 246, 214, " + za.toFixed(2) + ")"
              : "rgba(62, 47, 35, " + za.toFixed(2) + ")";
            ctx.font = "bold " + Math.round((11 + zt * 5) * this.scale) + "px 'Plus Jakarta Sans', sans-serif";
            ctx.fillText("Z", zx, zy);
          }
        }

        // Animated blooming speech bubble
        if (this.mode === "explore" && st.bubble && st.bubbleVis > 0.03) {
          var isNear = this.activeStopId === st.id;
          var bob = Math.sin(tSec * 2.4 + si) * 3.2 * this.scale;
          this._drawSpeechPill(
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

      // 12. Heart Burst Particles
      for (var hi = 0; hi < this.heartBurst.length; hi++) {
        var hb = this.heartBurst[hi];
        this._drawHeart(ctx, worldToScreenX(hb.x), groundY - hb.y * this.scale, hb.size * this.scale, hb.life);
      }

      // 13. Walking Step Dust/Petal Puffs
      for (var pi = 0; pi < this.stepPuffs.length; pi++) {
        var pf = this.stepPuffs[pi];
        ctx.fillStyle = "rgba(253, 240, 218, " + (pf.life * 0.65).toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(worldToScreenX(pf.x), groundY - pf.y * this.scale, pf.size * this.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      // 14. Articulated Player Character (Explore Mode)
      if (this.mode === "explore" && window.ArticulatedCharacter) {
        window.ArticulatedCharacter.draw(ctx, {
          type: this.character,
          x: worldToScreenX(this.playerX),
          groundY: groundY + 5 * this.scale,
          height: 166 * this.scale,
          walkPhase: this.walkPhase,
          moveBlend: this.moveBlend,
          speedNorm: clamp(Math.abs(this.playerVelX) / 290, 0, 1.25),
          facingScale: this.facingScale,
          tSec: tSec,
          blinkAmount: this.blinkAmount
        });
      }

      // 14b. Interactive Foreground Grass & Wildflowers bending around character
      this._drawForegroundGrass(ctx, groundY + 12 * this.scale, worldToScreenX, w);

      // 15. Fluttering Butterflies (Daytime)
      if (phase.butterflyAlpha > 0.05) {
        this._drawButterflies(ctx, groundY, worldToScreenX, w, phase.butterflyAlpha, tSec);
      }

      // 16. Atmospheric Color Wash
      if (phase.tint[3] > 0.01) {
        ctx.fillStyle = "rgba(" + phase.tint[0] + "," + phase.tint[1] + "," + phase.tint[2] + "," + phase.tint[3].toFixed(3) + ")";
        ctx.fillRect(0, 0, w, h);
      }

      // 17. Drifting Sakura Petals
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
        ctx.lineWidth = 2 * this.scale;
        ctx.beginPath();
        ctx.moveTo(sx, baseY);
        ctx.quadraticCurveTo(sx + g.bend * bh * 0.35, baseY - bh * 0.55, tipX, tipY);
        ctx.stroke();

        if (g.hasFlower) {
          ctx.fillStyle = g.flowerCol;
          ctx.beginPath();
          ctx.arc(tipX, tipY, 2.7 * this.scale, 0, Math.PI * 2);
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
        // Wings
        ctx.fillStyle = bf.colA;
        ctx.strokeStyle = "#3e2f23";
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

      ctx.fillStyle = "rgba(42, 30, 20, 0.2)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#3e2f23";
      ctx.lineWidth = 2;
      ctx.fillStyle = "#56493f";
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(-4, -34);
      ctx.lineTo(-2.5, -155);
      ctx.lineTo(2.5, -155);
      ctx.lineTo(4, -34);
      ctx.lineTo(6, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffe99e";
      ctx.beginPath();
      ctx.moveTo(-10, -176);
      ctx.lineTo(10, -176);
      ctx.lineTo(7, -155);
      ctx.lineTo(-7, -155);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#4f4238";
      ctx.beginPath();
      ctx.moveTo(-13, -176);
      ctx.lineTo(0, -190);
      ctx.lineTo(13, -176);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (glow > 0.05) {
        var shimmer = 0.88 + 0.12 * Math.sin(phase * 3.1);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        var grad = ctx.createRadialGradient(0, -166, 4, 0, -166, 86 * shimmer);
        grad.addColorStop(0, "rgba(255, 232, 148, " + (0.72 * glow * shimmer).toFixed(2) + ")");
        grad.addColorStop(0.45, "rgba(247, 193, 96, " + (0.28 * glow).toFixed(2) + ")");
        grad.addColorStop(1, "rgba(247, 193, 96, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, -166, 86 * shimmer, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    _drawCartLanternGlow(ctx, x, y, glow, tSec) {
      var pulse = 0.85 + 0.15 * Math.sin(tSec * 2.8);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      var grad = ctx.createRadialGradient(x, y, 2, x, y, 52 * this.scale * pulse);
      grad.addColorStop(0, "rgba(255, 236, 158, " + (0.65 * glow * pulse).toFixed(2) + ")");
      grad.addColorStop(1, "rgba(247, 193, 96, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, 52 * this.scale * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawWelcomeEasel(ctx, x, groundY, sc) {
      var cfg = window.WEDDING_CONFIG || {};
      var initials = (cfg.couple && cfg.couple.initials) || "N & R";
      ctx.save();
      ctx.translate(x, groundY + 6 * sc);
      ctx.scale(sc, sc);

      ctx.strokeStyle = "#7a5332";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(0, -108);
      ctx.lineTo(22, 0);
      ctx.moveTo(0, -108);
      ctx.lineTo(0, -8);
      ctx.stroke();

      ctx.fillStyle = "#fdf7ec";
      ctx.strokeStyle = "#3e2f23";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-28, -94, 56, 66, 4);
      ctx.fill();
      ctx.stroke();

      var blooms = [
        { cx: -16, cy: -94, r: 5.5, col: "#f4b1a3" },
        { cx: -5, cy: -97, r: 6, col: "#e586a2" },
        { cx: 7, cy: -97, r: 5.5, col: "#fff3e2" },
        { cx: 18, cy: -93, r: 5.5, col: "#f4b1a3" }
      ];
      for (var i = 0; i < blooms.length; i++) {
        ctx.fillStyle = blooms[i].col;
        ctx.beginPath();
        ctx.arc(blooms[i].cx, blooms[i].cy, blooms[i].r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.fillStyle = "#3e2f23";
      ctx.font = "italic 600 14px 'Cormorant Garamond', Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(initials, 0, -56);
      ctx.restore();
    }

    _drawGazeboLights(ctx, cx, drawY, drawW, drawH, glow, tSec) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      var pts = [
        [0.25, 0.45],
        [0.37, 0.47],
        [0.5, 0.45],
        [0.63, 0.47],
        [0.75, 0.45]
      ];
      for (var i = 0; i < pts.length; i++) {
        var shimmer = 0.72 + 0.28 * Math.sin(tSec * 2.6 + i * 1.15);
        var gx = cx - drawW / 2 + drawW * pts[i][0];
        var gy = drawY + drawH * pts[i][1];
        var grad = ctx.createRadialGradient(gx, gy, 2, gx, gy, 36 * this.scale * shimmer);
        grad.addColorStop(0, "rgba(255, 236, 158, " + (0.68 * glow * shimmer).toFixed(2) + ")");
        grad.addColorStop(1, "rgba(255, 210, 110, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(gx, gy, 36 * this.scale * shimmer, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawSpeechPill(ctx, x, y, text, sc, active, visAlpha) {
      ctx.save();
      var popScale = 0.82 + 0.18 * visAlpha;
      ctx.translate(x, y);
      ctx.scale(popScale, popScale);
      ctx.globalAlpha = clamp(visAlpha, 0, 1);

      ctx.font = "600 " + Math.round(12.5 * sc) + "px 'Plus Jakarta Sans', sans-serif";
      var padX = 13 * sc;
      var textW = ctx.measureText(text).width;
      var pillW = textW + padX * 2;
      var pillH = 28 * sc;
      var rx = -pillW / 2;
      var ry = -pillH;

      ctx.fillStyle = "rgba(38, 50, 49, 0.16)";
      ctx.beginPath();
      ctx.roundRect(rx, ry + 3 * sc, pillW, pillH, 14 * sc);
      ctx.fill();

      ctx.fillStyle = active ? "#263231" : "rgba(253, 248, 240, 0.96)";
      ctx.strokeStyle = active ? "#d4a04a" : "rgba(62, 47, 35, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(rx, ry, pillW, pillH, 14 * sc);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = active ? "#263231" : "rgba(253, 248, 240, 0.96)";
      ctx.beginPath();
      ctx.moveTo(-5 * sc, ry + pillH - 1);
      ctx.lineTo(5 * sc, ry + pillH - 1);
      ctx.lineTo(0, ry + pillH + 6 * sc);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = active ? "#fdf8f0" : "#263231";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 0, ry + pillH / 2 + 0.5);
      ctx.restore();
    }

    _drawHeart(ctx, x, y, size, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = "#c8644b";
      ctx.beginPath();
      ctx.moveTo(0, size * 0.3);
      ctx.bezierCurveTo(-size, -size * 0.4, -size * 0.5, -size, 0, -size * 0.35);
      ctx.bezierCurveTo(size * 0.5, -size, size, -size * 0.4, 0, size * 0.3);
      ctx.fill();
      ctx.restore();
    }
  }

  window.PaintedWorldEngine = PaintedWorldEngine;
})();
