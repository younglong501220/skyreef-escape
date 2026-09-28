/**
 * 8-Bit Pixel Art Canvas Sprites for Laputa: The Great Escape 1986
 */

import { Player, Soldier, Hazard, Gem, Platform } from '../types/game';

export class SpriteRenderer {
  /**
   * Draw Pazu carrying Sheeta
   */
  public static drawPlayer(ctx: CanvasRenderingContext2D, p: Player, frame: number) {
    ctx.save();
    ctx.translate(Math.round(p.x), Math.round(p.y));

    // Handle horizontal flip
    if (p.facing === -1) {
      ctx.translate(p.w, 0);
      ctx.scale(-1, 1);
    }

    // Invulnerability flashing
    if (p.invulnerableTimer > 0 && Math.floor(frame / 4) % 2 === 0) {
      ctx.globalAlpha = 0.4;
    }

    // Levistone Levitation Aura
    if (p.isHovering) {
      const glowPulse = 18 + Math.sin(frame * 0.2) * 4;
      const gradient = ctx.createRadialGradient(p.w / 2, p.h / 2, 4, p.w / 2, p.h / 2, glowPulse);
      gradient.addColorStop(0, 'rgba(57, 229, 255, 0.7)');
      gradient.addColorStop(0.6, 'rgba(0, 162, 255, 0.35)');
      gradient.addColorStop(1, 'rgba(0, 162, 255, 0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(p.w / 2, p.h / 2, glowPulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // 1. Sheeta on Pazu's back (Pink/Ruby Dress, Dark Twin Braids)
    ctx.fillStyle = '#db2777'; // Sheeta dress
    ctx.fillRect(2, 10, 10, 14);

    // Sheeta hair (Dark brown braids)
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(0, 6, 8, 8); // head
    // Braids bobbing
    const braidBob = p.grounded && p.vx !== 0 ? Math.sin(frame * 0.3) * 2 : (p.isHovering ? -3 : 0);
    ctx.fillRect(-2, 12 + braidBob, 4, 6); // left braid
    ctx.fillRect(0, 14 + braidBob, 3, 5);  // right braid

    // Sheeta face profile
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(4, 7, 5, 6);
    // Red hairband
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(2, 5, 6, 2);

    // 2. Glowing Levistone (飛行石) Pendant around neck!
    const stoneGlow = Math.sin(frame * 0.25) > 0 ? '#38bdf8' : '#7dd3fc';
    ctx.fillStyle = stoneGlow;
    ctx.fillRect(7, 13, 4, 4);
    // Gold emblem dot in center
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(8, 14, 2, 2);

    // 3. Pazu (Heroic Miner Boy)
    // Pazu Beret / Flat Cap
    ctx.fillStyle = '#78350f'; // Dark leather cap
    ctx.fillRect(9, 2, 12, 4);
    ctx.fillRect(17, 4, 5, 2); // Cap brim

    // Pazu hair under cap
    ctx.fillStyle = '#451a03';
    ctx.fillRect(10, 5, 4, 3);

    // Pazu face
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(11, 5, 8, 6);
    // Pazu eye
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(16, 7, 2, 2);

    // Pazu White Collar & Blue Shirt
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(10, 11, 4, 2);
    ctx.fillStyle = '#2563eb'; // Blue work shirt
    ctx.fillRect(8, 12, 12, 10);

    // Tan Leather Vest
    ctx.fillStyle = '#b45309';
    ctx.fillRect(9, 13, 4, 8);
    ctx.fillRect(15, 13, 4, 8);

    // Pazu Trousers & Boots (Animated Leg Cycle)
    ctx.fillStyle = '#d97706'; // Mustard tan work pants
    if (p.isHovering) {
      // Hovering floating legs pose
      ctx.fillRect(8, 22, 5, 7);
      ctx.fillRect(14, 21, 5, 6);
      // Brown boots
      ctx.fillStyle = '#78350f';
      ctx.fillRect(8, 29, 6, 3);
      ctx.fillRect(14, 27, 6, 3);
    } else if (!p.grounded) {
      // Jump pose
      ctx.fillRect(7, 21, 5, 7);
      ctx.fillRect(15, 23, 5, 6);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(6, 28, 6, 4);
      ctx.fillRect(15, 29, 6, 3);
    } else if (Math.abs(p.vx) > 0.1) {
      // Running 4-frame cycle
      const legStep = Math.floor(frame / 6) % 4;
      if (legStep === 0) {
        ctx.fillRect(7, 22, 5, 6);
        ctx.fillRect(15, 22, 5, 6);
      } else if (legStep === 1) {
        ctx.fillRect(5, 21, 5, 7);
        ctx.fillRect(16, 23, 5, 5);
      } else if (legStep === 2) {
        ctx.fillRect(9, 22, 5, 6);
        ctx.fillRect(13, 22, 5, 6);
      } else {
        ctx.fillRect(16, 21, 5, 7);
        ctx.fillRect(5, 23, 5, 5);
      }
      ctx.fillStyle = '#78350f';
      ctx.fillRect(6, 28, 6, 4);
      ctx.fillRect(14, 28, 6, 4);
    } else {
      // Idle standing
      ctx.fillRect(8, 22, 5, 7);
      ctx.fillRect(14, 22, 5, 7);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(7, 29, 6, 3);
      ctx.fillRect(14, 29, 6, 3);
    }

    ctx.restore();
  }

  /**
   * Draw Dola's Pirate Flapter (鼓翼機 - The Rescue Target)
   */
  public static drawFlapter(ctx: CanvasRenderingContext2D, x: number, y: number, frame: number) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));

    // Flapter bobbing in the air
    const bob = Math.sin(frame * 0.1) * 3;
    ctx.translate(0, bob);

    // 1. Insectoid High-Speed Wings (Rapid Flutter)
    const wingAngle = Math.sin(frame * 0.8) * 0.45;
    ctx.save();
    ctx.strokeStyle = 'rgba(200, 240, 255, 0.85)';
    ctx.lineWidth = 2.5;

    // Left wings
    ctx.beginPath();
    ctx.moveTo(14, 12);
    ctx.lineTo(-18, 12 - Math.sin(wingAngle) * 16);
    ctx.lineTo(-12, 18 - Math.sin(wingAngle) * 10);
    ctx.closePath();
    ctx.stroke();

    // Right wings
    ctx.beginPath();
    ctx.moveTo(34, 12);
    ctx.lineTo(66, 12 + Math.sin(wingAngle) * 16);
    ctx.lineTo(60, 18 + Math.sin(wingAngle) * 10);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // 2. Bronze Cockpit / Fuselage
    ctx.fillStyle = '#d97706'; // Golden amber metal hull
    ctx.beginPath();
    ctx.roundRect(8, 10, 36, 18, 6);
    ctx.fill();

    // Cockpit trim
    ctx.fillStyle = '#b45309';
    ctx.fillRect(12, 20, 28, 4);

    // Glass windshield
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(24, 6, 12, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(26, 7, 3, 2);

    // Dola's iconic pink twin braided buns peeking out!
    ctx.fillStyle = '#ec4899'; // Dola pink hair
    ctx.fillRect(16, 4, 6, 6);
    ctx.fillRect(12, 2, 4, 4);
    ctx.fillRect(20, 2, 4, 4);

    // Twin exhausts with animated smoke
    ctx.fillStyle = '#475569';
    ctx.fillRect(4, 15, 6, 5);
    ctx.fillRect(4, 21, 6, 5);

    // Exhaust smoke puffs
    const smokeSize = 2 + (frame % 8) * 0.5;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(-2 - (frame % 10), 17 + Math.sin(frame * 0.2), smokeSize, 0, Math.PI * 2);
    ctx.arc(-4 - (frame % 12), 23 + Math.cos(frame * 0.2), smokeSize, 0, Math.PI * 2);
    ctx.fill();

    // Beacon light on top
    const beacon = frame % 20 < 10 ? '#ef4444' : '#fee2e2';
    ctx.fillStyle = beacon;
    ctx.fillRect(28, 2, 4, 4);

    // Target extraction text tag
    ctx.fillStyle = '#fef08a';
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.fillText('ESCAPE!', 2, -8);

    ctx.restore();
  }

  /**
   * Draw Muska's Secret Agent (Agent in black suit and sunglasses)
   */
  public static drawSoldier(ctx: CanvasRenderingContext2D, s: Soldier, frame: number) {
    ctx.save();
    ctx.translate(Math.round(s.x), Math.round(s.y));

    if (s.facing === -1) {
      ctx.translate(s.w, 0);
      ctx.scale(-1, 1);
    }

    if (s.state === 'stunned') {
      // Stunned spinning stars over head
      const starX = 6 + Math.sin(frame * 0.3) * 6;
      ctx.fillStyle = '#facc15';
      ctx.fillText('★', starX, -2);
      ctx.rotate(0.1);
    }

    // Black Suit Jacket
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(2, 8, 12, 14);

    // White shirt collar & thin black tie
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(7, 8, 3, 4);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(8, 10, 1, 6);

    // Face
    ctx.fillStyle = '#fbcfe8';
    ctx.fillRect(4, 2, 8, 6);

    // Black Fedora / slick hair
    ctx.fillStyle = '#020617';
    ctx.fillRect(3, 0, 10, 3);
    ctx.fillRect(1, 2, 14, 2);

    // Sunglasses
    ctx.fillStyle = '#000000';
    ctx.fillRect(7, 4, 5, 2);

    // Legs (patrol walk cycle)
    ctx.fillStyle = '#0f172a';
    const legOffset = Math.sin(frame * 0.25) * 2;
    ctx.fillRect(3, 22, 4, 6 + legOffset);
    ctx.fillRect(9, 22, 4, 6 - legOffset);

    // Weapon/Dart Gun in hand
    ctx.fillStyle = '#64748b';
    ctx.fillRect(12, 13, 5, 3);

    ctx.restore();
  }

  /**
   * Draw Ancient Robot Soldier (巨神兵) in Background
   */
  public static drawRobotSilhouette(ctx: CanvasRenderingContext2D, x: number, y: number, frame: number) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));

    // Ancient green mossy patina
    ctx.fillStyle = '#2d4a3e';

    // Slender tall body
    ctx.fillRect(16, 24, 18, 48);

    // Broad iconic curved shoulders
    ctx.beginPath();
    ctx.roundRect(4, 20, 42, 12, 6);
    ctx.fill();

    // Round head
    ctx.beginPath();
    ctx.arc(25, 14, 10, 0, Math.PI * 2);
    ctx.fill();

    // Long spindly automaton arms
    ctx.fillRect(6, 32, 6, 42);
    ctx.fillRect(38, 32, 6, 42);

    // Dual glowing red sensor eyes
    const eyeGlow = frame % 30 < 24 ? '#ef4444' : '#7f1d1d';
    ctx.fillStyle = eyeGlow;
    ctx.fillRect(20, 12, 3, 3);
    ctx.fillRect(27, 12, 3, 3);

    // Cute ancient flower growing on shoulder
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(10, 16, 2, 4);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(9, 14, 4, 2);

    ctx.restore();
  }

  /**
   * Draw Platform (Ancient Laputa Stone, Crumbling, or Metal)
   */
  public static drawPlatform(ctx: CanvasRenderingContext2D, p: Platform, frame: number) {
    if (p.crumbled && (p.opacity ?? 0) <= 0) return;

    ctx.save();
    const shakeX = p.shake ? (Math.random() * 4 - 2) : 0;
    const shakeY = p.shake ? (Math.random() * 4 - 2) : 0;
    ctx.translate(Math.round(p.x + shakeX), Math.round(p.y + shakeY));

    if (p.opacity !== undefined) {
      ctx.globalAlpha = Math.max(0, p.opacity);
    }

    if (p.type === 'crumbling') {
      // Crumbling weathered stone (brownish cracked slate)
      ctx.fillStyle = '#78716c';
      ctx.fillRect(0, 0, p.w, p.h);

      // Top cracked ledge
      ctx.fillStyle = '#a8a29e';
      ctx.fillRect(0, 0, p.w, 3);

      // Dangerous warning cracks
      ctx.strokeStyle = '#44403c';
      ctx.lineWidth = 1.5;
      for (let cx = 15; cx < p.w; cx += 25) {
        ctx.beginPath();
        ctx.moveTo(cx, 1);
        ctx.lineTo(cx + 4, p.h - 2);
        ctx.lineTo(cx + 8, p.h);
        ctx.stroke();
      }

      // Small warning crumbling dust
      if (p.crumbleTimer !== undefined && p.crumbleTimer < 60 && frame % 4 === 0) {
        ctx.fillStyle = '#d6d3d1';
        ctx.fillRect(Math.random() * p.w, p.h + 2, 2, 3);
      }
    } else {
      // Royal Ancient Laputa Stone with Lush Green Vines
      ctx.fillStyle = '#4d5b40'; // Deep antique moss stone
      ctx.fillRect(0, 0, p.w, p.h);

      // Top overgrown grass ledge
      ctx.fillStyle = '#84a956';
      ctx.fillRect(0, 0, p.w, 4);

      // Inlaid golden Laputa glyph pattern
      ctx.fillStyle = '#36402d';
      for (let bx = 0; bx < p.w; bx += 24) {
        ctx.fillRect(bx, 4, 2, p.h - 4);
        ctx.fillRect(bx + 12, 9, 2, p.h - 9);
      }

      // Hanging moss tendrils
      ctx.fillStyle = '#65823e';
      for (let tx = 8; tx < p.w - 10; tx += 36) {
        const tendrilLen = 4 + (tx % 7);
        ctx.fillRect(tx, p.h, 3, tendrilLen);
      }
    }

    ctx.restore();
  }

  /**
   * Draw Collectibles (Levistone Shard, Ancient Medallion, Smoke Bomb)
   */
  public static drawGem(ctx: CanvasRenderingContext2D, gem: Gem, frame: number) {
    if (gem.collected) return;

    ctx.save();
    const floatY = Math.sin((frame + gem.pulseOffset) * 0.1) * 4;
    ctx.translate(Math.round(gem.x), Math.round(gem.y + floatY));

    if (gem.type === 'shard') {
      // 飛行石碎片 (Aetherium Levistone Shard) - Glowing Octahedron
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.lineTo(7, 0);
      ctx.lineTo(0, 9);
      ctx.lineTo(-7, 0);
      ctx.closePath();
      ctx.fill();

      // Bright inner core
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(4, 0);
      ctx.lineTo(0, 5);
      ctx.lineTo(-4, 0);
      ctx.closePath();
      ctx.fill();
    } else if (gem.type === 'medallion') {
      // Ancient Laputa Gold Medallion
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 12;

      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#78350f';
      ctx.fillRect(-2, -2, 4, 4);
    } else if (gem.type === 'bomb') {
      // Pirate Smoke Grenade
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();

      // Sparking fuse
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(0, -10, 2, 4);
      const spark = frame % 6 < 3 ? '#fbbf24' : '#ef4444';
      ctx.fillStyle = spark;
      ctx.fillRect(-1, -12, 4, 3);
    }

    ctx.restore();
  }

  /**
   * Draw Falling Debris / Rubble Hazards
   */
  public static drawHazard(ctx: CanvasRenderingContext2D, h: Hazard) {
    ctx.save();
    ctx.translate(Math.round(h.x), Math.round(h.y));
    ctx.rotate(h.rotation);

    if (h.type === 'gear') {
      // Ancient crumbling bronze gear
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(0, 0, h.size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(0, 0, h.size / 5, 0, Math.PI * 2);
      ctx.fill();
      // Gear teeth
      ctx.fillStyle = '#d97706';
      for (let i = 0; i < 6; i++) {
        const rad = (i * Math.PI) / 3;
        ctx.fillRect(Math.cos(rad) * (h.size / 2 - 2), Math.sin(rad) * (h.size / 2 - 2), 4, 4);
      }
    } else {
      // Jagged falling castle stone
      ctx.fillStyle = '#71717a';
      ctx.beginPath();
      ctx.moveTo(-h.size / 2, -h.size / 3);
      ctx.lineTo(h.size / 3, -h.size / 2);
      ctx.lineTo(h.size / 2, h.size / 4);
      ctx.lineTo(0, h.size / 2);
      ctx.lineTo(-h.size / 2, h.size / 3);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#a1a1aa';
      ctx.fillRect(-h.size / 4, -h.size / 4, h.size / 3, h.size / 3);
    }

    ctx.restore();
  }

  /**
   * Draw Updraft Steam / Aetherium Wind Vent
   */
  public static drawWindVent(ctx: CanvasRenderingContext2D, vent: { x: number; y: number; w: number; h: number }, frame: number) {
    ctx.save();
    ctx.translate(Math.round(vent.x), Math.round(vent.y));

    // Glowing column of upward air particles
    const gradient = ctx.createLinearGradient(0, vent.h, 0, 0);
    gradient.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
    gradient.addColorStop(0.8, 'rgba(56, 189, 248, 0.1)');
    gradient.addColorStop(1, 'rgba(56, 189, 248, 0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, vent.w, vent.h);

    // Floating gust lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      const lineX = 8 + i * 14;
      const lineY = (frame * 3 + i * 25) % vent.h;
      ctx.beginPath();
      ctx.moveTo(lineX, vent.h - lineY);
      ctx.lineTo(lineX, vent.h - lineY - 14);
      ctx.stroke();
    }

    // Vent grate at bottom
    ctx.fillStyle = '#475569';
    ctx.fillRect(-2, vent.h - 4, vent.w + 4, 4);

    ctx.restore();
  }
}
