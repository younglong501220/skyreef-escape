import React, { useRef, useEffect, useCallback, useState } from 'react';
import { GameState, Player, Platform, Gem, Soldier, Bullet, Hazard, Particle, WindVent } from '../types/game';
import { STAGES } from './levels';
import { SpriteRenderer } from './sprites';
import { soundEngine } from '../audio/soundEngine';

interface GameCanvasProps {
  onGameOver: (finalScore: number, stage: number) => void;
  onVictory: (finalScore: number) => void;
  virtualInputs: {
    left: boolean;
    right: boolean;
    jump: boolean;
    bomb: boolean;
  };
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  onGameOver,
  onVictory,
  virtualInputs,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // High-level game state
  const [currentAct, setCurrentAct] = useState(1);
  const [gameState, setGameState] = useState<GameState>('START');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45);
  const [hoverEnergy, setHoverEnergy] = useState(100);
  const [bombs, setBombs] = useState(1);

  // Mutable game loop references
  const loopRef = useRef<number | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const frameCountRef = useRef(0);

  // Entities
  const playerRef = useRef<Player>({
    x: 50,
    y: 400,
    w: 22,
    h: 32,
    vx: 0,
    vy: 0,
    speed: 3.6,
    jumpForce: -8.8,
    grounded: false,
    hoverEnergy: 100,
    maxHover: 100,
    facing: 1,
    isHovering: false,
    walkFrame: 0,
    smokeBombs: 1,
    invulnerableTimer: 0,
  });

  const platformsRef = useRef<Platform[]>([]);
  const gemsRef = useRef<Gem[]>([]);
  const soldiersRef = useRef<Soldier[]>([]);
  const bulletsRef = useRef<Bullet[]>([]);
  const hazardsRef = useRef<Hazard[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const windVentsRef = useRef<WindVent[]>([]);

  // Clouds for parallax background
  const cloudsRef = useRef<{ x: number; y: number; speed: number; w: number; h: number }[]>([
    { x: 40, y: 80, speed: 0.25, w: 90, h: 28 },
    { x: 260, y: 140, speed: 0.18, w: 120, h: 36 },
    { x: 480, y: 60, speed: 0.35, w: 80, h: 24 },
    { x: 120, y: 220, speed: 0.12, w: 140, h: 40 },
  ]);

  // Load a stage
  const loadStage = useCallback((actNum: number, keepScore = 0) => {
    const stage = STAGES.find((s) => s.id === actNum) || STAGES[0];
    setCurrentAct(actNum);
    setTimeLeft(stage.targetTime);
    setGameState('PLAYING');

    playerRef.current = {
      x: 50,
      y: 400,
      w: 22,
      h: 32,
      vx: 0,
      vy: 0,
      speed: 3.6,
      jumpForce: -8.8,
      grounded: false,
      hoverEnergy: 100,
      maxHover: 100,
      facing: 1,
      isHovering: false,
      walkFrame: 0,
      smokeBombs: 1,
      invulnerableTimer: 45, // brief spawn safety
    };

    // Deep clone stage platforms so crumbling state is fresh
    platformsRef.current = stage.platforms.map((p) => ({
      ...p,
      crumbleTimer: p.type === 'crumbling' ? 75 : undefined, // ~1.25s
      crumbled: false,
      opacity: 1,
      shake: 0,
    }));

    gemsRef.current = stage.gems.map((g) => ({ ...g, collected: false }));
    soldiersRef.current = stage.soldiers.map((s) => ({ ...s, stunTimer: 0, state: 'patrol' }));
    bulletsRef.current = [];
    hazardsRef.current = [];
    particlesRef.current = [];
    windVentsRef.current = stage.windVents.map((v) => ({ ...v }));

    soundEngine.startBgm();
  }, []);

  // Start fresh game from Stage 1
  const startFreshGame = useCallback(() => {
    setScore(0);
    loadStage(1, 0);
  }, [loadStage]);

  // Use smoke bomb ability
  const triggerSmokeBomb = useCallback(() => {
    const p = playerRef.current;
    if (p.smokeBombs <= 0) return;

    p.smokeBombs -= 1;
    setBombs(p.smokeBombs);
    soundEngine.playBomb();

    // Stun all soldiers
    soldiersRef.current.forEach((s) => {
      s.state = 'stunned';
      s.stunTimer = 240; // ~4 seconds
    });

    // Clear nearby falling hazards
    hazardsRef.current = [];

    // Burst particles around player
    for (let i = 0; i < 35; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 2;
      particlesRef.current.push({
        x: p.x + p.w / 2,
        y: p.y + p.h / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: Math.random() > 0.5 ? '#f8fafc' : '#94a3b8',
        life: 0,
        maxLife: 30 + Math.random() * 20,
        size: Math.random() * 6 + 4,
      });
    }
  }, []);

  // Keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;

      if (e.code === 'KeyP') {
        setGameState((prev) => (prev === 'PLAYING' ? 'PAUSED' : prev === 'PAUSED' ? 'PLAYING' : prev));
      } else if (e.code === 'KeyM') {
        soundEngine.setBgmEnabled(!soundEngine.isMuted());
      } else if (e.code === 'KeyE' || e.code === 'KeyB') {
        triggerSmokeBomb();
      } else if (gameState === 'START' && (e.code === 'Space' || e.code === 'Enter')) {
        startFreshGame();
      } else if ((gameState === 'GAMEOVER' || gameState === 'VICTORY') && e.code === 'KeyR') {
        startFreshGame();
      } else if (gameState === 'STAGE_CLEAR' && (e.code === 'Space' || e.code === 'Enter')) {
        const next = currentAct + 1;
        if (next <= 3) {
          loadStage(next, score);
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState, currentAct, score, startFreshGame, loadStage, triggerSmokeBomb]);

  // Trigger bomb if virtual touch pressed
  useEffect(() => {
    if (virtualInputs.bomb) {
      triggerSmokeBomb();
    }
  }, [virtualInputs.bomb, triggerSmokeBomb]);

  // Main Game Loop (Physics & Drawing)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const gameLoop = () => {
      frameCountRef.current++;
      const frame = frameCountRef.current;
      const keys = keysRef.current;
      const p = playerRef.current;

      // Combine keyboard and virtual touch inputs
      const isLeft = keys['ArrowLeft'] || keys['KeyA'] || virtualInputs.left;
      const isRight = keys['ArrowRight'] || keys['KeyD'] || virtualInputs.right;
      const isJump = keys['Space'] || keys['KeyW'] || keys['ArrowUp'] || virtualInputs.jump;

      // ------------------------------------------------------------------
      // UPDATE STATE (IF PLAYING)
      // ------------------------------------------------------------------
      if (gameState === 'PLAYING') {
        // Countdown timer (every 60 frames = 1 sec)
        if (frame % 60 === 0 && timeLeft > 0) {
          setTimeLeft((prev) => {
            const nextTime = prev - 1;
            if (nextTime <= 0) {
              setGameState('GAMEOVER');
              soundEngine.playHit();
              soundEngine.stopBgm();
              onGameOver(score, currentAct);
            }
            return nextTime;
          });
        }

        // Invulnerability countdown
        if (p.invulnerableTimer > 0) {
          p.invulnerableTimer--;
        }

        // Horizontal Movement
        if (isLeft) {
          p.vx = -p.speed;
          p.facing = -1;
        } else if (isRight) {
          p.vx = p.speed;
          p.facing = 1;
        } else {
          p.vx *= 0.8; // Inertia deceleration
          if (Math.abs(p.vx) < 0.1) p.vx = 0;
        }

        // Jump & Levistone Levitation (飛行石浮空)
        p.isHovering = false;
        if (isJump) {
          if (p.grounded) {
            p.vy = p.jumpForce;
            p.grounded = false;
            soundEngine.playJump();
          } else if (p.hoverEnergy > 0 && p.vy > -2.2) {
            // Levitation active!
            p.isHovering = true;
            p.vy -= 0.62;
            if (p.vy < -1.8) p.vy = -1.8;
            p.hoverEnergy = Math.max(0, p.hoverEnergy - 0.75);

            if (frame % 15 === 0) {
              soundEngine.playHover();
            }

            // Spawn floating levistone sparkles
            if (frame % 3 === 0) {
              particlesRef.current.push({
                x: p.x + p.w / 2 + (Math.random() * 12 - 6),
                y: p.y + p.h - 4,
                vx: (Math.random() - 0.5) * 1.5,
                vy: Math.random() * 2 + 1,
                color: Math.random() > 0.4 ? '#38bdf8' : '#7dd3fc',
                life: 0,
                maxLife: 25,
                size: Math.random() * 3 + 2,
              });
            }
          }
        } else {
          // Slowly recharge levistone when not hovering
          if (p.grounded && p.hoverEnergy < p.maxHover) {
            p.hoverEnergy = Math.min(p.maxHover, p.hoverEnergy + 0.35);
          } else if (!p.grounded && p.hoverEnergy < p.maxHover) {
            p.hoverEnergy = Math.min(p.maxHover, p.hoverEnergy + 0.08);
          }
        }
        setHoverEnergy(p.hoverEnergy);

        // Wind Vents Acceleration
        windVentsRef.current.forEach((vent) => {
          if (
            p.x + p.w > vent.x &&
            p.x < vent.x + vent.w &&
            p.y + p.h > vent.y &&
            p.y < vent.y + vent.h
          ) {
            p.vy += vent.force;
            if (p.vy < -6.5) p.vy = -6.5; // Upward jet
          }
        });

        // Apply Gravity
        p.vy += 0.45;
        if (p.vy > 9.5) p.vy = 9.5; // Terminal velocity clamp

        p.x += p.vx;
        p.y += p.vy;

        // Screen boundary clamp
        if (p.x < 0) p.x = 0;
        if (p.x + p.w > canvas.width) p.x = canvas.width - p.w;

        // Bottom abyss death
        if (p.y > canvas.height + 40) {
          setGameState('GAMEOVER');
          soundEngine.playHit();
          soundEngine.stopBgm();
          onGameOver(score, currentAct);
        }

        // Platform Collisions & Crumbling Logic
        p.grounded = false;
        platformsRef.current.forEach((plat) => {
          if (plat.crumbled) return;

          // Check if landing on top of platform
          if (
            p.x + p.w > plat.x &&
            p.x < plat.x + plat.w &&
            p.y + p.h >= plat.y &&
            p.y + p.h <= plat.y + 16 &&
            p.vy >= 0
          ) {
            p.y = plat.y - p.h;
            p.vy = 0;
            p.grounded = true;

            // If crumbling platform, tick down
            if (plat.type === 'crumbling' && plat.crumbleTimer !== undefined) {
              plat.crumbleTimer--;
              if (plat.crumbleTimer < 40) {
                plat.shake = 1;
              }
              if (plat.crumbleTimer <= 0) {
                plat.crumbled = true;
                soundEngine.playCrumble();

                // Spawn stone debris from crumbling platform
                for (let i = 0; i < 12; i++) {
                  particlesRef.current.push({
                    x: plat.x + Math.random() * plat.w,
                    y: plat.y + 6,
                    vx: (Math.random() - 0.5) * 3,
                    vy: Math.random() * 3 + 2,
                    color: '#78716c',
                    life: 0,
                    maxLife: 35,
                    size: Math.random() * 5 + 3,
                  });
                }
              }
            }
          }
        });

        // Collectibles Collision
        gemsRef.current.forEach((gem) => {
          if (gem.collected) return;
          const dist = Math.hypot(p.x + p.w / 2 - gem.x, p.y + p.h / 2 - gem.y);
          if (dist < 22) {
            gem.collected = true;
            if (gem.type === 'shard') {
              setScore((s) => s + 500);
              p.hoverEnergy = Math.min(p.maxHover, p.hoverEnergy + 45);
              soundEngine.playGem();
            } else if (gem.type === 'medallion') {
              setScore((s) => s + 1200);
              soundEngine.playMedallion();
            } else if (gem.type === 'bomb') {
              p.smokeBombs += 1;
              setBombs(p.smokeBombs);
              setScore((s) => s + 300);
              soundEngine.playMedallion();
            }

            // Pickup sparkle particles
            for (let i = 0; i < 14; i++) {
              const ang = Math.random() * Math.PI * 2;
              particlesRef.current.push({
                x: gem.x,
                y: gem.y,
                vx: Math.cos(ang) * (Math.random() * 3 + 1),
                vy: Math.sin(ang) * (Math.random() * 3 + 1),
                color: gem.type === 'shard' ? '#38bdf8' : '#fbbf24',
                life: 0,
                maxLife: 20,
                size: Math.random() * 3 + 2,
              });
            }
          }
        });

        // Soldiers AI & Hazards
        soldiersRef.current.forEach((s) => {
          if (s.state === 'stunned') {
            s.stunTimer--;
            if (s.stunTimer <= 0) s.state = 'patrol';
            return;
          }

          s.x += s.vx;
          if (s.x <= s.minX) {
            s.x = s.minX;
            s.vx = Math.abs(s.vx);
            s.facing = 1;
          } else if (s.x >= s.maxX) {
            s.x = s.maxX;
            s.vx = -Math.abs(s.vx);
            s.facing = -1;
          }

          // Shoot warning dart occasionally
          s.shootCooldown--;
          if (s.shootCooldown <= 0) {
            s.shootCooldown = 110 + Math.random() * 60;
            bulletsRef.current.push({
              x: s.facing === 1 ? s.x + s.w + 2 : s.x - 4,
              y: s.y + 14,
              vx: s.facing * 3.8,
              size: 4,
            });
            soundEngine.playShoot();
          }

          // Soldier collision with player
          if (
            p.invulnerableTimer === 0 &&
            p.x + p.w > s.x &&
            p.x < s.x + s.w &&
            p.y + p.h > s.y &&
            p.y < s.y + s.h
          ) {
            setGameState('GAMEOVER');
            soundEngine.playHit();
            soundEngine.stopBgm();
            onGameOver(score, currentAct);
          }
        });

        // Bullets update & collision
        for (let i = bulletsRef.current.length - 1; i >= 0; i--) {
          const b = bulletsRef.current[i];
          b.x += b.vx;
          if (
            p.invulnerableTimer === 0 &&
            b.x > p.x &&
            b.x < p.x + p.w &&
            b.y > p.y &&
            b.y < p.y + p.h
          ) {
            setGameState('GAMEOVER');
            soundEngine.playHit();
            soundEngine.stopBgm();
            onGameOver(score, currentAct);
          }
          if (b.x < -10 || b.x > canvas.width + 10) {
            bulletsRef.current.splice(i, 1);
          }
        }

        // Spawning Falling Debris
        const stage = STAGES.find((s) => s.id === currentAct) || STAGES[0];
        if (Math.random() < stage.debrisRate) {
          hazardsRef.current.push({
            x: Math.random() * (canvas.width - 50) + 25,
            y: -25,
            vy: Math.random() * 3 + 2.8,
            vx: (Math.random() - 0.5) * 0.8,
            size: Math.random() * 10 + 10,
            rotation: 0,
            rotSpeed: (Math.random() - 0.5) * 0.1,
            type: Math.random() > 0.8 ? 'gear' : 'stone',
          });
        }

        // Falling hazards update & collision
        for (let i = hazardsRef.current.length - 1; i >= 0; i--) {
          const h = hazardsRef.current[i];
          h.y += h.vy;
          h.x += h.vx;
          h.rotation += h.rotSpeed;

          // Collision with player
          if (
            p.invulnerableTimer === 0 &&
            h.x + h.size / 2 > p.x &&
            h.x - h.size / 2 < p.x + p.w &&
            h.y + h.size / 2 > p.y &&
            h.y - h.size / 2 < p.y + p.h
          ) {
            setGameState('GAMEOVER');
            soundEngine.playHit();
            soundEngine.stopBgm();
            onGameOver(score, currentAct);
          }

          if (h.y > canvas.height + 30) {
            hazardsRef.current.splice(i, 1);
          }
        }

        // Particles update
        for (let i = particlesRef.current.length - 1; i >= 0; i--) {
          const part = particlesRef.current[i];
          part.x += part.vx;
          part.y += part.vy;
          part.life++;
          if (part.life >= part.maxLife) {
            particlesRef.current.splice(i, 1);
          }
        }

        // Parallax Clouds drift
        cloudsRef.current.forEach((c) => {
          c.x += c.speed;
          if (c.x > canvas.width + 40) c.x = -c.w - 20;
        });

        // Check Target Flapter extraction!
        const exitX = stage.exitX;
        const exitY = stage.exitY;
        if (
          p.x + p.w > exitX &&
          p.x < exitX + 54 &&
          p.y + p.h > exitY &&
          p.y < exitY + 45
        ) {
          const timeBonus = timeLeft * 100;
          const finalStageScore = score + timeBonus;
          setScore(finalStageScore);

          if (currentAct < 3) {
            setGameState('STAGE_CLEAR');
            soundEngine.playStageClear();
          } else {
            setGameState('VICTORY');
            soundEngine.playWin();
            onVictory(finalStageScore);
          }
        }
      }

      // ------------------------------------------------------------------
      // DRAW CANVAS
      // ------------------------------------------------------------------
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Deep sky gradient
      const stage = STAGES.find((s) => s.id === currentAct) || STAGES[0];
      const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      skyGrad.addColorStop(0, stage.bgGradient[0]);
      skyGrad.addColorStop(1, stage.bgGradient[1]);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Distant Laputa Ruins Silhouette & Aetherium Tree Root
      ctx.fillStyle = '#111e2e';
      ctx.beginPath();
      ctx.moveTo(0, 480);
      ctx.lineTo(80, 320);
      ctx.lineTo(190, 240);
      ctx.lineTo(320, 290);
      ctx.lineTo(470, 160);
      ctx.lineTo(580, 220);
      ctx.lineTo(640, 480);
      ctx.closePath();
      ctx.fill();

      // Ancient Giant Aetherium Tree Trunk in background
      ctx.fillStyle = '#162b42';
      ctx.beginPath();
      ctx.moveTo(250, 480);
      ctx.lineTo(280, 180);
      ctx.bezierCurveTo(290, 100, 330, 40, 380, 0);
      ctx.lineTo(440, 0);
      ctx.bezierCurveTo(390, 60, 350, 140, 340, 480);
      ctx.closePath();
      ctx.fill();

      // Ancient Robot Soldier standing silently in background
      SpriteRenderer.drawRobotSilhouette(ctx, 360, 380, frame);

      // Parallax drifting 8-bit clouds
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      cloudsRef.current.forEach((c) => {
        ctx.beginPath();
        ctx.roundRect(c.x, c.y, c.w, c.h, 12);
        ctx.fill();
      });

      // Wind Vents
      windVentsRef.current.forEach((v) => {
        SpriteRenderer.drawWindVent(ctx, v, frame);
      });

      // Platforms
      platformsRef.current.forEach((plat) => {
        SpriteRenderer.drawPlatform(ctx, plat, frame);
      });

      // Flapter Extraction craft
      SpriteRenderer.drawFlapter(ctx, stage.exitX, stage.exitY, frame);

      // Collectibles
      gemsRef.current.forEach((gem) => {
        SpriteRenderer.drawGem(ctx, gem, frame);
      });

      // Soldiers
      soldiersRef.current.forEach((s) => {
        SpriteRenderer.drawSoldier(ctx, s, frame);
      });

      // Bullets / Darts
      ctx.fillStyle = '#f87171';
      bulletsRef.current.forEach((b) => {
        ctx.fillRect(b.x, b.y, b.size, 2);
      });

      // Falling Debris Hazards
      hazardsRef.current.forEach((h) => {
        SpriteRenderer.drawHazard(ctx, h);
      });

      // Particles
      particlesRef.current.forEach((part) => {
        ctx.fillStyle = part.color;
        const alpha = 1 - part.life / part.maxLife;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillRect(part.x, part.y, part.size, part.size);
        ctx.globalAlpha = 1;
      });

      // Player (Pazu + Sheeta)
      if (gameState !== 'VICTORY') {
        SpriteRenderer.drawPlayer(ctx, p, frame);
      }

      // ------------------------------------------------------------------
      // RETRO HUD HEADER
      // ------------------------------------------------------------------
      ctx.fillStyle = '#ffffff';
      ctx.font = '10px "Press Start 2P", monospace';

      // 1. Score
      ctx.fillText(`SCORE:${score.toString().padStart(6, '0')}`, 16, 24);

      // 2. Escape Timer
      ctx.fillStyle = timeLeft <= 10 ? '#ef4444' : '#ffffff';
      ctx.fillText(`TIME:${timeLeft.toString().padStart(2, '0')}s`, 200, 24);

      // 3. Act / Stage
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`ACT:${currentAct}/3`, 330, 24);

      // 4. Levistone Energy Gauge
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(`AETHER`, 425, 24);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      ctx.strokeRect(495, 14, 70, 12);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(497, 16, (p.hoverEnergy / p.maxHover) * 66, 8);

      // 5. Smoke Bombs indicator
      ctx.fillStyle = '#f59e0b';
      ctx.fillText(`BOMB:`, 580, 24);
      for (let bi = 0; bi < p.smokeBombs; bi++) {
        ctx.beginPath();
        ctx.arc(625 + bi * 10, 20, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // ------------------------------------------------------------------
      // OVERLAY SCREENS (START, PAUSED, STAGE CLEAR, GAMEOVER, VICTORY)
      // ------------------------------------------------------------------
      if (gameState === 'START') {
        ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.textAlign = 'center';

        // Title
        ctx.fillStyle = '#38bdf8';
        ctx.font = '20px "Press Start 2P", monospace';
        ctx.fillText('LAPUTA : GREAT ESCAPE', canvas.width / 2, 140);

        ctx.fillStyle = '#fbbf24';
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.fillText('1986 STUDIO GHIBLI ARCADE TRIBUTE', canvas.width / 2, 175);

        // Flash message
        if (Math.floor(frame / 25) % 2 === 0) {
          ctx.fillStyle = '#ffffff';
          ctx.font = '12px "Press Start 2P", monospace';
          ctx.fillText('PRESS [SPACE] OR CLICK START', canvas.width / 2, 260);
        }

        ctx.fillStyle = '#94a3b8';
        ctx.font = '9px "Press Start 2P", monospace';
        ctx.fillText('HOLD [SPACE] IN AIR FOR LEVISTONE HOVER', canvas.width / 2, 320);
        ctx.fillText('AVOID PATROLLING AGENTS & COLLAPSING RUINS', canvas.width / 2, 345);
        ctx.fillText('REACH DOLA PIRATE FLAPTER AT SUMMIT!', canvas.width / 2, 370);

        ctx.textAlign = 'left';
      } else if (gameState === 'PAUSED') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#fbbf24';
        ctx.font = '18px "Press Start 2P", monospace';
        ctx.fillText('GAME PAUSED', canvas.width / 2, 230);
        ctx.fillStyle = '#ffffff';
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.fillText('PRESS [P] TO RESUME', canvas.width / 2, 270);
        ctx.textAlign = 'left';
      } else if (gameState === 'STAGE_CLEAR') {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#4ade80';
        ctx.font = '16px "Press Start 2P", monospace';
        ctx.fillText(`ACT ${currentAct} ESCAPED!`, canvas.width / 2, 170);

        ctx.fillStyle = '#ffffff';
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.fillText(`TIME BONUS: +${timeLeft * 100} PTS`, canvas.width / 2, 215);
        ctx.fillText(`CURRENT SCORE: ${score} PTS`, canvas.width / 2, 245);

        if (Math.floor(frame / 20) % 2 === 0) {
          ctx.fillStyle = '#fbbf24';
          ctx.font = '11px "Press Start 2P", monospace';
          ctx.fillText(`PRESS [SPACE] FOR ACT ${currentAct + 1}`, canvas.width / 2, 310);
        }

        ctx.textAlign = 'left';
      } else if (gameState === 'GAMEOVER') {
        ctx.fillStyle = 'rgba(30, 10, 10, 0.9)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#ef4444';
        ctx.font = '20px "Press Start 2P", monospace';
        ctx.fillText('CASTLE COLLAPSED', canvas.width / 2, 180);

        ctx.fillStyle = '#f87171';
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.fillText('脫逃失敗！遺跡徹底崩解...', canvas.width / 2, 220);

        ctx.fillStyle = '#ffffff';
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.fillText(`FINAL SCORE: ${score}`, canvas.width / 2, 260);

        if (Math.floor(frame / 20) % 2 === 0) {
          ctx.fillStyle = '#fbbf24';
          ctx.font = '11px "Press Start 2P", monospace';
          ctx.fillText('PRESS [R] TO RETRY', canvas.width / 2, 320);
        }

        ctx.textAlign = 'left';
      } else if (gameState === 'VICTORY') {
        ctx.fillStyle = 'rgba(8, 20, 36, 0.92)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.textAlign = 'center';

        // Floating giant tree of life ascending to space
        ctx.fillStyle = '#4ade80';
        ctx.font = '16px "Press Start 2P", monospace';
        ctx.fillText('BALUS! ESCAPE SUCCESSFUL!', canvas.width / 2, 140);

        ctx.fillStyle = '#fbbf24';
        ctx.font = '12px "Press Start 2P", monospace';
        ctx.fillText(`GRAND TOTAL SCORE: ${score}`, canvas.width / 2, 190);

        ctx.fillStyle = '#38bdf8';
        ctx.font = '9px "Press Start 2P", monospace';
        ctx.fillText('成功登上鼓翼機！拉普達的核心巨樹緩緩升入宇宙...', canvas.width / 2, 240);
        ctx.fillText('巴魯與希達迎向充滿光明的未來。', canvas.width / 2, 265);

        if (Math.floor(frame / 20) % 2 === 0) {
          ctx.fillStyle = '#ffffff';
          ctx.font = '11px "Press Start 2P", monospace';
          ctx.fillText('PRESS [R] TO PLAY AGAIN', canvas.width / 2, 330);
        }

        ctx.textAlign = 'left';
      }

      animId = requestAnimationFrame(gameLoop);
    };

    animId = requestAnimationFrame(gameLoop);
    loopRef.current = animId;

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [gameState, currentAct, timeLeft, score, onGameOver, onVictory, virtualInputs]);

  // Click on canvas to handle state transitions
  const handleCanvasClick = () => {
    if (gameState === 'START') {
      startFreshGame();
    } else if (gameState === 'STAGE_CLEAR') {
      const next = currentAct + 1;
      if (next <= 3) {
        loadStage(next, score);
      }
    } else if (gameState === 'GAMEOVER' || gameState === 'VICTORY') {
      startFreshGame();
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center">
      <canvas
        ref={canvasRef}
        width={640}
        height={480}
        onClick={handleCanvasClick}
        className="w-full max-w-[640px] aspect-[4/3] cursor-pointer block select-none bg-slate-950"
      />
    </div>
  );
};
