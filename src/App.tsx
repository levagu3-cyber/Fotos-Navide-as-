/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FolderHeart, Frame, ImagePlus, SlidersHorizontal } from 'lucide-react';
import { EditorControls } from './components/EditorControls';
import { FrameCanvas } from './components/FrameCanvas';
import { FramesBrowser } from './components/FramesBrowser';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SavedGallery } from './components/SavedGallery';
import { BUILT_IN_FRAMES, CARD_BACKGROUNDS } from './data/frames';
import {
  AppView,
  CaptionSettings,
  CardBackgroundId,
  ChristmasFrame,
  ExportFormat,
  PhotoAdjustments,
  PhotoTransform,
  SavedCreation,
  StudioTab,
} from './types';
import { AnalyzedFrame, getAnalyzedFrame, renderComposition } from './utils/frameMask';
import {
  deleteCreation,
  deleteCustomFrame,
  listCustomFrames,
  listSavedCreations,
  saveCreation,
  saveCustomFrame,
} from './utils/storage';

const DEFAULT_TRANSFORM: PhotoTransform = {
  x: 0,
  y: 0,
  scale: 1,
  rotation: 0,
  flipX: false,
};

const DEFAULT_ADJUSTMENTS: PhotoAdjustments = {
  preset: 'original',
  brightness: 100,
  contrast: 100,
  saturation: 100,
};

const DEFAULT_CAPTION: CaptionSettings = {
  enabled: false,
  text: '¡Feliz Navidad!',
  font: 'serif',
  color: '#164234',
  size: 52,
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo cargar la imagen'));
    img.src = src;
  });
}

function dataUrlToFile(dataUrl: string, filename: string): File {
  const [header, base64] = dataUrl.split(',');
  const mime = header.match(/:(.*?);/)?.[1] || 'image/png';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new File([bytes], filename, { type: mime });
}

export default function App() {
  const [view, setView] = useState<AppView>('editor');
  const [activeTab, setActiveTab] = useState<StudioTab>('frames');

  const [customFrames, setCustomFrames] = useState<ChristmasFrame[]>([]);
  const allFrames = useMemo(
    () => [...customFrames, ...BUILT_IN_FRAMES],
    [customFrames]
  );

  const [selectedFrameId, setSelectedFrameId] = useState<string>(BUILT_IN_FRAMES[0].id);
  const selectedFrame = useMemo(
    () => allFrames.find((f) => f.id === selectedFrameId) || BUILT_IN_FRAMES[0],
    [allFrames, selectedFrameId]
  );

  const [analyzedFrame, setAnalyzedFrame] = useState<AnalyzedFrame | null>(null);
  const [frameLoading, setFrameLoading] = useState<boolean>(true);
  const [frameError, setFrameError] = useState<string | null>(null);

  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [transform, setTransform] = useState<PhotoTransform>(DEFAULT_TRANSFORM);
  const [adjustments, setAdjustments] = useState<PhotoAdjustments>(DEFAULT_ADJUSTMENTS);
  const [backgroundId, setBackgroundId] = useState<CardBackgroundId>('white');
  const [caption, setCaption] = useState<CaptionSettings>(DEFAULT_CAPTION);

  const [exportFormat, setExportFormat] = useState<ExportFormat>('png');
  const [exportSize, setExportSize] = useState<number>(2048);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const [savedCreations, setSavedCreations] = useState<SavedCreation[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const customFrameInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  // Load saved creations and custom frames from IndexedDB on mount
  useEffect(() => {
    let mounted = true;
    Promise.all([listSavedCreations(), listCustomFrames()]).then(([creations, custom]) => {
      if (!mounted) return;
      setSavedCreations(creations);
      setCustomFrames(custom);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Load and analyze selected Christmas frame mask
  useEffect(() => {
    let cancelled = false;
    setFrameLoading(true);
    setFrameError(null);

    getAnalyzedFrame(selectedFrame.src)
      .then((result) => {
        if (!cancelled) {
          setAnalyzedFrame(result);
          setFrameLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFrameError('No pudimos cargar este marco. Prueba con otro diseño.');
          setFrameLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedFrame.src]);

  // If transparent background is chosen, force PNG export
  useEffect(() => {
    if (backgroundId === 'transparent' && exportFormat === 'jpeg') {
      setExportFormat('png');
    }
  }, [backgroundId, exportFormat]);

  // Auto-switch caption text color for contrast when dark card background is selected
  const handleBackgroundChange = (id: CardBackgroundId) => {
    setBackgroundId(id);
    const option = CARD_BACKGROUNDS.find((b) => b.id === id);
    if (!option) return;
    if (!option.isLight && (caption.color === '#164234' || caption.color === '#1F2421')) {
      setCaption((prev) => ({ ...prev, color: '#FFFFFF' }));
    } else if (option.isLight && caption.color === '#FFFFFF') {
      setCaption((prev) => ({ ...prev, color: '#164234' }));
    }
  };

  const backgroundColor = useMemo(() => {
    return CARD_BACKGROUNDS.find((b) => b.id === backgroundId)?.color || '#FFFFFF';
  }, [backgroundId]);

  const handlePickPhotoFile = useCallback(
    async (file: File) => {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        const img = await loadImageElement(dataUrl);
        setPhoto(img);
        setTransform(DEFAULT_TRANSFORM);
        setAdjustments(DEFAULT_ADJUSTMENTS);
        setView('editor');
        setActiveTab('photo');
        showToast('Foto cargada. Arrástrala para encuadrarla.');
      } catch {
        showToast('No se pudo abrir esta imagen.');
      }
    },
    [showToast]
  );

  const handleImportCustomFrameFile = useCallback(
    async (file: File) => {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        const frame: ChristmasFrame = {
          id: `custom-${Date.now()}`,
          name: cleanName ? cleanName.slice(0, 26) : 'Marco propio',
          category: 'custom',
          src: dataUrl,
          isCustom: true,
          alt: cleanName || 'Marco navideño personalizado',
        };
        await saveCustomFrame(frame);
        setCustomFrames((prev) => [frame, ...prev]);
        setSelectedFrameId(frame.id);
        setView('editor');
        setActiveTab('frames');
        showToast('Marco añadido a tu colección.');
      } catch {
        showToast('No se pudo añadir el marco.');
      }
    },
    [showToast]
  );

  const handleDeleteCustomFrame = useCallback(
    async (id: string) => {
      await deleteCustomFrame(id);
      setCustomFrames((prev) => prev.filter((f) => f.id !== id));
      if (selectedFrameId === id) {
        setSelectedFrameId(BUILT_IN_FRAMES[0].id);
      }
      showToast('Marco eliminado.');
    },
    [selectedFrameId, showToast]
  );

  const renderExportBlob = useCallback(
    async (size = exportSize, format = exportFormat): Promise<{ dataUrl: string; width: number; height: number; mime: string; ext: string }> => {
      if (!analyzedFrame) throw new Error('Marco no listo');
      const exportCanvas = document.createElement('canvas');
      renderComposition({
        targetCanvas: exportCanvas,
        size,
        frame: analyzedFrame,
        photo,
        transform,
        adjustments,
        backgroundId,
        backgroundColor,
        caption,
        showEmptyPlaceholder: false,
      });

      const effectiveFormat: ExportFormat =
        backgroundId === 'transparent' ? 'png' : format;
      const mime = effectiveFormat === 'jpeg' ? 'image/jpeg' : 'image/png';
      const ext = effectiveFormat === 'jpeg' ? 'jpg' : 'png';
      const dataUrl =
        effectiveFormat === 'jpeg'
          ? exportCanvas.toDataURL('image/jpeg', 0.93)
          : exportCanvas.toDataURL('image/png');

      return {
        dataUrl,
        width: exportCanvas.width,
        height: exportCanvas.height,
        mime,
        ext,
      };
    },
    [analyzedFrame, photo, transform, adjustments, backgroundId, backgroundColor, caption, exportFormat, exportSize]
  );

  const triggerDownload = (dataUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownload = async () => {
    if (!analyzedFrame || !photo) return;
    setIsExporting(true);
    try {
      const { dataUrl, ext } = await renderExportBlob();
      const slug = selectedFrame.id.replace(/[^a-z0-9-]+/gi, '-');
      triggerDownload(dataUrl, `navidad-${slug}-${Date.now()}.${ext}`);
      showToast('Imagen descargada en tu dispositivo.');
    } catch {
      showToast('Hubo un error al generar la imagen.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleSaveToGallery = async () => {
    if (!analyzedFrame || !photo) return;
    setIsExporting(true);
    try {
      // Save crisp 1200px copy in IndexedDB so local storage stays fast
      const { dataUrl, width, height } = await renderExportBlob(1200, 'png');
      const creation: SavedCreation = {
        id: `creation-${Date.now()}`,
        frameId: selectedFrame.id,
        frameName: selectedFrame.name,
        createdAt: Date.now(),
        dataUrl,
        width,
        height,
        caption: caption.enabled ? caption.text.trim() : undefined,
      };
      await saveCreation(creation);
      setSavedCreations((prev) => [creation, ...prev]);
      showToast('Guardada en «Galería».');
    } catch {
      showToast('No se pudo guardar en la galería.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareCurrent = async () => {
    if (!analyzedFrame || !photo) return;
    setIsExporting(true);
    try {
      const { dataUrl, ext } = await renderExportBlob(Math.min(exportSize, 1600), exportFormat);
      const file = dataUrlToFile(dataUrl, `navidad-marco.${ext}`);
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Navidad Marco',
          text: caption.enabled && caption.text.trim() ? caption.text.trim() : '¡Feliz Navidad!',
        });
      } else {
        triggerDownload(dataUrl, `navidad-marco-${Date.now()}.${ext}`);
        showToast('Tu navegador no permite compartir directo; imagen descargada.');
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        showToast('No se pudo compartir la imagen.');
      }
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareSaved = async (creation: SavedCreation) => {
    try {
      const file = dataUrlToFile(creation.dataUrl, `navidad-${creation.frameId}.png`);
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Navidad Marco',
          text: creation.caption || '¡Feliz Navidad!',
        });
      } else {
        triggerDownload(creation.dataUrl, `navidad-${creation.frameId}.png`);
        showToast('Imagen descargada para compartir.');
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        showToast('No se pudo compartir la imagen.');
      }
    }
  };

  const handleDeleteSaved = async (id: string) => {
    await deleteCreation(id);
    setSavedCreations((prev) => prev.filter((item) => item.id !== id));
    showToast('Foto eliminada de la galería.');
  };

  const handleSelectFrameFromBrowser = (frame: ChristmasFrame) => {
    setSelectedFrameId(frame.id);
    setView('editor');
    showToast(`Marco «${frame.name}» seleccionado.`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#18231F]">
      {/* Hidden native file inputs */}
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handlePickPhotoFile(file);
          e.target.value = '';
        }}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handlePickPhotoFile(file);
          e.target.value = '';
        }}
      />
      <input
        ref={customFrameInputRef}
        type="file"
        accept="image/png,image/gif,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleImportCustomFrameFile(file);
          e.target.value = '';
        }}
      />

      {/* Top Navigation Bar (Compact 52px on mobile, 3-zone on desktop) */}
      <header className="sticky top-0 z-30 h-[56px] lg:h-[64px] bg-white/90 backdrop-blur-md border-b border-[#E6E9E5]">
        <div className="max-w-[1360px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setView('editor')}
            className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#164234] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Navidad Marco
          </button>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#56635E]" aria-label="Navegación principal">
            <button
              type="button"
              onClick={() => setView('editor')}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                view === 'editor' ? 'text-[#164234] font-semibold' : 'hover:text-[#18231F]'
              }`}
            >
              Editor
              {view === 'editor' && (
                <span className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[#164234]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setView('frames')}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                view === 'frames' ? 'text-[#164234] font-semibold' : 'hover:text-[#18231F]'
              }`}
            >
              Marcos
              {view === 'frames' && (
                <span className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[#164234]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setView('gallery')}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                view === 'gallery' ? 'text-[#164234] font-semibold' : 'hover:text-[#18231F]'
              }`}
            >
              Galería{savedCreations.length > 0 ? ` (${savedCreations.length})` : ''}
              {view === 'gallery' && (
                <span className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[#164234]" />
              )}
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex lg:hidden">
              <PWAInstallButton />
            </span>
            <span className="inline-flex sm:hidden">
              <PWAInstallButton compact />
            </span>
            <span className="hidden lg:inline-flex">
              <PWAInstallButton />
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {view === 'editor' && (
          <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 lg:pb-10">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_390px] xl:grid-cols-[1fr_410px] gap-6 lg:gap-10 items-start">
              {/* Left / Top: Interactive Canvas Stage */}
              <div className="flex flex-col items-center">
                <div className="w-full max-w-[440px] sm:max-w-[500px] lg:max-w-[560px] mb-3.5 flex items-baseline justify-between gap-3">
                  <div className="min-w-0">
                    <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#18231F] truncate">
                      {selectedFrame.name}
                    </h1>
                    <p className="text-xs text-[#56635E]">
                      {photo
                        ? 'Ajusta el encuadre y guarda tu tarjeta'
                        : 'Elige una foto para colocarla dentro de la corona'}
                    </p>
                  </div>

                  {photo && (
                    <button
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg text-xs font-medium text-[#164234] bg-[#EEF3EE] hover:bg-[#E1EAE1] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>Cambiar</span>
                    </button>
                  )}
                </div>

                <FrameCanvas
                  frame={analyzedFrame}
                  frameLoading={frameLoading}
                  frameError={frameError}
                  photo={photo}
                  transform={transform}
                  onTransformChange={setTransform}
                  onResetTransform={() => setTransform(DEFAULT_TRANSFORM)}
                  adjustments={adjustments}
                  backgroundId={backgroundId}
                  backgroundColor={backgroundColor}
                  caption={caption}
                  onPickFile={handlePickPhotoFile}
                  onOpenGalleryPicker={() => galleryInputRef.current?.click()}
                  onOpenCameraPicker={() => cameraInputRef.current?.click()}
                />
              </div>

              {/* Right / Bottom: Controls Sidebar */}
              <div className="w-full lg:sticky lg:top-[88px]">
                <EditorControls
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
                  frames={allFrames}
                  selectedFrameId={selectedFrame.id}
                  onSelectFrame={(f) => setSelectedFrameId(f.id)}
                  onImportCustomFrame={() => customFrameInputRef.current?.click()}
                  hasPhoto={!!photo}
                  onOpenGalleryPicker={() => galleryInputRef.current?.click()}
                  onOpenCameraPicker={() => cameraInputRef.current?.click()}
                  onRemovePhoto={() => {
                    setPhoto(null);
                    setTransform(DEFAULT_TRANSFORM);
                  }}
                  transform={transform}
                  onTransformChange={setTransform}
                  onResetTransform={() => setTransform(DEFAULT_TRANSFORM)}
                  adjustments={adjustments}
                  onAdjustmentsChange={setAdjustments}
                  backgroundId={backgroundId}
                  onBackgroundChange={handleBackgroundChange}
                  caption={caption}
                  onCaptionChange={setCaption}
                  exportFormat={exportFormat}
                  onExportFormatChange={setExportFormat}
                  exportSize={exportSize}
                  onExportSizeChange={setExportSize}
                  onDownload={handleDownload}
                  onShare={handleShareCurrent}
                  onSaveToGallery={handleSaveToGallery}
                  isExporting={isExporting}
                />
              </div>
            </div>
          </section>
        )}

        {view === 'frames' && (
          <FramesBrowser
            frames={allFrames}
            selectedFrameId={selectedFrame.id}
            onSelectFrame={handleSelectFrameFromBrowser}
            onImportCustomFrame={handleImportCustomFrameFile}
            onDeleteCustomFrame={handleDeleteCustomFrame}
          />
        )}

        {view === 'gallery' && (
          <SavedGallery
            creations={savedCreations}
            onDelete={handleDeleteSaved}
            onDownload={(item) => {
              triggerDownload(item.dataUrl, `navidad-${item.frameId}.png`);
              showToast('Imagen descargada.');
            }}
            onShare={handleShareSaved}
            onGoToEditor={() => setView('editor')}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (58px + safe area) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E6E9E5] pb-safe"
        aria-label="Navegación móvil"
      >
        <div className="grid grid-cols-3 h-[58px]">
          <button
            type="button"
            onClick={() => setView('editor')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
              view === 'editor' ? 'text-[#164234]' : 'text-[#6A7671]'
            }`}
          >
            <SlidersHorizontal className="w-5 h-5" />
            <span>Editor</span>
          </button>
          <button
            type="button"
            onClick={() => setView('frames')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
              view === 'frames' ? 'text-[#164234]' : 'text-[#6A7671]'
            }`}
          >
            <Frame className="w-5 h-5" />
            <span>Marcos</span>
          </button>
          <button
            type="button"
            onClick={() => setView('gallery')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
              view === 'gallery' ? 'text-[#164234]' : 'text-[#6A7671]'
            }`}
          >
            <FolderHeart className="w-5 h-5" />
            <span>
              Galería{savedCreations.length > 0 ? ` (${savedCreations.length})` : ''}
            </span>
          </button>
        </div>
      </nav>

      {/* Offline status indicator */}
      <OfflineIndicator />

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#18231F] text-white text-xs font-medium shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
