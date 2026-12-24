import React from 'react';
import {
  Bookmark,
  Camera,
  Check,
  Download,
  FlipHorizontal2,
  Frame,
  ImagePlus,
  Plus,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  Trash2,
  Type,
} from 'lucide-react';
import {
  CAPTION_COLORS,
  CAPTION_SUGGESTIONS,
  CARD_BACKGROUNDS,
  FILTER_PRESETS,
} from '../data/frames';
import {
  CaptionSettings,
  CardBackgroundId,
  ChristmasFrame,
  ExportFormat,
  PhotoAdjustments,
  PhotoTransform,
  StudioTab,
} from '../types';

interface EditorControlsProps {
  activeTab: StudioTab;
  onTabChange: (tab: StudioTab) => void;
  frames: ChristmasFrame[];
  selectedFrameId: string;
  onSelectFrame: (frame: ChristmasFrame) => void;
  onImportCustomFrame: () => void;
  hasPhoto: boolean;
  onOpenGalleryPicker: () => void;
  onOpenCameraPicker: () => void;
  onRemovePhoto: () => void;
  transform: PhotoTransform;
  onTransformChange: (next: PhotoTransform) => void;
  onResetTransform: () => void;
  adjustments: PhotoAdjustments;
  onAdjustmentsChange: (next: PhotoAdjustments) => void;
  backgroundId: CardBackgroundId;
  onBackgroundChange: (id: CardBackgroundId) => void;
  caption: CaptionSettings;
  onCaptionChange: (next: CaptionSettings) => void;
  exportFormat: ExportFormat;
  onExportFormatChange: (fmt: ExportFormat) => void;
  exportSize: number;
  onExportSizeChange: (size: number) => void;
  onDownload: () => void;
  onShare: () => void;
  onSaveToGallery: () => void;
  isExporting: boolean;
}

const TABS: { id: StudioTab; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'frames', label: 'Marcos', Icon: Frame },
  { id: 'photo', label: 'Foto', Icon: SlidersHorizontal },
  { id: 'text', label: 'Texto', Icon: Type },
  { id: 'save', label: 'Guardar', Icon: Download },
];

export const EditorControls: React.FC<EditorControlsProps> = ({
  activeTab,
  onTabChange,
  frames,
  selectedFrameId,
  onSelectFrame,
  onImportCustomFrame,
  hasPhoto,
  onOpenGalleryPicker,
  onOpenCameraPicker,
  onRemovePhoto,
  transform,
  onTransformChange,
  onResetTransform,
  adjustments,
  onAdjustmentsChange,
  backgroundId,
  onBackgroundChange,
  caption,
  onCaptionChange,
  exportFormat,
  onExportFormatChange,
  exportSize,
  onExportSizeChange,
  onDownload,
  onShare,
  onSaveToGallery,
  isExporting,
}) => {
  return (
    <div className="flex flex-col bg-white rounded-2xl border border-[#E6E9E5] overflow-hidden">
      {/* Segmented tool tabs */}
      <div className="grid grid-cols-4 border-b border-[#E6E9E5] bg-[#FAFAF8] p-1 gap-1">
        {TABS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              className={`min-h-[44px] flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-colors cursor-pointer whitespace-nowrap px-1 ${
                active
                  ? 'bg-white text-[#164234] shadow-xs'
                  : 'text-[#56635E] hover:text-[#18231F]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="p-4 sm:p-5 space-y-5">
        {activeTab === 'frames' && (
          <>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-[#18231F]">Elige un marco</h2>
                <p className="text-xs text-[#56635E]">
                  {frames.length} coronas navideñas disponibles
                </p>
              </div>
              <button
                type="button"
                onClick={onImportCustomFrame}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg border border-[#DCE0DC] text-xs font-medium text-[#164234] hover:bg-[#F2F4F0] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Subir</span>
              </button>
            </div>

            <div className="flex lg:grid lg:grid-cols-2 gap-2.5 overflow-x-auto lg:overflow-x-visible lg:max-h-[420px] lg:overflow-y-auto no-scrollbar pb-1 pr-0 lg:pr-1">
              {frames.map((frame) => {
                const selected = frame.id === selectedFrameId;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => onSelectFrame(frame)}
                    className={`group relative flex flex-col shrink-0 w-24 sm:w-28 lg:w-auto rounded-xl p-1.5 transition-all cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#164234] ${
                      selected
                        ? 'bg-[#EEF3EE] ring-2 ring-[#164234]'
                        : 'bg-[#FAFAF8] border border-[#E6E9E5] hover:border-[#BFC8C1]'
                    }`}
                  >
                    <div className="relative aspect-square w-full rounded-lg bg-white overflow-hidden">
                      <img
                        src={frame.src}
                        alt={frame.alt}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain p-1 group-hover:scale-[1.04] transition-transform"
                      />
                      {selected && (
                        <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#164234] text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <span className="mt-1.5 px-0.5 text-[11px] font-medium text-[#18231F] truncate w-full">
                      {frame.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Background selector */}
            <div className="pt-4 border-t border-[#E6E9E5] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#18231F]">Fondo de tarjeta</span>
                <span className="text-xs text-[#56635E]">
                  {CARD_BACKGROUNDS.find((b) => b.id === backgroundId)?.label}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                {CARD_BACKGROUNDS.map((bg) => {
                  const active = backgroundId === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => onBackgroundChange(bg.id)}
                      title={bg.label}
                      aria-label={`Fondo ${bg.label}`}
                      className={`relative w-10 h-10 rounded-xl transition-all cursor-pointer shrink-0 ${
                        bg.id === 'transparent' ? 'checker-bg' : ''
                      } ${
                        active
                          ? 'ring-2 ring-[#164234] ring-offset-2'
                          : 'border border-[#D5DAD5] hover:scale-105'
                      }`}
                      style={bg.id !== 'transparent' ? { backgroundColor: bg.color } : undefined}
                    >
                      {active && (
                        <Check
                          className={`w-4 h-4 mx-auto ${
                            bg.isLight ? 'text-[#164234]' : 'text-white'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {activeTab === 'photo' && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onOpenGalleryPicker}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#164234] text-white text-sm font-medium hover:bg-[#0f3126] transition-colors cursor-pointer px-3"
              >
                <ImagePlus className="w-4 h-4 shrink-0" />
                <span>{hasPhoto ? 'Cambiar foto' : 'Buscar foto'}</span>
              </button>
              <button
                type="button"
                onClick={onOpenCameraPicker}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE0DC] text-[#18231F] text-sm font-medium hover:bg-[#F2F4F0] transition-colors cursor-pointer px-3"
              >
                <Camera className="w-4 h-4 shrink-0" />
                <span>Cámara</span>
              </button>
            </div>

            {!hasPhoto ? (
              <p className="text-xs text-[#56635E] leading-relaxed bg-[#FAFAF8] border border-[#E6E9E5] rounded-xl p-3.5">
                Selecciona una foto de tu galería o toma una nueva para activar los controles de zoom, rotación y color.
              </p>
            ) : (
              <>
                <div className="space-y-4">
                  {/* Zoom */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="zoom-slider" className="font-medium text-[#18231F]">
                        Zoom
                      </label>
                      <span className="text-[#56635E] tabular-nums">
                        {Math.round(transform.scale * 100)}%
                      </span>
                    </div>
                    <input
                      id="zoom-slider"
                      type="range"
                      min={0.5}
                      max={3.5}
                      step={0.02}
                      value={transform.scale}
                      onChange={(e) =>
                        onTransformChange({ ...transform, scale: parseFloat(e.target.value) })
                      }
                      className="studio-slider"
                    />
                  </div>

                  {/* Rotation */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="rotation-slider" className="font-medium text-[#18231F]">
                        Rotación
                      </label>
                      <span className="text-[#56635E] tabular-nums">{transform.rotation}°</span>
                    </div>
                    <input
                      id="rotation-slider"
                      type="range"
                      min={-180}
                      max={180}
                      step={1}
                      value={transform.rotation}
                      onChange={(e) =>
                        onTransformChange({ ...transform, rotation: parseInt(e.target.value, 10) })
                      }
                      className="studio-slider"
                    />
                  </div>

                  {/* Quick transform buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onTransformChange({ ...transform, flipX: !transform.flipX })
                      }
                      className={`flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                        transform.flipX
                          ? 'bg-[#EEF3EE] border-[#164234] text-[#164234]'
                          : 'border-[#DCE0DC] text-[#18231F] hover:bg-[#F2F4F0]'
                      }`}
                    >
                      <FlipHorizontal2 className="w-4 h-4" />
                      <span>Voltear</span>
                    </button>
                    <button
                      type="button"
                      onClick={onResetTransform}
                      className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl text-xs font-medium border border-[#DCE0DC] text-[#18231F] hover:bg-[#F2F4F0] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Centrar</span>
                    </button>
                    <button
                      type="button"
                      onClick={onRemovePhoto}
                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[#F0CFD2] text-[#9E1F28] hover:bg-[#FCEEEF] transition-colors cursor-pointer"
                      aria-label="Quitar foto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Color Presets */}
                <div className="pt-4 border-t border-[#E6E9E5] space-y-2.5">
                  <span className="text-xs font-semibold text-[#18231F] block">Tono de foto</span>
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    {FILTER_PRESETS.map((preset) => {
                      const active = adjustments.preset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            onAdjustmentsChange({ ...adjustments, preset: preset.id })
                          }
                          className={`min-h-[36px] px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#164234] text-white'
                              : 'bg-[#F2F4F0] text-[#3B4A44] hover:bg-[#E5E9E2]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Brightness & Contrast */}
                  <div className="pt-2 space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <label htmlFor="brightness-slider" className="font-medium text-[#18231F]">
                          Brillo
                        </label>
                        <span className="text-[#56635E] tabular-nums">{adjustments.brightness}%</span>
                      </div>
                      <input
                        id="brightness-slider"
                        type="range"
                        min={65}
                        max={135}
                        step={1}
                        value={adjustments.brightness}
                        onChange={(e) =>
                          onAdjustmentsChange({
                            ...adjustments,
                            brightness: parseInt(e.target.value, 10),
                          })
                        }
                        className="studio-slider"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <label htmlFor="contrast-slider" className="font-medium text-[#18231F]">
                          Contraste
                        </label>
                        <span className="text-[#56635E] tabular-nums">{adjustments.contrast}%</span>
                      </div>
                      <input
                        id="contrast-slider"
                        type="range"
                        min={65}
                        max={135}
                        step={1}
                        value={adjustments.contrast}
                        onChange={(e) =>
                          onAdjustmentsChange({
                            ...adjustments,
                            contrast: parseInt(e.target.value, 10),
                          })
                        }
                        className="studio-slider"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {activeTab === 'text' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#18231F]">Dedicatoria inferior</h2>
                <p className="text-xs text-[#56635E]">Añade un mensaje debajo de la corona</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={caption.enabled}
                onClick={() => onCaptionChange({ ...caption, enabled: !caption.enabled })}
                className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                  caption.enabled ? 'bg-[#164234]' : 'bg-[#CFD5CF]'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    caption.enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="space-y-2">
              <label htmlFor="caption-input" className="text-xs font-medium text-[#18231F] block">
                Mensaje
              </label>
              <input
                id="caption-input"
                type="text"
                maxLength={48}
                value={caption.text}
                placeholder="Ej. ¡Feliz Navidad!"
                onChange={(e) =>
                  onCaptionChange({
                    ...caption,
                    enabled: e.target.value.length > 0 ? true : caption.enabled,
                    text: e.target.value,
                  })
                }
                className="w-full min-h-[44px] rounded-xl border border-[#DCE0DC] px-3.5 text-sm text-[#18231F] placeholder:text-[#88948E] focus:outline-none focus:border-[#164234] focus:ring-1 focus:ring-[#164234]"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {CAPTION_SUGGESTIONS.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => onCaptionChange({ ...caption, enabled: true, text: phrase })}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F2F4F0] text-[11px] font-medium text-[#3B4A44] hover:bg-[#E4E9E1] transition-colors cursor-pointer"
                  >
                    {phrase}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-medium text-[#18231F] block">Tipografía</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onCaptionChange({ ...caption, font: 'serif' })}
                  className={`min-h-[42px] rounded-xl border text-sm font-display font-semibold transition-colors cursor-pointer ${
                    caption.font === 'serif'
                      ? 'bg-[#EEF3EE] border-[#164234] text-[#164234]'
                      : 'border-[#DCE0DC] text-[#3B4A44] hover:bg-[#F5F7F4]'
                  }`}
                >
                  Elegante
                </button>
                <button
                  type="button"
                  onClick={() => onCaptionChange({ ...caption, font: 'sans' })}
                  className={`min-h-[42px] rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                    caption.font === 'sans'
                      ? 'bg-[#EEF3EE] border-[#164234] text-[#164234]'
                      : 'border-[#DCE0DC] text-[#3B4A44] hover:bg-[#F5F7F4]'
                  }`}
                >
                  Moderna
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="caption-size" className="font-medium text-[#18231F]">
                  Tamaño
                </label>
                <span className="text-[#56635E] tabular-nums">{caption.size} px</span>
              </div>
              <input
                id="caption-size"
                type="range"
                min={32}
                max={74}
                step={2}
                value={caption.size}
                onChange={(e) =>
                  onCaptionChange({ ...caption, size: parseInt(e.target.value, 10) })
                }
                className="studio-slider"
              />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-medium text-[#18231F] block">Color del texto</span>
              <div className="flex items-center gap-2.5">
                {CAPTION_COLORS.map((c) => {
                  const active = caption.color.toLowerCase() === c.color.toLowerCase();
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onCaptionChange({ ...caption, color: c.color })}
                      aria-label={c.label}
                      title={c.label}
                      className={`w-9 h-9 rounded-full border border-[#D5DAD5] transition-transform cursor-pointer flex items-center justify-center ${
                        active ? 'ring-2 ring-[#164234] ring-offset-2 scale-105' : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.color }}
                    >
                      {active && (
                        <Check
                          className={`w-4 h-4 ${
                            c.color === '#FFFFFF' ? 'text-[#164234]' : 'text-white'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'save' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#18231F] block">Formato de imagen</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onExportFormatChange('png')}
                  className={`min-h-[42px] rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    exportFormat === 'png'
                      ? 'bg-[#EEF3EE] border-[#164234] text-[#164234]'
                      : 'border-[#DCE0DC] text-[#3B4A44] hover:bg-[#F5F7F4]'
                  }`}
                >
                  PNG · Máxima nitidez
                </button>
                <button
                  type="button"
                  onClick={() => onExportFormatChange('jpeg')}
                  disabled={backgroundId === 'transparent'}
                  className={`min-h-[42px] rounded-xl border text-xs font-medium transition-colors ${
                    backgroundId === 'transparent'
                      ? 'opacity-45 cursor-not-allowed border-[#E6E9E5] text-[#88948E]'
                      : exportFormat === 'jpeg'
                      ? 'bg-[#EEF3EE] border-[#164234] text-[#164234] cursor-pointer'
                      : 'border-[#DCE0DC] text-[#3B4A44] hover:bg-[#F5F7F4] cursor-pointer'
                  }`}
                >
                  JPG · Archivo ligero
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#18231F] block">Resolución</span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { size: 1200, label: '1200 px · Redes' },
                  { size: 2048, label: '2048 px · Impresión' },
                ].map((opt) => (
                  <button
                    key={opt.size}
                    type="button"
                    onClick={() => onExportSizeChange(opt.size)}
                    className={`min-h-[42px] rounded-xl border text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                      exportSize === opt.size
                        ? 'bg-[#EEF3EE] border-[#164234] text-[#164234]'
                        : 'border-[#DCE0DC] text-[#3B4A44] hover:bg-[#F5F7F4]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 space-y-2.5">
              <button
                type="button"
                onClick={onDownload}
                disabled={isExporting || !hasPhoto}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#9E1F28] text-white text-sm font-semibold hover:bg-[#821820] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>{isExporting ? 'Generando imagen…' : 'Descargar en el dispositivo'}</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onShare}
                  disabled={isExporting || !hasPhoto}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#164234] text-white text-sm font-medium hover:bg-[#0f3126] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Share2 className="w-4 h-4 shrink-0" />
                  <span>Compartir</span>
                </button>
                <button
                  type="button"
                  onClick={onSaveToGallery}
                  disabled={isExporting || !hasPhoto}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#164234] text-[#164234] text-sm font-medium hover:bg-[#EEF3EE] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Bookmark className="w-4 h-4 shrink-0" />
                  <span>Guardar aquí</span>
                </button>
              </div>

              {!hasPhoto && (
                <p className="text-xs text-center text-[#56635E] pt-1">
                  Agrega primero una foto para descargarla o compartirla.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
