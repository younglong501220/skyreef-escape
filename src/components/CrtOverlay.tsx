import React from 'react';
import { DisplaySettings } from '../types/game';

interface CrtOverlayProps {
  settings: DisplaySettings;
  children: React.ReactNode;
}

export const CrtOverlay: React.FC<CrtOverlayProps> = ({ settings, children }) => {
  // Color filter class
  const colorFilter =
    settings.colorMode === 'amber'
      ? 'sepia(1) hue-rotate(330deg) saturate(3) brightness(0.95)'
      : settings.colorMode === 'green'
      ? 'sepia(1) hue-rotate(85deg) saturate(4) brightness(0.9)'
      : 'none';

  return (
    <div data-lf="frame" className="relative inline-block overflow-hidden rounded-xl bg-black shadow-[0_0_50px_rgba(0,0,0,0.9)] border-4 border-slate-800">
      {/* Game Content Viewport */}
      <div
        className={`relative transition-all duration-300 ${settings.flicker ? 'crt-flicker' : ''}`}
        style={{ filter: colorFilter }}
      >
        {children}
      </div>

      {/* CRT Scanlines Layer */}
      {settings.scanlines && (
        <div
          className="pointer-events-none absolute inset-0 z-30 crt-screen-overlay"
          aria-hidden="true"
        />
      )}

      {/* CRT Bezel Glass Vignette & Curved Reflection */}
      {settings.curvature && (
        <div
          className="pointer-events-none absolute inset-0 z-40 shadow-[inset_0_0_80px_rgba(0,0,0,0.85),inset_0_0_20px_rgba(0,0,0,0.95)]"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0) 65%, rgba(0,0,0,0.5) 100%)',
          }}
          aria-hidden="true"
        />
      )}

      {/* Glass Corner Glare Streak */}
      <div
        className="pointer-events-none absolute -top-12 -left-12 w-48 h-48 rotate-45 bg-gradient-to-b from-white/10 to-transparent blur-sm z-50"
        aria-hidden="true"
      />
    </div>
  );
};
