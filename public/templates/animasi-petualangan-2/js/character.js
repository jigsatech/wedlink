/**
 * ============================================================================
 * ARTICULATED CHARACTER RENDERER — "Lembah Senja"
 * Menggambar karakter Tamu Pria & Tamu Wanita dengan animasi tulang 2D
 * (pinggul, lutut, pergelangan kaki, bahu, siku, napas, kedipan mata,
 * serta ayunan rok dan kuncir rambut secara real-time).
 * ============================================================================
 */
(function () {
  var INK = "#3e2f23";

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function drawLimbSegment(ctx, x1, y1, x2, y2, r1, r2, fillStyle, strokeWidth) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.hypot(dx, dy) || 1;
    var nx = -dy / len;
    var ny = dx / len;

    ctx.fillStyle = fillStyle;
    ctx.strokeStyle = INK;
    ctx.lineWidth = strokeWidth;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
    ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
    ctx.arc(x2, y2, r2, Math.atan2(ny, nx), Math.atan2(-ny, -nx));
    ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
    ctx.arc(x1, y1, r1, Math.atan2(-ny, -nx), Math.atan2(ny, nx));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  function drawShoe(ctx, ax, ay, pitch, color, scaleFactor, isBack) {
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(pitch);
    ctx.fillStyle = color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8 * scaleFactor;
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.moveTo(-7 * scaleFactor, -3 * scaleFactor);
    ctx.lineTo(13 * scaleFactor, -1 * scaleFactor);
    ctx.quadraticCurveTo(21 * scaleFactor, 1 * scaleFactor, 19 * scaleFactor, 7 * scaleFactor);
    ctx.lineTo(-8 * scaleFactor, 7 * scaleFactor);
    ctx.quadraticCurveTo(-11 * scaleFactor, 2 * scaleFactor, -7 * scaleFactor, -3 * scaleFactor);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!isBack) {
      ctx.strokeStyle = "rgba(255, 245, 228, 0.25)";
      ctx.lineWidth = 1.2 * scaleFactor;
      ctx.beginPath();
      ctx.moveTo(2 * scaleFactor, 0);
      ctx.lineTo(14 * scaleFactor, 2 * scaleFactor);
      ctx.stroke();
    }
    ctx.restore();
  }

  function computeLegPose(phase, moveBlend, hipX, hipY, thighLen, shinLen) {
    var hipAngle = Math.sin(phase) * 0.48 * moveBlend;
    var kneeBend = (0.06 + Math.max(0, Math.cos(phase)) * 0.68) * moveBlend + 0.04 * (1 - moveBlend);
    var shinAngle = hipAngle - kneeBend;

    var kneeX = hipX + Math.sin(hipAngle) * thighLen;
    var kneeY = hipY + Math.cos(hipAngle) * thighLen;
    var ankleX = kneeX + Math.sin(shinAngle) * shinLen;
    var ankleY = kneeY + Math.cos(shinAngle) * shinLen;

    // Toe rises slightly before heel strike, heel lifts on push-off
    var footPitch =
      (-hipAngle * 0.28 +
        Math.max(0, Math.sin(phase)) * 0.16 -
        Math.max(0, -Math.sin(phase)) * 0.22) *
      moveBlend;

    return {
      kneeX: kneeX,
      kneeY: kneeY,
      ankleX: ankleX,
      ankleY: ankleY,
      footPitch: footPitch
    };
  }

  function computeArmPose(phase, moveBlend, shX, shY, upperLen, foreLen, tSec, idleSign) {
    var idleSway = Math.sin(tSec * 2.1 + idleSign) * 0.03 * (1 - moveBlend);
    var shAngle = Math.sin(phase) * 0.44 * moveBlend + idleSway;
    var elbowBend = 0.18 + Math.max(0, Math.sin(phase)) * 0.36 * moveBlend;
    var foreAngle = shAngle + elbowBend;

    var elbowX = shX + Math.sin(shAngle) * upperLen;
    var elbowY = shY + Math.cos(shAngle) * upperLen;
    var handX = elbowX + Math.sin(foreAngle) * foreLen;
    var handY = elbowY + Math.cos(foreAngle) * foreLen;

    return {
      elbowX: elbowX,
      elbowY: elbowY,
      handX: handX,
      handY: handY
    };
  }

  function drawHead(ctx, headX, headY, headNod, isWoman, blinkAmount, hairLag, u) {
    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(headNod);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Woman ponytail & sage ribbon behind head
    if (isWoman) {
      ctx.save();
      ctx.translate(-17 * u, -10 * u);
      ctx.rotate(hairLag);
      ctx.fillStyle = "#3a2a21";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9 * u;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-18 * u, 6 * u, -24 * u, 28 * u, -13 * u, 47 * u);
      ctx.bezierCurveTo(-4 * u, 37 * u, 2 * u, 22 * u, 3 * u, 6 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sage ribbon bow
      ctx.fillStyle = "#7ba384";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-9 * u, -5 * u);
      ctx.lineTo(-8 * u, 5 * u);
      ctx.closePath();
      ctx.moveTo(0, 0);
      ctx.lineTo(7 * u, -5 * u);
      ctx.lineTo(6 * u, 5 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Neck
    ctx.fillStyle = isWoman ? "#f2c6a9" : "#f0c3a5";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9 * u;
    ctx.beginPath();
    ctx.roundRect(-7 * u, 13 * u, 14 * u, 18 * u, 5 * u);
    ctx.fill();
    ctx.stroke();

    // Side-profile Head facing right
    var skinGrad = ctx.createLinearGradient(0, -24 * u, 0, 20 * u);
    skinGrad.addColorStop(0, isWoman ? "#f9dac3" : "#f7d5bc");
    skinGrad.addColorStop(1, isWoman ? "#e6b898" : "#e3b594");
    ctx.fillStyle = skinGrad;
    ctx.beginPath();
    ctx.moveTo(-17 * u, -4 * u);
    ctx.bezierCurveTo(-17 * u, -26 * u, 17 * u, -25 * u, 19 * u, -2 * u);
    ctx.bezierCurveTo(22 * u, 3 * u, 25 * u, 6 * u, 21 * u, 10 * u);
    ctx.bezierCurveTo(20 * u, 17 * u, 15 * u, 23 * u, 4 * u, 23 * u);
    ctx.bezierCurveTo(-10 * u, 23 * u, -17 * u, 12 * u, -17 * u, -4 * u);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ear
    ctx.fillStyle = isWoman ? "#f1c5a8" : "#efc0a0";
    ctx.beginPath();
    ctx.arc(-10 * u, 1 * u, 4.5 * u, Math.PI * 0.4, Math.PI * 1.6);
    ctx.fill();
    ctx.stroke();

    // Hair crown & bangs
    ctx.fillStyle = "#382820";
    ctx.beginPath();
    if (isWoman) {
      ctx.moveTo(-19 * u, 0);
      ctx.bezierCurveTo(-21 * u, -25 * u, -3 * u, -34 * u, 13 * u, -26 * u);
      ctx.bezierCurveTo(22 * u, -22 * u, 23 * u, -11 * u, 19 * u, -6 * u);
      ctx.bezierCurveTo(10 * u, -13 * u, -2 * u, -11 * u, -10 * u, -2 * u);
      ctx.quadraticCurveTo(-14 * u, 3 * u, -19 * u, 0);
    } else {
      ctx.moveTo(-19 * u, 0);
      ctx.bezierCurveTo(-22 * u, -24 * u, -4 * u, -35 * u, 14 * u, -28 * u);
      ctx.bezierCurveTo(24 * u, -24 * u, 26 * u, -13 * u, 22 * u, -5 * u);
      ctx.bezierCurveTo(14 * u, -12 * u, 2 * u, -12 * u, -6 * u, -6 * u);
      ctx.quadraticCurveTo(-12 * u, 2 * u, -19 * u, 0);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Eyebrow
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6 * u;
    ctx.beginPath();
    ctx.moveTo(8 * u, -9 * u);
    ctx.quadraticCurveTo(13 * u, -11 * u, 17 * u, -9 * u);
    ctx.stroke();

    // Eye with natural blink
    if (blinkAmount > 0.45) {
      ctx.beginPath();
      ctx.moveTo(9 * u, -2 * u);
      ctx.quadraticCurveTo(13 * u, 0.5 * u, 16 * u, -2 * u);
      ctx.stroke();
    } else {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(12.5 * u, -2 * u, 2.1 * u, (2.2 * (1 - blinkAmount * 0.7)) * u, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cheek blush & smile
    ctx.fillStyle = "rgba(235, 138, 124, 0.45)";
    ctx.beginPath();
    ctx.ellipse(7 * u, 5 * u, 4 * u, 2.2 * u, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5 * u;
    ctx.beginPath();
    ctx.moveTo(12 * u, 12 * u);
    ctx.quadraticCurveTo(16.5 * u, 15 * u, 19.5 * u, 12 * u);
    ctx.stroke();

    ctx.restore();
  }

  window.ArticulatedCharacter = {
    draw: function (ctx, opts) {
      var type = opts.type === "woman" ? "woman" : "man";
      var isWoman = type === "woman";
      var height = opts.height || 166;
      var u = height / 260;
      var phase = opts.walkPhase || 0;
      var moveBlend = clamp(opts.moveBlend || 0, 0, 1);
      var speedNorm = clamp(opts.speedNorm || 0, 0, 1.3);
      var facingScale = opts.facingScale !== undefined ? opts.facingScale : 1;
      var tSec = opts.tSec || 0;
      var blinkAmount = opts.blinkAmount || 0;

      // Double-frequency vertical gait bounce (lowest at extended stride, highest mid-stance)
      var gaitBob = (-Math.cos(phase * 2) * 3.8 - 1.2) * moveBlend;
      var breathe = Math.sin(tSec * 2.2) * 1.4 * (1 - moveBlend * 0.5);

      // Keep turn pivot clean without zero-width singularity
      var safeScaleX = Math.abs(facingScale) < 0.08 ? (facingScale >= 0 ? 0.08 : -0.08) : facingScale;

      var strideSpread = Math.abs(Math.sin(phase)) * moveBlend;
      // Soft dynamic ground shadow
      ctx.fillStyle = "rgba(42, 30, 20, 0.22)";
      ctx.beginPath();
      ctx.ellipse(
        opts.x,
        opts.groundY,
        (21 + strideSpread * 7) * u,
        (5.4 - strideSpread * 0.8) * u,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      ctx.save();
      ctx.translate(opts.x, opts.groundY);
      ctx.scale(safeScaleX, 1);

      var hipX = 0;
      var hipY = (-96 + gaitBob) * u;
      var torsoLen = 74 * u;
      var torsoLean = (0.055 * speedNorm + Math.sin(phase * 2) * 0.015 * moveBlend) + Math.sin(tSec * 2.2) * 0.008;

      var shX = hipX + Math.sin(torsoLean) * torsoLen;
      var shY = hipY - Math.cos(torsoLean) * torsoLen + breathe * u;

      var headX = shX + Math.sin(torsoLean * 0.7) * 28 * u;
      var headY = shY - 30 * u + breathe * 0.6 * u;
      var headNod = -torsoLean * 0.35 + Math.sin(phase * 2 - 0.6) * 0.024 * moveBlend;

      // Leg & Arm kinematics
      var backLeg = computeLegPose(phase + Math.PI, moveBlend, hipX - 2 * u, hipY, 47 * u, 46 * u);
      var frontLeg = computeLegPose(phase, moveBlend, hipX + 2 * u, hipY, 47 * u, 46 * u);

      var backArm = computeArmPose(phase, moveBlend, shX + 4 * u, shY + 8 * u, 31 * u, 28 * u, tSec, 1.5);
      var frontArm = computeArmPose(phase + Math.PI, moveBlend, shX - 2 * u, shY + 9 * u, 31 * u, 28 * u, tSec, 0);

      var strokeW = 1.9 * u;

      // ------------------------------------------------------------------
      // 1. BACK ARM (behind torso)
      // ------------------------------------------------------------------
      var backSleeve = isWoman ? "#e4d6c0" : "#e3d6be";
      var backHandCol = isWoman ? "#e5b899" : "#e1b493";
      drawLimbSegment(ctx, shX + 4 * u, shY + 8 * u, backArm.elbowX, backArm.elbowY, 6.2 * u, 5.2 * u, backSleeve, strokeW);
      drawLimbSegment(ctx, backArm.elbowX, backArm.elbowY, backArm.handX, backArm.handY, 5.0 * u, 4.0 * u, backSleeve, strokeW);
      ctx.fillStyle = backHandCol;
      ctx.strokeStyle = INK;
      ctx.lineWidth = strokeW;
      ctx.beginPath();
      ctx.arc(backArm.handX, backArm.handY, 5.2 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // ------------------------------------------------------------------
      // 2. BACK LEG & SHOE
      // ------------------------------------------------------------------
      var backLegCol = isWoman ? "#dfaf90" : "#4f5c44";
      var frontLegCol = isWoman ? "#f2c6a9" : "#6b7a5e";
      drawLimbSegment(ctx, hipX - 2 * u, hipY, backLeg.kneeX, backLeg.kneeY, isWoman ? 7 * u : 9 * u, isWoman ? 5.6 * u : 7.5 * u, backLegCol, strokeW);
      drawLimbSegment(ctx, backLeg.kneeX, backLeg.kneeY, backLeg.ankleX, backLeg.ankleY, isWoman ? 5.4 * u : 7.2 * u, isWoman ? 4.3 * u : 6.0 * u, backLegCol, strokeW);
      drawShoe(ctx, backLeg.ankleX, backLeg.ankleY, backLeg.footPitch, isWoman ? "#66412e" : "#5a3926", u, true);

      // ------------------------------------------------------------------
      // 3. FRONT LEG & SHOE
      // ------------------------------------------------------------------
      drawLimbSegment(ctx, hipX + 2 * u, hipY, frontLeg.kneeX, frontLeg.kneeY, isWoman ? 7.2 * u : 9.4 * u, isWoman ? 5.8 * u : 7.8 * u, frontLegCol, strokeW);
      drawLimbSegment(ctx, frontLeg.kneeX, frontLeg.kneeY, frontLeg.ankleX, frontLeg.ankleY, isWoman ? 5.6 * u : 7.4 * u, isWoman ? 4.5 * u : 6.2 * u, frontLegCol, strokeW);
      drawShoe(ctx, frontLeg.ankleX, frontLeg.ankleY, frontLeg.footPitch, isWoman ? "#7a4f39" : "#6f472f", u, false);

      // ------------------------------------------------------------------
      // 4. TORSO (and Woman's Flowing Sundress Skirt)
      // ------------------------------------------------------------------
      ctx.save();
      ctx.translate(hipX, hipY);
      ctx.rotate(torsoLean);
      ctx.strokeStyle = INK;
      ctx.lineWidth = strokeW;
      ctx.lineJoin = "round";

      if (isWoman) {
        // Flowing pleated sundress skirt below waist
        var skirtTail = (-speedNorm * 13 - Math.sin(phase) * 7 * moveBlend) * u;
        var skirtFront = (-speedNorm * 4 + Math.cos(phase) * 4 * moveBlend) * u;
        var dressGrad = ctx.createLinearGradient(0, -10 * u, 0, 62 * u);
        dressGrad.addColorStop(0, "#d78782");
        dressGrad.addColorStop(0.65, "#c46e6a");
        dressGrad.addColorStop(1, "#a85654");
        ctx.fillStyle = dressGrad;
        ctx.beginPath();
        ctx.moveTo(-14 * u, -6 * u);
        ctx.quadraticCurveTo(-24 * u + skirtTail * 0.5, 28 * u, -28 * u + skirtTail, 60 * u);
        ctx.quadraticCurveTo(0, 66 * u, 28 * u + skirtFront, 57 * u);
        ctx.quadraticCurveTo(22 * u + skirtFront * 0.4, 24 * u, 14 * u, -6 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Pleat lines
        ctx.strokeStyle = "#964644";
        ctx.lineWidth = 1.4 * u;
        ctx.beginPath();
        ctx.moveTo(-6 * u, 2 * u);
        ctx.quadraticCurveTo(-11 * u + skirtTail * 0.4, 30 * u, -13 * u + skirtTail * 0.7, 58 * u);
        ctx.moveTo(5 * u, 2 * u);
        ctx.quadraticCurveTo(9 * u + skirtFront * 0.4, 30 * u, 12 * u + skirtFront * 0.7, 56 * u);
        ctx.stroke();

        // Sage belt sash
        ctx.strokeStyle = INK;
        ctx.lineWidth = strokeW;
        ctx.fillStyle = "#6b967c";
        ctx.beginPath();
        ctx.roundRect(-15 * u, -14 * u, 30 * u, 8.5 * u, 2.5 * u);
        ctx.fill();
        ctx.stroke();

        // Dress bodice + cream cardigan
        ctx.fillStyle = "#d5847f";
        ctx.beginPath();
        ctx.moveTo(-14 * u, -14 * u);
        ctx.lineTo(-14 * u, -68 * u);
        ctx.quadraticCurveTo(0, -76 * u, 14 * u, -66 * u);
        ctx.lineTo(14 * u, -14 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        var cardGrad = ctx.createLinearGradient(0, -72 * u, 0, -14 * u);
        cardGrad.addColorStop(0, "#fffaf0");
        cardGrad.addColorStop(1, "#eadec8");
        ctx.fillStyle = cardGrad;
        ctx.beginPath();
        ctx.moveTo(-15 * u, -14 * u);
        ctx.lineTo(-15 * u, -68 * u);
        ctx.quadraticCurveTo(-2 * u, -75 * u, 7 * u, -68 * u);
        ctx.lineTo(6 * u, -14 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Man's cream linen button-up shirt + belt
        var shirtGrad = ctx.createLinearGradient(0, -74 * u, 0, 2 * u);
        shirtGrad.addColorStop(0, "#fffaf0");
        shirtGrad.addColorStop(1, "#e8dcc4");
        ctx.fillStyle = shirtGrad;
        ctx.beginPath();
        ctx.moveTo(-16 * u, 4 * u);
        ctx.lineTo(-16 * u, -69 * u);
        ctx.quadraticCurveTo(0, -78 * u, 16 * u, -67 * u);
        ctx.lineTo(16 * u, 4 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Shirt collar
        ctx.fillStyle = "#f2e7d3";
        ctx.beginPath();
        ctx.moveTo(2 * u, -73 * u);
        ctx.lineTo(15 * u, -64 * u);
        ctx.lineTo(4 * u, -57 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Belt & buckle
        ctx.fillStyle = "#5a3b28";
        ctx.beginPath();
        ctx.roundRect(-16 * u, -2 * u, 33 * u, 7 * u, 2 * u);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#d4a04a";
        ctx.fillRect(5 * u, -2 * u, 6 * u, 7 * u);
      }

      ctx.restore();

      // ------------------------------------------------------------------
      // 5. HEAD & FACIAL ANIMATION
      // ------------------------------------------------------------------
      var hairLag = -0.18 - speedNorm * 0.42 + Math.sin(phase * 2 - 0.9) * 0.16 * moveBlend;
      drawHead(ctx, headX, headY, headNod, isWoman, blinkAmount, hairLag, u);

      // ------------------------------------------------------------------
      // 6. FRONT ARM (in front of torso)
      // ------------------------------------------------------------------
      var frontSleeve = isWoman ? "#fdf6e9" : "#fbf5e8";
      var frontHandCol = isWoman ? "#f6cfb5" : "#f4cba9";
      drawLimbSegment(ctx, shX - 2 * u, shY + 9 * u, frontArm.elbowX, frontArm.elbowY, 6.8 * u, 5.6 * u, frontSleeve, strokeW);
      drawLimbSegment(ctx, frontArm.elbowX, frontArm.elbowY, frontArm.handX, frontArm.handY, 5.4 * u, 4.4 * u, frontSleeve, strokeW);
      ctx.fillStyle = frontHandCol;
      ctx.strokeStyle = INK;
      ctx.lineWidth = strokeW;
      ctx.beginPath();
      ctx.arc(frontArm.handX, frontArm.handY, 5.8 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  };
})();
