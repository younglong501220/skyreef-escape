import React, { useState } from 'react';
import {
  Volume2,
  VolumeX,
  Music,
  Tv,
  Trophy,
  BookOpen,
  Download,
  Sparkles,
  Maximize2,
  Minimize2,
  RotateCcw,
} from 'lucide-react';
import { DisplaySettings } from '../types/game';
import { soundEngine } from '../audio/soundEngine';

interface ArcadeCabinetProps {
  settings: DisplaySettings;
  onUpdateSettings: (newSettings: Partial<DisplaySettings>) => void;
  onOpenLeaderboard: () => void;
  onOpenLore: () => void;
  onOpenExport: () => void;
  onVirtualInput: (key: 'left' | 'right' | 'jump' | 'bomb', active: boolean) => void;
  children: React.ReactNode;
}

export const ArcadeCabinet: React.FC<ArcadeCabinetProps> = ({
  settings,
  onUpdateSettings,
  onOpenLeaderboard,
  onOpenLore,
  onOpenExport,
  onVirtualInput,
  children,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleSound = () => {
    const next = !settings.soundEnabled;
    soundEngine.setSoundEnabled(next);
    onUpdateSettings({ soundEnabled: next });
  };

  const toggleBgm = () => {
    const next = !settings.bgmEnabled;
    soundEngine.setBgmEnabled(next);
    onUpdateSettings({ bgmEnabled: next });
  };

  const cycleColorMode = () => {
    const modes: ('rgb' | 'green' | 'amber')[] = ['rgb', 'green', 'amber'];
    const currentIdx = modes.indexOf(settings.colorMode);
    const nextMode = modes[(currentIdx + 1) % modes.length];
    onUpdateSettings({ colorMode: nextMode });
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center">
      {/* Arcade Upper Cabinet Marquee */}
      <div className="w-full bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 border-x-4 border-t-4 border-slate-700 rounded-t-2xl px-6 py-3.5 shadow-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
            <span className="w-3 h-3 rounded-full bg-amber-500 animate-pulse delay-75" />
            <span className="w-3 h-3 rounded-full bg-cyan-500 animate-pulse delay-150" />
          </div>
          <div>
            <h1 className="text-xs sm:text-sm md:text-base font-pixel text-glow-cyan text-cyan-300 tracking-wider">
              SKYREEF ESCAPE 1986
            </h1>
            <p className="text-[10px] text-slate-400 font-mono hidden sm:block">
              浮空島大脫逃 · 8-BIT RETRO ARCADE
            </p>
          </div>
        </div>

        {/* Quick Menu Shortcuts */}
        <div className="flex items-center gap-2 text-xs font-pixel">
          <button
            onClick={onOpenLeaderboard}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-amber-950/60 hover:bg-amber-900/80 border border-amber-600/50 text-amber-300 rounded text-[10px] transition-colors"
            title="名人堂排行榜"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span className="hidden md:inline">RANK</span>
          </button>
          <button
            onClick={onOpenLore}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-sky-950/60 hover:bg-sky-900/80 border border-sky-600/50 text-sky-300 rounded text-[10px] transition-colors"
            title="故事與操作指南"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden md:inline">HELP</span>
          </button>
          <button
            onClick={onOpenExport}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-600/50 text-emerald-300 rounded text-[10px] transition-colors"
            title="下載獨立 HTML 單檔"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden md:inline">HTML</span>
          </button>
        </div>
      </div>

      {/* Arcade Screen Surround Bezel */}
      <div className="w-full bg-slate-900 border-x-4 border-slate-700 px-3 sm:px-8 py-4 sm:py-6 shadow-2xl flex flex-col items-center">
        {children}
      </div>

      {/* Arcade Lower Control Panel & Mobile Virtual Touch Buttons */}
      <div className="w-full bg-gradient-to-t from-slate-950 via-slate-900 to-slate-800 border-x-4 border-b-4 border-slate-700 rounded-b-2xl p-4 shadow-2xl flex flex-col gap-4">
        {/* On-screen Touch Controls (Super useful on mobile & tablet, also testable with mouse) */}
        <div data-lf="controls" className="flex items-center justify-between gap-4 px-2 py-2 bg-slate-950/70 border border-slate-800 rounded-xl">
          {/* Virtual D-Pad (Left / Right) */}
          <div className="flex items-center gap-2">
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                onVirtualInput('left', true);
              }}
              onPointerUp={(e) => {
                e.preventDefault();
                onVirtualInput('left', false);
              }}
              onPointerLeave={() => onVirtualInput('left', false)}
              className="w-14 h-12 rounded-lg bg-slate-800 active:bg-cyan-600 active:scale-95 border-2 border-slate-600 flex items-center justify-center font-pixel text-slate-200 text-xs shadow-md select-none touch-none"
            >
              ◀ A
            </button>
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                onVirtualInput('right', true);
              }}
              onPointerUp={(e) => {
                e.preventDefault();
                onVirtualInput('right', false);
              }}
              onPointerLeave={() => onVirtualInput('right', false)}
              className="w-14 h-12 rounded-lg bg-slate-800 active:bg-cyan-600 active:scale-95 border-2 border-slate-600 flex items-center justify-center font-pixel text-slate-200 text-xs shadow-md select-none touch-none"
            >
              D ▶
            </button>
          </div>

          {/* Center Hint */}
          <div data-lf="hide" className="hidden sm:flex flex-col items-center text-center text-[10px] text-slate-400 font-pixel leading-relaxed">
            <span className="text-cyan-300">HOLD JUMP IN AIR TO HOVER</span>
            <span className="text-slate-500">空中長按跳躍啟動浮光石浮空</span>
          </div>

          {/* Virtual Action Buttons (Jump/Hover & Smoke Bomb) */}
          <div className="flex items-center gap-2">
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                onVirtualInput('bomb', true);
              }}
              onPointerUp={(e) => {
                e.preventDefault();
                onVirtualInput('bomb', false);
              }}
              onPointerLeave={() => onVirtualInput('bomb', false)}
              className="w-14 h-12 rounded-lg bg-amber-900 active:bg-amber-600 active:scale-95 border-2 border-amber-500 flex flex-col items-center justify-center font-pixel text-amber-200 text-[10px] shadow-md select-none touch-none"
              title="煙霧彈 (Stun)"
            >
              <span>BOMB</span>
              <span className="text-[8px] text-amber-400/80">[E]</span>
            </button>
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                onVirtualInput('jump', true);
              }}
              onPointerUp={(e) => {
                e.preventDefault();
                onVirtualInput('jump', false);
              }}
              onPointerLeave={() => onVirtualInput('jump', false)}
              className="w-16 h-12 rounded-lg bg-cyan-700 active:bg-cyan-500 active:scale-95 border-2 border-cyan-400 flex flex-col items-center justify-center font-pixel text-white text-xs shadow-lg shadow-cyan-600/30 select-none touch-none"
              title="跳躍與長按懸浮"
            >
              <span>JUMP</span>
              <span className="text-[8px] text-cyan-200">[SPACE]</span>
            </button>
          </div>
        </div>

        {/* Cabinet Hardware Toggles (Sound, BGM, CRT Scanlines, Color Filter) */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-400 pt-2 border-t border-slate-800">
          <div className="flex items-center gap-3">
            {/* SFX Toggle */}
            <button
              onClick={toggleSound}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] transition-colors ${
                settings.soundEnabled
                  ? 'border-cyan-500/50 bg-cyan-950/40 text-cyan-300'
                  : 'border-slate-700 bg-slate-900 text-slate-500'
              }`}
            >
              {settings.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>SFX: {settings.soundEnabled ? 'ON' : 'OFF'}</span>
            </button>

            {/* BGM Toggle */}
            <button
              onClick={toggleBgm}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] transition-colors ${
                settings.bgmEnabled
                  ? 'border-purple-500/50 bg-purple-950/40 text-purple-300'
                  : 'border-slate-700 bg-slate-900 text-slate-500'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              <span>BGM [M]: {settings.bgmEnabled ? 'ON' : 'OFF'}</span>
            </button>

            {/* Scanlines Toggle */}
            <button
              onClick={() => onUpdateSettings({ scanlines: !settings.scanlines })}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] transition-colors ${
                settings.scanlines
                  ? 'border-emerald-500/50 bg-emerald-950/40 text-emerald-300'
                  : 'border-slate-700 bg-slate-900 text-slate-500'
              }`}
            >
              <Tv className="w-3.5 h-3.5" />
              <span>CRT LINES: {settings.scanlines ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            {/* Color Mode Cycle */}
            <button
              onClick={cycleColorMode}
              className="flex items-center gap-1 px-2.5 py-1 rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[11px] transition-colors"
            >
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>
                FILTER: {settings.colorMode === 'rgb' ? '8-BIT COLOR' : settings.colorMode === 'amber' ? 'AMBER CRT' : 'GREEN CRT'}
              </span>
            </button>

            {/* Fullscreen Toggle */}
            <button
              onClick={toggleFullscreen}
              className="p-1.5 rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              title="全螢幕"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
