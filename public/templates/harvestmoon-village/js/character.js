/**
 * ============================================================================
 * HARVEST MOON ARTICULATED CHARACTER RENDERER — "Lembah Mineral"
 * Karakter gaya pastoral RPG dengan animasi tulang 2D halus:
 * - Tamu Pria: kemeja krem, overall/rompi zaitun, syal merah, sepatu ladang
 * - Tamu Wanita: blus krem, gaun celemek terakota, pita kuncir hijau sage
 * - Sendi kaki & lengan lengkap, napas alami, kedip mata, & ayunan rok/kuncir
 * ============================================================================
 */
(function () {
  var INK = "#4a2c16";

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

  function drawBoot(ctx, ax, ay, pitch, color, u) {
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(pitch);
    ctx.fillStyle = color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9 * u;
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.moveTo(-7 * u, -4 * u);
    ctx.lineTo(13 * u, -1 * u);
    ctx.quadraticCurveTo(21 * u, 1 * u, 19 * u, 7 * u);
    ctx.lineTo(-8 * u, 7 * u);
    ctx.quadraticCurveTo(-11 * u, 2 * u, -7 * u, -4 * u);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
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

  function computeArmPose(phase, moveBlend, shX, shY, upperLen, foreLen, tSec, idleSeed) {
    var idleSway = Math.sin(tSec * 2.1 + idleSeed) * 0.03 * (1 - moveBlend);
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

  function drawPastoralHead(ctx, hx, hy, nod, isWoman, blinkAmount, hairLag, u) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(nod);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Woman swinging ribbon ponytail
    if (isWoman) {
      ctx.save();
      ctx.translate(-17 * u, -10 * u);
      ctx.rotate(hairLag);
      ctx.fillStyle = "#3c281c";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9 * u;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-18 * u, 6 * u, -24 * u, 28 * u, -12 * u, 46 * u);
      ctx.bezierCurveTo(-4 * u, 36 * u, 2 * u, 22 * u, 3 * u, 6 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#6aa074";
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
    ctx.fillStyle = "#f2c6a6";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9 * u;
    ctx.beginPath();
    ctx.roundRect(-7 * u, 13 * u, 14 * u, 18 * u, 5 * u);
    ctx.fill();
    ctx.stroke();

    // Cute rounded RPG head
    ctx.fillStyle = "#f8d8be";
    ctx.beginPath();
    ctx.arc(1 * u, -2 * u, 22 * u, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dark warm brown hair
    ctx.fillStyle = "#3c281c";
    ctx.beginPath();
    ctx.arc(0, -6 * u, 22.5 * u, Math.PI * 0.9, Math.PI * 2.08);
    ctx.quadraticCurveTo(10 * u, -15 * u, -6 * u, -8 * u);
    ctx.quadraticCurveTo(-15 * u, -2 * u, -21 * u, 2 * u);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Eye with natural blink
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8 * u;
    if (blinkAmount > 0.45) {
      ctx.beginPath();
      ctx.moveTo(9 * u, -2 * u);
      ctx.quadraticCurveTo(13 * u, 0.5 * u, 17 * u, -2 * u);
      ctx.stroke();
    } else {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(13 * u, -2 * u, 2.3 * u, (2.6 * (1 - blinkAmount * 0.7)) * u, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rosy cheek & cheerful smile
    ctx.fillStyle = "rgba(235, 130, 118, 0.48)";
    ctx.beginPath();
    ctx.ellipse(7 * u, 6 * u, 4.5 * u, 2.4 * u, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(11 * u, 11 * u);
    ctx.quadraticCurveTo(16 * u, 15 * u, 20 * u, 11 * u);
    ctx.stroke();

    ctx.restore();
  }

  window.HarvestMoonCharacter = {
    draw: function (ctx, opts) {
      var isWoman = opts.type === "woman";
      var height = opts.height || 168;
      var u = height / 260;
      var phase = opts.walkPhase || 0;
      var moveBlend = clamp(opts.moveBlend || 0, 0, 1);
      var speedNorm = clamp(opts.speedNorm || 0, 0, 1.3);
      var facingScale = opts.facingScale !== undefined ? opts.facingScale : 1;
      var tSec = opts.tSec || 0;
      var blinkAmount = opts.blinkAmount || 0;

      var gaitBob = (-Math.cos(phase * 2) * 3.8 - 1.2) * moveBlend;
      var breathe = Math.sin(tSec * 2.2) * 1.4 * (1 - moveBlend * 0.5);
      var safeScaleX = Math.abs(facingScale) < 0.08 ? (facingScale >= 0 ? 0.08 : -0.08) : facingScale;
      var strideSpread = Math.abs(Math.sin(phase)) * moveBlend;

      // Ground shadow
      ctx.fillStyle = "rgba(52, 32, 16, 0.24)";
      ctx.beginPath();
      ctx.ellipse(opts.x, opts.groundY, (22 + strideSpread * 7) * u, (5.8 - strideSpread * 0.8) * u, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(opts.x, opts.groundY);
      ctx.scale(safeScaleX, 1);

      var hipX = 0;
      var hipY = (-95 + gaitBob) * u;
      var torsoLen = 72 * u;
      var torsoLean = 0.055 * speedNorm + Math.sin(phase * 2) * 0.015 * moveBlend + Math.sin(tSec * 2.2) * 0.008;

      var shX = hipX + Math.sin(torsoLean) * torsoLen;
      var shY = hipY - Math.cos(torsoLean) * torsoLen + breathe * u;

      var headX = shX + Math.sin(torsoLean * 0.7) * 28 * u;
      var headY = shY - 30 * u + breathe * 0.6 * u;
      var headNod = -torsoLean * 0.32 + Math.sin(phase * 2 - 0.6) * 0.022 * moveBlend;

      var backLeg = computeLegPose(phase + Math.PI, moveBlend, hipX - 2 * u, hipY, 46 * u, 45 * u);
      var frontLeg = computeLegPose(phase, moveBlend, hipX + 2 * u, hipY, 46 * u, 45 * u);
      var backArm = computeArmPose(phase, moveBlend, shX + 4 * u, shY + 8 * u, 30 * u, 28 * u, tSec, 1.5);
      var frontArm = computeArmPose(phase + Math.PI, moveBlend, shX - 2 * u, shY + 9 * u, 30 * u, 28 * u, tSec, 0);

      var strokeW = 1.95 * u;

      // 1. Back Arm
      drawLimbSegment(ctx, shX + 4 * u, shY + 8 * u, backArm.elbowX, backArm.elbowY, 6.2 * u, 5.2 * u, "#eadbc2", strokeW);
      drawLimbSegment(ctx, backArm.elbowX, backArm.elbowY, backArm.handX, backArm.handY, 5.0 * u, 4.0 * u, "#eadbc2", strokeW);
      ctx.fillStyle = "#e5b694";
      ctx.strokeStyle = INK;
      ctx.lineWidth = strokeW;
      ctx.beginPath();
      ctx.arc(backArm.handX, backArm.handY, 5.2 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 2. Back Leg & Boot
      var backLegCol = isWoman ? "#e1b292" : "#516b4a";
      drawLimbSegment(ctx, hipX - 2 * u, hipY, backLeg.kneeX, backLeg.kneeY, isWoman ? 7 * u : 9.2 * u, isWoman ? 5.6 * u : 7.6 * u, backLegCol, strokeW);
      drawLimbSegment(ctx, backLeg.kneeX, backLeg.kneeY, backLeg.ankleX, backLeg.ankleY, isWoman ? 5.4 * u : 7.2 * u, isWoman ? 4.3 * u : 6.0 * u, backLegCol, strokeW);
      drawBoot(ctx, backLeg.ankleX, backLeg.ankleY, backLeg.footPitch, "#5c3924", u);

      // 3. Front Leg & Boot
      var frontLegCol = isWoman ? "#f2c6a8" : "#64825b";
      drawLimbSegment(ctx, hipX + 2 * u, hipY, frontLeg.kneeX, frontLeg.kneeY, isWoman ? 7.2 * u : 9.6 * u, isWoman ? 5.8 * u : 7.8 * u, frontLegCol, strokeW);
      drawLimbSegment(ctx, frontLeg.kneeX, frontLeg.kneeY, frontLeg.ankleX, frontLeg.ankleY, isWoman ? 5.6 * u : 7.4 * u, isWoman ? 4.5 * u : 6.2 * u, frontLegCol, strokeW);
      drawBoot(ctx, frontLeg.ankleX, frontLeg.ankleY, frontLeg.footPitch, "#73482d", u);

      // 4. Torso (Pastoral Farm Outfits)
      ctx.save();
      ctx.translate(hipX, hipY);
      ctx.rotate(torsoLean);
      ctx.strokeStyle = INK;
      ctx.lineWidth = strokeW;
      ctx.lineJoin = "round";

      if (isWoman) {
        var skirtTail = (-speedNorm * 13 - Math.sin(phase) * 7 * moveBlend) * u;
        var skirtFront = (-speedNorm * 4 + Math.cos(phase) * 4 * moveBlend) * u;
        ctx.fillStyle = "#d47266";
        ctx.beginPath();
        ctx.moveTo(-14 * u, -6 * u);
        ctx.quadraticCurveTo(-24 * u + skirtTail * 0.5, 28 * u, -28 * u + skirtTail, 58 * u);
        ctx.quadraticCurveTo(0, 64 * u, 28 * u + skirtFront, 55 * u);
        ctx.quadraticCurveTo(22 * u + skirtFront * 0.4, 24 * u, 14 * u, -6 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Cream pastoral apron front
        ctx.fillStyle = "#fbf2dc";
        ctx.beginPath();
        ctx.moveTo(-8 * u, -6 * u);
        ctx.lineTo(-14 * u + skirtTail * 0.4, 54 * u);
        ctx.lineTo(14 * u + skirtFront * 0.4, 53 * u);
        ctx.lineTo(8 * u, -6 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Sage belt sash & cream blouse
        ctx.fillStyle = "#689872";
        ctx.beginPath();
        ctx.roundRect(-15 * u, -14 * u, 30 * u, 8.5 * u, 2.5 * u);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fbf2dc";
        ctx.beginPath();
        ctx.moveTo(-14 * u, -14 * u);
        ctx.lineTo(-14 * u, -68 * u);
        ctx.quadraticCurveTo(0, -76 * u, 14 * u, -66 * u);
        ctx.lineTo(14 * u, -14 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Cream shirt + olive overalls + terracotta neckerchief
        ctx.fillStyle = "#fbf2dc";
        ctx.beginPath();
        ctx.moveTo(-16 * u, 4 * u);
        ctx.lineTo(-16 * u, -69 * u);
        ctx.quadraticCurveTo(0, -78 * u, 16 * u, -67 * u);
        ctx.lineTo(16 * u, 4 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Overall straps & chest bib
        ctx.fillStyle = "#627f59";
        ctx.fillRect(-10 * u, -52 * u, 24 * u, 56 * u);
        ctx.strokeRect(-10 * u, -52 * u, 24 * u, 56 * u);
        ctx.fillStyle = "#e6b44c";
        ctx.beginPath();
        ctx.arc(8 * u, -44 * u, 2.5 * u, 0, Math.PI * 2);
        ctx.fill();

        // Red-terracotta neckerchief
        ctx.fillStyle = "#cc4e3e";
        ctx.beginPath();
        ctx.moveTo(-4 * u, -72 * u);
        ctx.lineTo(16 * u, -64 * u);
        ctx.lineTo(6 * u, -52 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // 5. Head
      var hairLag = -0.18 - speedNorm * 0.42 + Math.sin(phase * 2 - 0.9) * 0.16 * moveBlend;
      drawPastoralHead(ctx, headX, headY, headNod, isWoman, blinkAmount, hairLag, u);

      // 6. Front Arm
      drawLimbSegment(ctx, shX - 2 * u, shY + 9 * u, frontArm.elbowX, frontArm.elbowY, 6.8 * u, 5.6 * u, "#fbf2dc", strokeW);
      drawLimbSegment(ctx, frontArm.elbowX, frontArm.elbowY, frontArm.handX, frontArm.handY, 5.4 * u, 4.4 * u, "#fbf2dc", strokeW);
      ctx.fillStyle = "#f4cba8";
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
