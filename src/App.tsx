import { useState } from 'react';
import { GameCanvas } from './game/GameCanvas';
import { ArcadeCabinet } from './components/ArcadeCabinet';
import { CrtOverlay } from './components/CrtOverlay';
import { LeaderboardModal } from './components/LeaderboardModal';
import { LoreModal } from './components/LoreModal';
import { ExportHtmlModal } from './components/ExportHtmlModal';
import { DisplaySettings } from './types/game';

export default function App() {
  // Display and Audio configuration
  const [displaySettings, setDisplaySettings] = useState<DisplaySettings>({
    scanlines: true,
    curvature: true,
    flicker: false,
    colorMode: 'rgb',
    soundEnabled: true,
    bgmEnabled: true,
    volume: 0.6,
  });

  // Modals
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isLoreOpen, setIsLoreOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [pendingScore, setPendingScore] = useState<{ score: number; stage: number } | null>(null);

  // Virtual inputs state for mobile & touch controls
  const [virtualInputs, setVirtualInputs] = useState({
    left: false,
    right: false,
    jump: false,
    bomb: false,
  });

  const handleUpdateSettings = (partial: Partial<DisplaySettings>) => {
    setDisplaySettings((prev) => ({ ...prev, ...partial }));
  };

  const handleVirtualInput = (key: 'left' | 'right' | 'jump' | 'bomb', active: boolean) => {
    setVirtualInputs((prev) => ({ ...prev, [key]: active }));
  };

  const handleGameOver = (finalScore: number, stage: number) => {
    if (finalScore > 3000) {
      setPendingScore({ score: finalScore, stage });
      setIsLeaderboardOpen(true);
    }
  };

  const handleVictory = (finalScore: number) => {
    setPendingScore({ score: finalScore, stage: 3 });
    setIsLeaderboardOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-cyan-500 selection:text-black">
      {/* 3-Zone Top Bar Contract */}
      <header className="w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md px-6 py-3.5 z-40 sticky top-0">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="/"
            className="text-sm sm:text-base font-pixel tracking-wider text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            LAPUTA 1986
          </a>

          {/* Zone 2: Clean text navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-mono text-slate-400">
            <button
              onClick={() => setIsLoreOpen(true)}
              className="hover:text-slate-100 transition-colors"
            >
              故事與操作 (Story & Controls)
            </button>
            <button
              onClick={() => setIsLeaderboardOpen(true)}
              className="hover:text-slate-100 transition-colors"
            >
              名人榜 (Hall of Fame)
            </button>
            <button
              onClick={() => setIsExportOpen(true)}
              className="hover:text-slate-100 transition-colors"
            >
              下載單檔 (Standalone HTML)
            </button>
          </nav>

          {/* Zone 3: 1-2 primary actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsExportOpen(true)}
              className="px-3.5 py-1.5 text-xs font-pixel text-slate-900 bg-cyan-400 hover:bg-cyan-300 rounded shadow-md shadow-cyan-500/20 transition-all whitespace-nowrap"
            >
              EXPORT .HTML
            </button>
          </div>
        </div>
      </header>

      {/* Main Arcade Centerstage */}
      <main className="flex-1 flex flex-col items-center justify-center p-3 sm:p-6 md:p-8">
        <ArcadeCabinet
          settings={displaySettings}
          onUpdateSettings={handleUpdateSettings}
          onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
          onOpenLore={() => setIsLoreOpen(true)}
          onOpenExport={() => setIsExportOpen(true)}
          onVirtualInput={handleVirtualInput}
        >
          <CrtOverlay settings={displaySettings}>
            <GameCanvas
              onGameOver={handleGameOver}
              onVictory={handleVictory}
              virtualInputs={virtualInputs}
            />
          </CrtOverlay>
        </ArcadeCabinet>

        {/* Quick Instructions Kicker under Cabinet */}
        <div className="mt-6 text-center text-xs text-slate-400 max-w-xl font-mono leading-relaxed space-y-1">
          <p className="text-slate-300">
            [鍵盤操作] 左右鍵移動 · [SPACE] 跳躍並<strong>長按懸浮滯空</strong> · [E] 施放煙霧彈 · [P] 暫停 · [M] 靜音 · [R] 重生
          </p>
          <p className="text-slate-500 text-[11px]">
            空中城堡即將崩解，避開墜落巨石與黑衣特務，在倒數歸零前搭上頂層朵拉一族的鼓翼機！
          </p>
        </div>
      </main>

      {/* Editorial Footer */}
      <footer className="w-full border-t border-slate-900 bg-slate-950 px-6 py-4 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            向 1986 年吉卜力工作室經典動畫電影《天空之城》（Tenkū no Shiro Rapyuta）致敬
          </span>
          <span>
            Pure Canvas & 8-Bit Web Audio Synthesizer · 1986 Arcade Edition
          </span>
        </div>
      </footer>

      {/* Modals */}
      <LeaderboardModal
        isOpen={isLeaderboardOpen}
        onClose={() => {
          setIsLeaderboardOpen(false);
          setPendingScore(null);
        }}
        newScore={pendingScore}
        onScoreSubmitted={() => setPendingScore(null)}
      />

      <LoreModal
        isOpen={isLoreOpen}
        onClose={() => setIsLoreOpen(false)}
      />

      <ExportHtmlModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
      />
    </div>
  );
}
