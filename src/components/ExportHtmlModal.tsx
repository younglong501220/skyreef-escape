import React, { useState } from 'react';
import { Download, Copy, Check, X, FileCode } from 'lucide-react';

interface ExportHtmlModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExportHtmlModal: React.FC<ExportHtmlModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  // Generate complete, self-contained standalone HTML game
  const standaloneHtml = `<!DOCTYPE html>
<html lang="zh-TW">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>1986 天空之城：拉普達大脫逃 (Laputa: The Great Escape)</title>
    <style>
        * { box-sizing: border-box; user-select: none; }
        body {
            background-color: #080c14;
            color: #fff;
            font-family: 'Courier New', Courier, monospace;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            margin: 0;
            overflow: hidden;
        }
        #crt-frame {
            position: relative;
            padding: 16px;
            background: #1e293b;
            border-radius: 16px;
            box-shadow: 0 0 35px rgba(56, 189, 248, 0.25), inset 0 0 15px rgba(0,0,0,0.8);
            border: 3px solid #334155;
        }
        #crt-frame::after {
            content: " ";
            display: block;
            position: absolute;
            top: 16px; left: 16px; bottom: 16px; right: 16px;
            background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), 
                        linear-gradient(90deg, rgba(255, 0, 0, 0.03), rgba(0, 255, 0, 0.01), rgba(0, 0, 255, 0.03));
            background-size: 100% 4px, 6px 100%;
            pointer-events: none;
            border-radius: 6px;
        }
        canvas {
            background: #0f172a;
            display: block;
            border-radius: 6px;
            image-rendering: pixelated;
        }
        .controls-hint {
            margin-top: 14px;
            font-size: 13px;
            color: #38bdf8;
            text-align: center;
            line-height: 1.6;
        }
    </style>
</head>
<body>

<div id="crt-frame">
    <canvas id="gameCanvas" width="640" height="480"></canvas>
</div>

<div class="controls-hint">
    [← / → / A / D] 移動 | [SPACE / W / ↑] 跳躍（空中按住啟動飛行石懸浮） | [R] 重新開始<br>
    ※ 避開墜落巨石與特務，蒐集飛行石碎片，限時內逃往頂層朵拉海盜鼓翼機！
</div>

<script>
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    const now = audioCtx.currentTime;

    if (type === 'jump') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.12);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
    } else if (type === 'gem') {
        osc.type = 'triangle';
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
            const o = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            o.connect(g);
            g.connect(audioCtx.destination);
            o.type = 'triangle';
            o.frequency.setValueAtTime(freq, now + idx * 0.05);
            g.gain.setValueAtTime(0.18, now + idx * 0.05);
            g.gain.linearRampToValueAtTime(0.01, now + (idx + 1) * 0.06);
            o.start(now + idx * 0.05);
            o.stop(now + (idx + 1) * 0.06);
        });
    } else if (type === 'hit') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.linearRampToValueAtTime(35, now + 0.22);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.22);
    } else if (type === 'win') {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
            const o = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            o.connect(g);
            g.connect(audioCtx.destination);
            o.type = 'square';
            o.frequency.setValueAtTime(freq, now + idx * 0.12);
            g.gain.setValueAtTime(0.18, now + idx * 0.12);
            g.gain.linearRampToValueAtTime(0.01, now + (idx + 1) * 0.12);
            o.start(now + idx * 0.12);
            o.stop(now + (idx + 1) * 0.12);
        });
    }
}

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameState = 'START';
let score = 0;
let timeLeft = 50;
let frameCount = 0;

const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (gameState === 'START' && (e.code === 'Space' || e.code === 'Enter')) {
        startGame();
    } else if ((gameState === 'GAMEOVER' || gameState === 'WIN') && e.code === 'KeyR') {
        startGame();
    }
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

const player = {
    x: 50, y: 400, w: 24, h: 32,
    vx: 0, vy: 0, speed: 3.5, jumpForce: -8.5,
    grounded: false, hoverEnergy: 100, maxHover: 100
};

const platforms = [
    { x: 0, y: 450, w: 640, h: 30 },
    { x: 40, y: 370, w: 140, h: 14 },
    { x: 230, y: 330, w: 160, h: 14 },
    { x: 440, y: 290, w: 150, h: 14 },
    { x: 180, y: 230, w: 180, h: 14 },
    { x: 30, y: 170, w: 120, h: 14 },
    { x: 220, y: 120, w: 180, h: 14 },
    { x: 460, y: 90, w: 140, h: 14 }
];

let gems = [];
let hazards = [];
let soldiers = [];

function startGame() {
    gameState = 'PLAYING';
    score = 0;
    timeLeft = 50;
    player.x = 50;
    player.y = 400;
    player.vx = 0;
    player.vy = 0;
    player.hoverEnergy = 100;

    gems = [
        { x: 100, y: 340, collected: false },
        { x: 300, y: 295, collected: false },
        { x: 500, y: 255, collected: false },
        { x: 260, y: 195, collected: false },
        { x: 80, y: 135, collected: false },
        { x: 300, y: 85, collected: false }
    ];

    soldiers = [
        { x: 240, y: 312, vx: 1.5, minX: 230, maxX: 370 },
        { x: 190, y: 212, vx: -1.5, minX: 180, maxX: 340 },
        { x: 230, y: 102, vx: 2, minX: 220, maxX: 380 }
    ];

    hazards = [];
}

function spawnDebris() {
    if (Math.random() < 0.04) {
        hazards.push({
            x: Math.random() * (canvas.width - 40) + 20,
            y: -20,
            vy: Math.random() * 3 + 3,
            size: Math.random() * 8 + 8
        });
    }
}

function update() {
    if (gameState !== 'PLAYING') return;

    frameCount++;
    if (frameCount % 60 === 0 && timeLeft > 0) {
        timeLeft--;
        if (timeLeft <= 0) {
            gameState = 'GAMEOVER';
            playSound('hit');
        }
    }

    if (keys['ArrowLeft'] || keys['KeyA']) player.vx = -player.speed;
    else if (keys['ArrowRight'] || keys['KeyD']) player.vx = player.speed;
    else player.vx = 0;

    if (keys['Space'] || keys['KeyW'] || keys['ArrowUp']) {
        if (player.grounded) {
            player.vy = player.jumpForce;
            player.grounded = false;
            playSound('jump');
        } else if (player.hoverEnergy > 0 && player.vy > -2) {
            player.vy -= 0.55;
            if (player.vy < -1.5) player.vy = -1.5;
            player.hoverEnergy -= 0.8;
        }
    } else {
        if (player.hoverEnergy < player.maxHover) {
            player.hoverEnergy += 0.25;
        }
    }

    player.vy += 0.45;
    player.x += player.vx;
    player.y += player.vy;

    if (player.x < 0) player.x = 0;
    if (player.x + player.w > canvas.width) player.x = canvas.width - player.w;

    player.grounded = false;
    platforms.forEach(plat => {
        if (player.x + player.w > plat.x && player.x < plat.x + plat.w &&
            player.y + player.h >= plat.y && player.y + player.h <= plat.y + 16 &&
            player.vy >= 0) {
            player.y = plat.y - player.h;
            player.vy = 0;
            player.grounded = true;
        }
    });

    gems.forEach(gem => {
        if (!gem.collected && Math.hypot((player.x + player.w/2) - gem.x, (player.y + player.h/2) - gem.y) < 20) {
            gem.collected = true;
            score += 500;
            player.hoverEnergy = Math.min(player.maxHover, player.hoverEnergy + 40);
            playSound('gem');
        }
    });

    soldiers.forEach(s => {
        s.x += s.vx;
        if (s.x < s.minX || s.x > s.maxX) s.vx *= -1;

        if (player.x + player.w > s.x && player.x < s.x + 18 &&
            player.y + player.h > s.y && player.y < s.y + 24) {
            gameState = 'GAMEOVER';
            playSound('hit');
        }
    });

    spawnDebris();
    for (let i = hazards.length - 1; i >= 0; i--) {
        const h = hazards[i];
        h.y += h.vy;
        if (h.x > player.x && h.x < player.x + player.w &&
            h.y > player.y && h.y < player.y + player.h) {
            gameState = 'GAMEOVER';
            playSound('hit');
        }
        if (h.y > canvas.height) hazards.splice(i, 1);
    }

    const exitX = 520, exitY = 40;
    if (player.x + player.w > exitX && player.x < exitX + 50 &&
        player.y + player.h > exitY && player.y < exitY + 40) {
        score += timeLeft * 100;
        gameState = 'WIN';
        playSound('win');
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#0f2038';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#1c344d';
    ctx.beginPath();
    ctx.moveTo(0, 480);
    ctx.lineTo(200, 200);
    ctx.lineTo(340, 260);
    ctx.lineTo(480, 150);
    ctx.lineTo(640, 480);
    ctx.fill();

    platforms.forEach(plat => {
        ctx.fillStyle = '#6b7c52';
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = '#445333';
        ctx.fillRect(plat.x, plat.y + 3, plat.w, 3);
        ctx.fillStyle = '#303d24';
        for (let bx = plat.x; bx < plat.x + plat.w; bx += 20) {
            ctx.fillRect(bx, plat.y + 6, 2, plat.h - 6);
        }
    });

    // Flapter Target
    ctx.fillStyle = '#e5a93b';
    ctx.fillRect(520, 50, 46, 24);
    ctx.fillStyle = '#a33827';
    ctx.fillRect(525, 42, 16, 12);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(510, 60); ctx.lineTo(540, 60);
    ctx.moveTo(550, 60); ctx.lineTo(580, 60);
    ctx.stroke();

    gems.forEach(gem => {
        if (!gem.collected) {
            ctx.fillStyle = '#38bdf8';
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(gem.x, gem.y + Math.sin(frameCount * 0.1) * 3, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    });

    soldiers.forEach(s => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(s.x, s.y, 16, 22);
        ctx.fillStyle = '#fed7aa';
        ctx.fillRect(s.x + (s.vx > 0 ? 8 : 2), s.y + 2, 6, 6);
        ctx.fillStyle = '#000';
        ctx.fillRect(s.x + (s.vx > 0 ? 10 : 2), s.y + 4, 5, 2);
    });

    ctx.fillStyle = '#8f8f9d';
    hazards.forEach(h => {
        ctx.fillRect(h.x, h.y, h.size, h.size);
    });

    if (gameState === 'PLAYING' || gameState === 'START') {
        if (player.hoverEnergy > 10 && keys['Space']) {
            ctx.fillStyle = 'rgba(56, 189, 248, 0.4)';
            ctx.beginPath();
            ctx.arc(player.x + player.w/2, player.y + player.h/2, 22, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(player.x + 2, player.y + 12, 14, 12);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(player.x + 2, player.y + 24, 14, 8);
        ctx.fillStyle = '#fed7aa';
        ctx.fillRect(player.x + 4, player.y + 4, 10, 8);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(player.x + 2, player.y, 14, 5);
        ctx.fillStyle = '#db2777';
        ctx.fillRect(player.x + 14, player.y + 10, 8, 14);
    }

    ctx.fillStyle = '#fff';
    ctx.font = '16px "Courier New", monospace';
    ctx.fillText(\`SCORE: \${score.toString().padStart(6, '0')}\`, 20, 28);
    ctx.fillText(\`TIME: \${timeLeft}s\`, 240, 28);
    
    ctx.fillText(\`LEVISTONE:\`, 440, 28);
    ctx.strokeStyle = '#38bdf8';
    ctx.strokeRect(550, 16, 70, 14);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(552, 18, (player.hoverEnergy / player.maxHover) * 66, 10);

    if (gameState === 'START') {
        ctx.fillStyle = 'rgba(0, 5, 20, 0.85)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#38bdf8';
        ctx.font = '28px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText("LAPUTA : GREAT ESCAPE", canvas.width / 2, 160);
        
        ctx.fillStyle = '#ffd700';
        ctx.font = '16px "Courier New", monospace';
        ctx.fillText("1986 STUDIO GHIBLI TRIBUTE GAME", canvas.width / 2, 200);

        ctx.fillStyle = '#fff';
        ctx.font = '18px "Courier New", monospace';
        ctx.fillText("PRESS [SPACE] OR [ENTER] TO START", canvas.width / 2, 290);

        ctx.fillStyle = '#aaa';
        ctx.font = '13px "Courier New", monospace';
        ctx.fillText("巴魯斯咒語已發動，古城即將崩解！攜帶希達逃脫！", canvas.width / 2, 350);
        ctx.textAlign = 'left';
    } else if (gameState === 'GAMEOVER') {
        ctx.fillStyle = 'rgba(40, 0, 0, 0.85)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#ff4a4a';
        ctx.font = '32px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText("CASTLE COLLAPSED", canvas.width / 2, 200);
        
        ctx.fillStyle = '#fff';
        ctx.font = '18px "Courier New", monospace';
        ctx.fillText("脫逃失敗！遺跡徹底陷落...", canvas.width / 2, 250);
        ctx.fillText("PRESS [R] TO RETRY", canvas.width / 2, 300);
        ctx.textAlign = 'left';
    } else if (gameState === 'WIN') {
        ctx.fillStyle = 'rgba(0, 30, 40, 0.88)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#4ade80';
        ctx.font = '30px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText("BALUS! ESCAPE SUCCESSFUL!", canvas.width / 2, 180);
        
        ctx.fillStyle = '#ffd700';
        ctx.font = '18px "Courier New", monospace';
        ctx.fillText(\`FINAL SCORE: \${score}\`, canvas.width / 2, 230);
        
        ctx.fillStyle = '#fff';
        ctx.font = '15px "Courier New", monospace';
        ctx.fillText("成功登上鼓翼機！拉普達的核心巨樹緩緩升入宇宙...", canvas.width / 2, 280);
        ctx.fillText("PRESS [R] TO PLAY AGAIN", canvas.width / 2, 340);
        ctx.textAlign = 'left';
    }
}

function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

loop();
<\/script>
</body>
</html>`;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(standaloneHtml);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // fallback
    }
  };

  const handleDownload = () => {
    const blob = new Blob([standaloneHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'laputa_great_escape_1986.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="relative w-full max-w-xl rounded-xl border border-sky-500/40 bg-slate-900 p-6 shadow-2xl text-slate-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <FileCode className="w-5 h-5 text-sky-400" />
            <h2 className="text-sm font-bold font-pixel text-sky-300">
              DOWNLOAD STANDALONE HTML (單檔雙擊即玩)
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs leading-relaxed text-slate-300">
          <p>
            你可以將此遊戲直接下載為純 <strong>.html</strong> 檔案（如{' '}
            <code className="px-1.5 py-0.5 bg-slate-800 text-sky-300 rounded">
              laputa_escape.html
            </code>
            ），或複製完整代碼。在任何電腦雙擊檔案即可離線在瀏覽器中遊玩，無需安裝任何伺服器或套件！
          </p>

          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 font-mono text-[11px] text-slate-400 max-h-48 overflow-y-auto">
            <pre className="whitespace-pre">{standaloneHtml.slice(0, 600)}...</pre>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-end gap-3 font-pixel text-xs">
          <button
            onClick={handleCopyCode}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'COPIED!' : 'COPY CODE'}</span>
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded transition-colors shadow-lg shadow-sky-600/30"
          >
            <Download className="w-4 h-4" />
            <span>DOWNLOAD .HTML</span>
          </button>
        </div>
      </div>
    </div>
  );
};
