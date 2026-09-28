import React from 'react';
import { BookOpen, X, Sparkles, Shield, Compass, Key } from 'lucide-react';

interface LoreModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoreModal: React.FC<LoreModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-sky-500/40 bg-slate-900 p-6 shadow-2xl text-slate-200 font-sans">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-sky-400" />
            <div>
              <h2 className="text-base font-bold text-sky-300 font-pixel tracking-wide">
                LAPUTA : THE GREAT ESCAPE 1986
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 font-mono">
                1986 年吉卜力經典動畫《天空之城》致敬資料館與操作指引
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="mt-5 space-y-6 text-sm leading-relaxed">
          {/* Synopsis */}
          <div className="p-4 rounded-lg bg-sky-950/30 border border-sky-500/20">
            <h3 className="font-semibold text-sky-300 flex items-center gap-2 mb-2 font-pixel text-xs">
              <Sparkles className="w-4 h-4 text-sky-400" />
              故事背景 (STORY PROLOGUE)
            </h3>
            <p className="text-slate-300 text-xs leading-relaxed">
              當古老毀滅咒語「巴魯斯（バルス）」被唸出時，束縛在拉普達核心的邪惡王座與武裝要塞瞬間瓦解崩落！
              巴魯（Pazu）背負著昏迷後甦醒的希達（Sheeta），必須在整個空中城堡徹底分崩離析前，
              穿越崩解的懸浮長廊與巡邏特務，登上空賊朵拉一族的鼓翼機（Flapter）逃出生天！
            </p>
          </div>

          {/* Controls */}
          <div>
            <h3 className="font-semibold text-amber-300 flex items-center gap-2 mb-3 font-pixel text-xs">
              <Key className="w-4 h-4 text-amber-400" />
              操作指南 (CONTROLS)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-800/80 rounded border border-slate-700">
                <span className="font-bold text-sky-400 font-mono">[← / →] 或 [A / D]</span>
                <p className="text-slate-300 mt-1">左右奔跑移動，控制移動動量與空中轉向。</p>
              </div>
              <div className="p-3 bg-slate-800/80 rounded border border-slate-700">
                <span className="font-bold text-amber-400 font-mono">[SPACE / W / ↑] 跳躍與懸浮</span>
                <p className="text-slate-300 mt-1">
                  著地時計為跳躍；<strong>在空中持續長按</strong>可發動「飛行石懸浮」，大幅減緩下墜速度，橫越無底深淵！
                </p>
              </div>
              <div className="p-3 bg-slate-800/80 rounded border border-slate-700">
                <span className="font-bold text-emerald-400 font-mono">[E / B / ACTION] 煙霧彈 / 巴魯斯閃光</span>
                <p className="text-slate-300 mt-1">
                  拾取朵拉的海盜煙霧彈後可施放，使全螢幕特務暫時眩暈失去攻擊能力！
                </p>
              </div>
              <div className="p-3 bg-slate-800/80 rounded border border-slate-700">
                <span className="font-bold text-purple-400 font-mono">[R] 重新開始 · [P] 暫停 · [M] 靜音</span>
                <p className="text-slate-300 mt-1">隨時重啟冒險或調整音量與視訊 CRT 掃描線濾鏡。</p>
              </div>
            </div>
          </div>

          {/* Core Mechanics */}
          <div>
            <h3 className="font-semibold text-emerald-300 flex items-center gap-2 mb-3 font-pixel text-xs">
              <Compass className="w-4 h-4 text-emerald-400" />
              冒險核心機制 (GAME MECHANICS)
            </h3>
            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex items-start gap-2">
                <span className="text-sky-400 font-bold">1. 飛行石能量槽 (LEVISTONE)：</span>
                <span>長按空中浮空會消耗能量；腳踏實地時會自動緩慢回充，撿起青藍色水晶碎片可瞬間大幅充能！</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-amber-400 font-bold">2. 風化崩落石階 (CRUMBLING BRICKS)：</span>
                <span>部分古代石板已經脆化，踏上 1.2 秒後會發抖並徹底墜落，切勿久留！</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-red-400 font-bold">3. 穆斯卡黑衣特務 (SECRET AGENTS)：</span>
                <span>穿著西裝墨鏡的特務會在平台來回巡邏並發射暗器麻醉針，請藉由浮空繞過或使用煙霧彈擊暈。</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-cyan-400 font-bold">4. 上升聖石氣流 (AETHERIUM VENTS)：</span>
                <span>從遺跡下層噴發的青色神秘升力氣流，踏入即可直接衝上半空！</span>
              </div>
            </div>
          </div>

          {/* Cast */}
          <div>
            <h3 className="font-semibold text-purple-300 flex items-center gap-2 mb-3 font-pixel text-xs">
              <Shield className="w-4 h-4 text-purple-400" />
              登場角色與載具
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
              <div className="p-2.5 bg-slate-800/60 rounded border border-slate-700/60">
                <div className="font-bold text-sky-300">巴魯 (Pazu)</div>
                <div className="text-[11px] text-slate-400 mt-1">熱血礦山小工，擅長攀爬與鼓翼機操控</div>
              </div>
              <div className="p-2.5 bg-slate-800/60 rounded border border-slate-700/60">
                <div className="font-bold text-pink-300">希達 (Sheeta)</div>
                <div className="text-[11px] text-slate-400 mt-1">拉普達王室繼承人，持有啟動懸浮的飛行石</div>
              </div>
              <div className="p-2.5 bg-slate-800/60 rounded border border-slate-700/60">
                <div className="font-bold text-amber-300">朵拉一族 (Dola)</div>
                <div className="text-[11px] text-slate-400 mt-1">強悍的海盜船長，駕駛四翼鼓翼機待命接應</div>
              </div>
              <div className="p-2.5 bg-slate-800/60 rounded border border-slate-700/60">
                <div className="font-bold text-slate-300">鼓翼機 (Flapter)</div>
                <div className="text-[11px] text-slate-400 mt-1">模擬昆蟲翅膀高頻振動的極速小型飛行器</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-slate-700 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded font-pixel text-xs transition-colors"
          >
            UNDERSTOOD (開始脫逃)
          </button>
        </div>
      </div>
    </div>
  );
};
