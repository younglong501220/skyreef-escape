import React, { useState, useEffect } from 'react';
import { HighScore } from '../types/game';
import { Trophy, RotateCcw, X } from 'lucide-react';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  newScore?: { score: number; stage: number } | null;
  onScoreSubmitted?: () => void;
}

const STORAGE_KEY = 'skyreef_1986_high_scores';
const LEGACY_KEY = 'laputa_1986_high_scores';

const DEFAULT_SCORES: HighScore[] = [
  { name: 'ROK', score: 24500, stage: 3, date: '1986-08-02' },
  { name: 'WRN', score: 19800, stage: 3, date: '1986-08-02' },
  { name: 'MRG', score: 15200, stage: 2, date: '1986-08-02' },
  { name: 'IRN', score: 11400, stage: 2, date: '1986-08-02' },
  { name: 'ROB', score: 8600, stage: 1, date: '1986-08-02' },
  { name: 'OWL', score: 6200, stage: 1, date: '1986-08-02' },
];

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  onClose,
  newScore,
  onScoreSubmitted,
}) => {
  const [scores, setScores] = useState<HighScore[]>([]);
  const [initials, setInitials] = useState('YOU');
  const [hasSubmitted, setHasSubmitted] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_KEY);
      if (stored) {
        setScores(JSON.parse(stored));
      } else {
        setScores(DEFAULT_SCORES);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SCORES));
      }
    } catch {
      setScores(DEFAULT_SCORES);
    }
  }, []);

  const handleSaveScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newScore || hasSubmitted) return;

    const trimmed = initials.trim().toUpperCase().slice(0, 3) || 'AAA';
    const entry: HighScore = {
      name: trimmed,
      score: newScore.score,
      stage: newScore.stage,
      date: new Date().toISOString().split('T')[0],
    };

    const updated = [...scores, entry].sort((a, b) => b.score - a.score).slice(0, 10);
    setScores(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    setHasSubmitted(true);
    if (onScoreSubmitted) onScoreSubmitted();
  };

  const handleResetScores = () => {
    if (window.confirm('確定要重置街機名人堂排行榜紀錄嗎？')) {
      setScores(DEFAULT_SCORES);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SCORES));
      } catch {
        // ignore
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg rounded-xl border-2 border-amber-500/60 bg-slate-900 p-6 shadow-2xl text-slate-100 font-pixel">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-700">
          <div className="flex items-center gap-2 text-amber-400">
            <Trophy className="w-5 h-5" />
            <h2 className="text-sm tracking-wider">HALL OF FAME (名人堂)</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Enter Initials if New Score */}
        {newScore && !hasSubmitted && (
          <form
            onSubmit={handleSaveScore}
            className="my-4 p-3 bg-amber-950/40 border border-amber-500/40 rounded-lg text-center"
          >
            <p className="text-xs text-amber-300 mb-2">NEW RECORD: {newScore.score} PTS!</p>
            <div className="flex items-center justify-center gap-3">
              <span className="text-xs text-slate-300">INITIALS:</span>
              <input
                type="text"
                maxLength={3}
                value={initials}
                onChange={(e) => setInitials(e.target.value.toUpperCase())}
                className="w-20 px-2 py-1 bg-black border-2 border-amber-400 text-center text-sm font-pixel text-amber-300 focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="px-3 py-1 bg-amber-600 hover:bg-amber-500 text-white text-xs font-pixel rounded transition-colors"
              >
                SUBMIT
              </button>
            </div>
          </form>
        )}

        {/* High Scores List */}
        <div className="mt-4 space-y-2 text-xs">
          <div className="grid grid-cols-12 text-slate-400 pb-2 border-b border-slate-800 text-[10px]">
            <span className="col-span-2">RANK</span>
            <span className="col-span-3">NAME</span>
            <span className="col-span-4 text-right">SCORE</span>
            <span className="col-span-3 text-right">STAGE</span>
          </div>

          {scores.map((item, idx) => (
            <div
              key={idx}
              className={`grid grid-cols-12 py-1.5 px-2 rounded items-center ${
                idx === 0
                  ? 'text-amber-300 bg-amber-500/10'
                  : idx === 1
                  ? 'text-cyan-300 bg-cyan-500/10'
                  : idx === 2
                  ? 'text-emerald-300 bg-emerald-500/10'
                  : 'text-slate-300'
              }`}
            >
              <span className="col-span-2 font-mono">{idx + 1}.</span>
              <span className="col-span-3 tracking-widest">{item.name}</span>
              <span className="col-span-4 text-right tabular-nums font-mono">
                {item.score.toLocaleString()}
              </span>
              <span className="col-span-3 text-right text-[10px] text-slate-400">
                ACT {item.stage}
              </span>
            </div>
          ))}
        </div>

        {/* Footer controls */}
        <div className="mt-6 pt-3 border-t border-slate-800 flex items-center justify-between text-[10px]">
          <button
            onClick={handleResetScores}
            className="flex items-center gap-1 text-slate-500 hover:text-red-400 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>RESET HIGH SCORES</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-pixel transition-colors"
          >
            CLOSE [ESC]
          </button>
        </div>
      </div>
    </div>
  );
};
