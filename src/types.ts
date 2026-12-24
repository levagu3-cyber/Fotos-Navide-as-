export type FrameCategory = 'all' | 'watercolor' | 'classic' | 'golden' | 'playful' | 'custom';

export interface ChristmasFrame {
  id: string;
  name: string;
  category: Exclude<FrameCategory, 'all'>;
  src: string;
  isCustom?: boolean;
  /** Optional description for accessibility */
  alt: string;
}

export interface PhotoTransform {
  /** Normalized offset relative to canvas width/height (-1 to 1 typically) */
  x: number;
  y: number;
  /** Scale multiplier relative to auto-cover fit (0.4 to 4.0) */
  scale: number;
  /** Rotation in degrees (-180 to 180) */
  rotation: number;
  flipX: boolean;
}

export type FilterPresetId = 'original' | 'warm' | 'winter' | 'bw' | 'soft';

export interface PhotoAdjustments {
  preset: FilterPresetId;
  /** 50 to 150, 100 default */
  brightness: number;
  /** 50 to 150, 100 default */
  contrast: number;
  /** 0 to 160, 100 default */
  saturation: number;
}

export type CardBackgroundId = 'white' | 'ivory' | 'pine' | 'crimson' | 'transparent';

export interface CardBackgroundOption {
  id: CardBackgroundId;
  label: string;
  color: string;
  isLight: boolean;
}

export type CaptionFontId = 'serif' | 'sans';

export interface CaptionSettings {
  enabled: boolean;
  text: string;
  font: CaptionFontId;
  color: string;
  size: number; // 28 to 64 px at 1080 base
}

export type ExportFormat = 'png' | 'jpeg';

export interface SavedCreation {
  id: string;
  frameId: string;
  frameName: string;
  createdAt: number;
  dataUrl: string;
  width: number;
  height: number;
  caption?: string;
}

export type StudioTab = 'frames' | 'photo' | 'text' | 'save';
export type AppView = 'editor' | 'frames' | 'gallery';
