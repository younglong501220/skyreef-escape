export type GameState = 'START' | 'PLAYING' | 'PAUSED' | 'GAMEOVER' | 'STAGE_CLEAR' | 'VICTORY';

export type PlatformType = 'stone' | 'crumbling' | 'grass' | 'metal';

export interface Platform {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  type?: PlatformType;
  crumbleTimer?: number; // starts counting down when player stands on it
  crumbled?: boolean;
  opacity?: number;
  shake?: number;
}

export type GemType = 'shard' | 'medallion' | 'bomb';

export interface Gem {
  id: string;
  x: number;
  y: number;
  collected: boolean;
  type: GemType;
  pulseOffset: number;
}

export interface Soldier {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  minX: number;
  maxX: number;
  facing: 1 | -1;
  shootCooldown: number;
  state: 'patrol' | 'stunned';
  stunTimer: number;
  walkFrame: number;
}

export interface Bullet {
  x: number;
  y: number;
  vx: number;
  size: number;
}

export interface Hazard {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  type: 'stone' | 'gear' | 'rubble';
}

export interface WindVent {
  x: number;
  y: number;
  w: number;
  h: number;
  force: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

export interface Player {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  speed: number;
  jumpForce: number;
  grounded: boolean;
  hoverEnergy: number;
  maxHover: number;
  facing: 1 | -1;
  isHovering: boolean;
  walkFrame: number;
  smokeBombs: number;
  invulnerableTimer: number;
}

export interface StageData {
  id: number;
  title: string;
  subtitle: string;
  lore: string;
  targetTime: number;
  bgGradient: [string, string];
  platforms: Platform[];
  gems: Gem[];
  soldiers: Soldier[];
  windVents: WindVent[];
  exitX: number;
  exitY: number;
  debrisRate: number;
}

export interface HighScore {
  name: string;
  score: number;
  stage: number;
  date: string;
}

export interface DisplaySettings {
  scanlines: boolean;
  curvature: boolean;
  flicker: boolean;
  colorMode: 'rgb' | 'green' | 'amber';
  soundEnabled: boolean;
  bgmEnabled: boolean;
  volume: number;
}
