/**
 * 8-Bit Pixel Art Canvas Sprites for Skyreef Escape
 */

import { Player, Soldier, Hazard, Gem, Platform } from '../types/game';

export class SpriteRenderer {
  /**
   * Draw Rook carrying Wren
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

    // Glowstone Levitation Aura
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

    // 1. Wren riding on Rook's back (teal hooded cloak, short silver hair)
    ctx.fillStyle = '#0f766e'; // Wren cloak
    ctx.fillRect(1, 9, 11, 15);
    ctx.fillStyle = '#e2e8f0'; // silver hair
    ctx.fillRect(0, 5, 8, 6);
    const cloakFlap = p.grounded && p.vx !== 0 ? Math.sin(frame * 0.3) * 2 : (p.isHovering ? -3 : 0);
    ctx.fillStyle = '#115e59';
    ctx.fillRect(-3, 14 + cloakFlap, 4, 8); // cloak tail flapping
    // Wren face
    ctx.fillStyle = '#fde2c8';
    ctx.fillRect(4, 7, 5, 5);
    // Yellow star hairclip
    ctx.fillStyle = '#facc15';
    ctx.fillRect(1, 5, 3, 2);

    // 2. Glowstone lantern clipped to Wren's cloak
    const stoneGlow = Math.sin(frame * 0.25) > 0 ? '#a3e635' : '#d9f99d';
    ctx.fillStyle = '#78716c';
    ctx.fillRect(6, 12, 5, 1);
    ctx.fillStyle = stoneGlow;
    ctx.fillRect(7, 13, 3, 4);

    // 3. Rook (young airship mechanic)
    // Brass goggles on a mop of red hair
    ctx.fillStyle = '#c2410c';
    ctx.fillRect(9, 1, 12, 5);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(12, 3, 3, 3);
    ctx.fillRect(16, 3, 3, 3);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(13, 4, 1, 1);
    ctx.fillRect(17, 4, 1, 1);

    // Rook face
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(11, 6, 8, 5);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(16, 7, 2, 2);

    // Orange scarf & olive mechanic overalls
    ctx.fillStyle = '#f97316';
    ctx.fillRect(9, 11, 11, 2);
    ctx.fillStyle = '#4d7c0f';
    ctx.fillRect(8, 13, 12, 9);
    // Tool belt
    ctx.fillStyle = '#57534e';
    ctx.fillRect(8, 19, 12, 2);
    ctx.fillStyle = '#d6d3d1';
    ctx.fillRect(17, 18, 2, 4);

    // Rook trousers & boots (animated leg cycle)
    ctx.fillStyle = '#365314'; // olive work pants
    if (p.isHovering) {
      // Hovering floating legs pose
      ctx.fillRect(8, 22, 5, 7);
      ctx.fillRect(14, 21, 5, 6);
      // Brown boots
      ctx.fillStyle = '#292524';
      ctx.fillRect(8, 29, 6, 3);
      ctx.fillRect(14, 27, 6, 3);
    } else if (!p.grounded) {
      // Jump pose
      ctx.fillRect(7, 21, 5, 7);
      ctx.fillRect(15, 23, 5, 6);
      ctx.fillStyle = '#292524';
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
      ctx.fillStyle = '#292524';
      ctx.fillRect(6, 28, 6, 4);
      ctx.fillRect(14, 28, 6, 4);
    } else {
      // Idle standing
      ctx.fillRect(8, 22, 5, 7);
      ctx.fillRect(14, 22, 5, 7);
      ctx.fillStyle = '#292524';
      ctx.fillRect(7, 29, 6, 3);
      ctx.fillRect(14, 29, 6, 3);
    }

    ctx.restore();
  }

  /**
   * Draw Granny Marge's patchwork hot-air balloon (the rescue target)
   */
  public static drawBalloon(ctx: CanvasRenderingContext2D, x: number, y: number, frame: number) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    const bob = Math.sin(frame * 0.08) * 3;
    ctx.translate(0, bob);

    // Envelope with striped patches
    const stripes = ['#f59e0b', '#ef4444', '#f8fafc', '#3b82f6', '#22c55e'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = stripes[i];
      ctx.beginPath();
      ctx.ellipse(26, -14, 22 - i * 4.4, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Ropes
    ctx.strokeStyle = '#78716c';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(8, 2); ctx.lineTo(16, 16);
    ctx.moveTo(44, 2); ctx.lineTo(36, 16);
    ctx.stroke();
    // Wicker basket
    ctx.fillStyle = '#a16207';
    ctx.fillRect(15, 16, 22, 12);
    ctx.fillStyle = '#854d0e';
    ctx.fillRect(15, 20, 22, 2);
    ctx.fillRect(15, 25, 22, 1);
    // Granny Marge peeking out (grey bun, round glasses)
    ctx.fillStyle = '#d4d4d8';
    ctx.fillRect(20, 9, 8, 6);
    ctx.fillRect(22, 7, 4, 3);
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(21, 12, 6, 4);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(22, 13, 1, 1);
    ctx.fillRect(25, 13, 1, 1);
    // Burner flame flicker
    if (frame % 16 < 8) {
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(24, 8, 3, 4);
    }
    ctx.fillStyle = '#fef08a';
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.fillText('ESCAPE!', 2, -44);
    ctx.restore();
  }

  /**
   * Draw an Iron Baron guard (brass helmet, red coat)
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

    // Iron Baron guard: rust-red coat with brass buttons
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(2, 8, 12, 14);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(7, 10, 2, 2);
    ctx.fillRect(7, 14, 2, 2);

    // Face
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(4, 3, 8, 5);

    // Round brass helmet with spike
    ctx.fillStyle = '#b45309';
    ctx.fillRect(3, 0, 10, 4);
    ctx.fillRect(7, -3, 2, 3);

    // Moustache
    ctx.fillStyle = '#292524';
    ctx.fillRect(8, 6, 4, 1);

    // Legs (patrol walk cycle)
    ctx.fillStyle = '#44403c';
    const legOffset = Math.sin(frame * 0.25) * 2;
    ctx.fillRect(3, 22, 4, 6 + legOffset);
    ctx.fillRect(9, 22, 4, 6 - legOffset);

    // Net launcher in hand
    ctx.fillStyle = '#64748b';
    ctx.fillRect(12, 13, 5, 3);

    ctx.restore();
  }

  /**
   * Draw a mossy stone owl guardian statue in the background
   */
  public static drawRobotSilhouette(ctx: CanvasRenderingContext2D, x: number, y: number, frame: number) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.fillStyle = '#3f4a3c';
    // Pedestal
    ctx.fillRect(6, 62, 38, 12);
    // Body
    ctx.beginPath();
    ctx.ellipse(25, 40, 17, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    // Ear tufts
    ctx.beginPath();
    ctx.moveTo(11, 22); ctx.lineTo(13, 8); ctx.lineTo(20, 18);
    ctx.moveTo(39, 22); ctx.lineTo(37, 8); ctx.lineTo(30, 18);
    ctx.fill();
    // Big round eyes that softly glow
    const glow = frame % 60 < 50 ? '#a3e635' : '#4d7c0f';
    ctx.fillStyle = '#2b3428';
    ctx.beginPath();
    ctx.arc(18, 28, 6, 0, Math.PI * 2);
    ctx.arc(32, 28, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = glow;
    ctx.fillRect(17, 27, 3, 3);
    ctx.fillRect(31, 27, 3, 3);
    // Moss and a little flower
    ctx.fillStyle = '#4d7c0f';
    ctx.fillRect(8, 58, 12, 4);
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(36, 56, 3, 3);
    ctx.restore();
  }

  /**
   * Draw Platform (ancient stone, crumbling, or metal)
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
      // Ancient stone with lush green vines
      ctx.fillStyle = '#4d5b40'; // Deep antique moss stone
      ctx.fillRect(0, 0, p.w, p.h);

      // Top overgrown grass ledge
      ctx.fillStyle = '#84a956';
      ctx.fillRect(0, 0, p.w, 4);

      // Inlaid golden glyph pattern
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
   * Draw collectibles (glowstone shard, medallion, smoke bomb)
   */
  public static drawGem(ctx: CanvasRenderingContext2D, gem: Gem, frame: number) {
    if (gem.collected) return;

    ctx.save();
    const floatY = Math.sin((frame + gem.pulseOffset) * 0.1) * 4;
    ctx.translate(Math.round(gem.x), Math.round(gem.y + floatY));

    if (gem.type === 'shard') {
      // Glowstone shard - glowing octahedron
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
      // Ancient gold medallion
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

      ctx.fillStyle = '#292524';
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
   * Draw Updraft Steam / wind vent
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
