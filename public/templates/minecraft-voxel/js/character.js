/**
 * ============================================================================
 * MINECRAFT ARTICULATED CHARACTER RENDERER — "Cherry Grove Wedding"
 * Karakter gaya blocky Minecraft 2.5D dengan kinematika artikulasi halus:
 * - Kaki & lengan berengsel 2 segmen (pinggul, lutut, bahu, siku, sepatu)
 * - Transisi halus antara diam (idle napas & kedip) dan berjalan
 * - Putaran balik halus, ayunan rok & pita kuncir karakter wanita
 * ============================================================================
 */
(function () {
  var OUTLINE = "#2f2219";

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function drawBlockSegment(ctx, x1, y1, x2, y2, halfW, fillCol, shadeCol, outlineW) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var ang = Math.atan2(dy, dx) - Math.PI / 2;
    var len = Math.hypot(dx, dy) || 1;

    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(ang);

    // Blocky rectangle with subtle 2.5D right-edge shading
    ctx.fillStyle = fillCol;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = outlineW;
    ctx.lineJoin = "miter";

    ctx.fillRect(-halfW, 0, halfW * 2, len);
    ctx.fillStyle = shadeCol;
    ctx.fillRect(halfW * 0.35, 0, halfW * 0.65, len);
    ctx.strokeRect(-halfW, 0, halfW * 2, len);
    ctx.restore();
  }

  function drawBlockShoe(ctx, ax, ay, pitch, col, darkCol, u) {
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(pitch);
    ctx.fillStyle = col;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6 * u;
    ctx.fillRect(-7 * u, -2 * u, 21 * u, 9 * u);
    ctx.fillStyle = darkCol;
    ctx.fillRect(7 * u, -2 * u, 7 * u, 9 * u);
    ctx.strokeRect(-7 * u, -2 * u, 21 * u, 9 * u);
    ctx.restore();
  }

  function computeLegPose(phase, moveBlend, hipX, hipY, thighLen, shinLen) {
    var hipAngle = Math.sin(phase) * 0.48 * moveBlend;
    var kneeBend = (0.05 + Math.max(0, Math.cos(phase)) * 0.66) * moveBlend + 0.03 * (1 - moveBlend);
    var shinAngle = hipAngle - kneeBend;

    var kneeX = hipX + Math.sin(hipAngle) * thighLen;
    var kneeY = hipY + Math.cos(hipAngle) * thighLen;
    var ankleX = kneeX + Math.sin(shinAngle) * shinLen;
    var ankleY = kneeY + Math.cos(shinAngle) * shinLen;

    var footPitch =
      (-hipAngle * 0.25 +
        Math.max(0, Math.sin(phase)) * 0.16 -
        Math.max(0, -Math.sin(phase)) * 0.2) *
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
    var shAngle = Math.sin(phase) * 0.45 * moveBlend + idleSway;
    var elbowBend = 0.14 + Math.max(0, Math.sin(phase)) * 0.34 * moveBlend;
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

  function drawCubeHead(ctx, hx, hy, nod, isWoman, blinkAmount, hairLag, u) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(nod);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.7 * u;

    // Woman swinging blocky ponytail + sage ribbon behind head
    if (isWoman) {
      ctx.save();
      ctx.translate(-22 * u, -10 * u);
      ctx.rotate(hairLag);
      ctx.fillStyle = "#3a2a21";
      ctx.fillRect(-8 * u, 0, 12 * u, 38 * u);
      ctx.strokeRect(-8 * u, 0, 12 * u, 38 * u);
      // Sage ribbon block
      ctx.fillStyle = "#6ea07c";
      ctx.fillRect(-6 * u, -4 * u, 11 * u, 8 * u);
      ctx.strokeRect(-6 * u, -4 * u, 11 * u, 8 * u);
      ctx.restore();
    }

    // Neck block
    ctx.fillStyle = "#e6b898";
    ctx.fillRect(-8 * u, 18 * u, 16 * u, 10 * u);
    ctx.strokeRect(-8 * u, 18 * u, 16 * u, 10 * u);

    // 46x46 Cube Head facing right (with 2.5D side-back shading)
    ctx.fillStyle = isWoman ? "#f8d8c0" : "#f5d3b8";
    ctx.fillRect(-23 * u, -24 * u, 46 * u, 44 * u);
    ctx.fillStyle = "rgba(182, 134, 104, 0.22)";
    ctx.fillRect(-23 * u, -24 * u, 11 * u, 44 * u);
    ctx.strokeRect(-23 * u, -24 * u, 46 * u, 44 * u);

    // Blocky dark hair crown & sideburns
    ctx.fillStyle = "#382820";
    ctx.fillRect(-23 * u, -26 * u, 46 * u, 13 * u);
    ctx.fillRect(-23 * u, -15 * u, 13 * u, 14 * u);
    ctx.strokeRect(-23 * u, -26 * u, 46 * u, 13 * u);

    // Pixel Eye with natural blink
    if (blinkAmount > 0.45) {
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(9 * u, -3 * u, 7 * u, 2.5 * u);
    } else {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(8 * u, -6 * u, 8 * u, 7 * u);
      ctx.fillStyle = "#2b3b38";
      ctx.fillRect(11 * u, -6 * u, 5 * u, 7 * u);
    }

    // Pixel blush & friendly smile
    ctx.fillStyle = "rgba(235, 130, 118, 0.45)";
    ctx.fillRect(3 * u, 5 * u, 6 * u, 4 * u);
    ctx.fillStyle = "#9c5646";
    ctx.fillRect(11 * u, 10 * u, 9 * u, 3 * u);

    ctx.restore();
  }

  window.MinecraftCharacter = {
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

      // Ground shadow (soft square-elliptical minecraft shadow)
      ctx.fillStyle = "rgba(26, 22, 18, 0.28)";
      ctx.beginPath();
      ctx.ellipse(opts.x, opts.groundY, (24 + strideSpread * 7) * u, 6 * u, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(opts.x, opts.groundY);
      ctx.scale(safeScaleX, 1);

      var hipX = 0;
      var hipY = (-95 + gaitBob) * u;
      var torsoLen = 70 * u;
      var torsoLean = 0.055 * speedNorm + Math.sin(phase * 2) * 0.015 * moveBlend + Math.sin(tSec * 2.2) * 0.007;

      var shX = hipX + Math.sin(torsoLean) * torsoLen;
      var shY = hipY - Math.cos(torsoLean) * torsoLen + breathe * u;

      var headX = shX + Math.sin(torsoLean * 0.7) * 26 * u;
      var headY = shY - 29 * u + breathe * 0.6 * u;
      var headNod = -torsoLean * 0.3 + Math.sin(phase * 2 - 0.6) * 0.022 * moveBlend;

      var backLeg = computeLegPose(phase + Math.PI, moveBlend, hipX - 2 * u, hipY, 45 * u, 44 * u);
      var frontLeg = computeLegPose(phase, moveBlend, hipX + 2 * u, hipY, 45 * u, 44 * u);
      var backArm = computeArmPose(phase, moveBlend, shX + 3 * u, shY + 6 * u, 30 * u, 28 * u, tSec, 1.4);
      var frontArm = computeArmPose(phase + Math.PI, moveBlend, shX - 2 * u, shY + 7 * u, 30 * u, 28 * u, tSec, 0);

      var strokeW = 1.65 * u;

      // 1. Back Arm
      var backSleeve = "#e2d4bc";
      drawBlockSegment(ctx, shX + 3 * u, shY + 6 * u, backArm.elbowX, backArm.elbowY, 7.5 * u, backSleeve, "rgba(0,0,0,0.12)", strokeW);
      drawBlockSegment(ctx, backArm.elbowX, backArm.elbowY, backArm.handX, backArm.handY, 7.2 * u, "#e2b492", "rgba(0,0,0,0.12)", strokeW);

      // 2. Back Leg & Shoe
      var backLegCol = isWoman ? "#dfb090" : "#56664a";
      drawBlockSegment(ctx, hipX - 2 * u, hipY, backLeg.kneeX, backLeg.kneeY, 9 * u, backLegCol, "rgba(0,0,0,0.16)", strokeW);
      drawBlockSegment(ctx, backLeg.kneeX, backLeg.kneeY, backLeg.ankleX, backLeg.ankleY, 8.6 * u, backLegCol, "rgba(0,0,0,0.16)", strokeW);
      drawBlockShoe(ctx, backLeg.ankleX, backLeg.ankleY, backLeg.footPitch, "#5c3b28", "#442b1c", u);

      // 3. Front Leg & Shoe
      var frontLegCol = isWoman ? "#f2c6a9" : "#6c7c5e";
      drawBlockSegment(ctx, hipX + 2 * u, hipY, frontLeg.kneeX, frontLeg.kneeY, 9.5 * u, frontLegCol, "rgba(0,0,0,0.12)", strokeW);
      drawBlockSegment(ctx, frontLeg.kneeX, frontLeg.kneeY, frontLeg.ankleX, frontLeg.ankleY, 9.0 * u, frontLegCol, "rgba(0,0,0,0.12)", strokeW);
      drawBlockShoe(ctx, frontLeg.ankleX, frontLeg.ankleY, frontLeg.footPitch, "#724932", "#563522", u);

      // 4. Blocky Torso (with Woman's swaying pixel sundress hem)
      ctx.save();
      ctx.translate(hipX, hipY);
      ctx.rotate(torsoLean);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = strokeW;

      if (isWoman) {
        var skirtTail = (-speedNorm * 12 - Math.sin(phase) * 7 * moveBlend) * u;
        var skirtFront = (-speedNorm * 4 + Math.cos(phase) * 4 * moveBlend) * u;
        ctx.fillStyle = "#ce7a75";
        ctx.beginPath();
        ctx.moveTo(-16 * u, -4 * u);
        ctx.lineTo(-27 * u + skirtTail, 54 * u);
        ctx.lineTo(26 * u + skirtFront, 52 * u);
        ctx.lineTo(16 * u, -4 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Sage belt block
        ctx.fillStyle = "#689878";
        ctx.fillRect(-16 * u, -12 * u, 32 * u, 9 * u);
        ctx.strokeRect(-16 * u, -12 * u, 32 * u, 9 * u);

        // Cream cardigan & dress bodice
        ctx.fillStyle = "#fff8eb";
        ctx.fillRect(-16 * u, -68 * u, 32 * u, 56 * u);
        ctx.fillStyle = "#d4827d";
        ctx.fillRect(2 * u, -68 * u, 14 * u, 56 * u);
        ctx.strokeRect(-16 * u, -68 * u, 32 * u, 56 * u);
      } else {
        // Cream linen shirt block + 2.5D shading + belt
        ctx.fillStyle = "#fff8eb";
        ctx.fillRect(-17 * u, -70 * u, 34 * u, 70 * u);
        ctx.fillStyle = "rgba(186, 166, 134, 0.25)";
        ctx.fillRect(-17 * u, -70 * u, 10 * u, 70 * u);
        ctx.strokeRect(-17 * u, -70 * u, 34 * u, 70 * u);

        // Belt & gold buckle
        ctx.fillStyle = "#5a3b28";
        ctx.fillRect(-17 * u, -6 * u, 34 * u, 7 * u);
        ctx.strokeRect(-17 * u, -6 * u, 34 * u, 7 * u);
        ctx.fillStyle = "#e6b84c";
        ctx.fillRect(6 * u, -6 * u, 6 * u, 7 * u);
      }
      ctx.restore();

      // 5. Cube Head
      var hairLag = -0.16 - speedNorm * 0.38 + Math.sin(phase * 2 - 0.9) * 0.15 * moveBlend;
      drawCubeHead(ctx, headX, headY, headNod, isWoman, blinkAmount, hairLag, u);

      // 6. Front Arm
      drawBlockSegment(ctx, shX - 2 * u, shY + 7 * u, frontArm.elbowX, frontArm.elbowY, 8 * u, "#fff8eb", "rgba(0,0,0,0.1)", strokeW);
      drawBlockSegment(ctx, frontArm.elbowX, frontArm.elbowY, frontArm.handX, frontArm.handY, 7.6 * u, "#f4cba9", "rgba(0,0,0,0.1)", strokeW);

      ctx.restore();
    }
  };
})();
