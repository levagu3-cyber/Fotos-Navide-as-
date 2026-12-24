import React, { useState } from 'react';
import { Download, Image as ImageIcon, Share2, Trash2, X } from 'lucide-react';
import { SavedCreation } from '../types';

interface SavedGalleryProps {
  creations: SavedCreation[];
  onDelete: (id: string) => void;
  onDownload: (creation: SavedCreation) => void;
  onShare: (creation: SavedCreation) => void;
  onGoToEditor: () => void;
}

function formatDate(ts: number): string {
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(ts);
}

export const SavedGallery: React.FC<SavedGalleryProps> = ({
  creations,
  onDelete,
  onDownload,
  onShare,
  onGoToEditor,
}) => {
  const [preview, setPreview] = useState<SavedCreation | null>(null);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12">
      <div className="pb-5 border-b border-[#E6E9E5]">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#18231F] tracking-tight">
          Mis fotos guardadas
        </h1>
        <p className="mt-1 text-sm text-[#56635E]">
          {creations.length === 0
            ? 'Guardadas localmente en este dispositivo'
            : `${creations.length} ${creations.length === 1 ? 'creación guardada' : 'creaciones guardadas'} · Solo en este dispositivo`}
        </p>
      </div>

      {creations.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center text-center py-14 px-6 rounded-2xl border border-dashed border-[#CBD2CC] bg-white">
          <div className="w-14 h-14 rounded-2xl bg-[#EEF1EC] text-[#164234] flex items-center justify-center">
            <ImageIcon className="w-7 h-7" />
          </div>
          <h2 className="mt-4 font-display text-xl font-semibold text-[#18231F]">
            Aún no tienes fotos guardadas
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-[#56635E]">
            Elige un marco navideño, agrega tu foto y pulsa «Guardar en galería» para tenerla siempre a mano.
          </p>
          <button
            type="button"
            onClick={onGoToEditor}
            className="mt-5 min-h-[44px] px-5 rounded-xl bg-[#164234] text-white text-sm font-medium hover:bg-[#0f3126] transition-colors cursor-pointer"
          >
            Crear primera foto
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {creations.map((item) => (
            <div key={item.id} className="flex flex-col">
              <button
                type="button"
                onClick={() => setPreview(item)}
                className="group relative aspect-square w-full overflow-hidden rounded-2xl bg-white border border-[#E6E9E5] hover:border-[#BFC8C1] transition-all cursor-pointer"
              >
                <img
                  src={item.dataUrl}
                  alt={item.caption || item.frameName}
                  className="w-full h-full object-contain bg-[#FAFAF8] group-hover:scale-[1.02] transition-transform duration-200"
                />
              </button>

              <div className="mt-2.5 flex items-start justify-between gap-2 px-0.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#18231F] truncate">
                    {item.caption?.trim() || item.frameName}
                  </p>
                  <p className="text-xs text-[#56635E] tabular-nums">
                    {formatDate(item.createdAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDownload(item)}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#164234] hover:bg-[#EEF1EC] transition-colors cursor-pointer shrink-0"
                  aria-label="Descargar foto"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreview(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-4 sm:p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="min-w-0">
                <h2 className="font-display text-lg font-semibold text-[#18231F] truncate">
                  {preview.caption?.trim() || preview.frameName}
                </h2>
                <p className="text-xs text-[#56635E] tabular-nums">
                  {preview.frameName} · {preview.width} × {preview.height} px
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#56635E] hover:bg-[#F2F3EF] cursor-pointer"
                aria-label="Cerrar vista previa"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl overflow-hidden bg-[#FAFAF8] border border-[#E6E9E5] aspect-square flex items-center justify-center">
              <img
                src={preview.dataUrl}
                alt={preview.caption || preview.frameName}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onDownload(preview)}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#164234] text-white text-sm font-medium hover:bg-[#0f3126] transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Descargar</span>
              </button>
              <button
                type="button"
                onClick={() => onShare(preview)}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE0DC] text-[#18231F] text-sm font-medium hover:bg-[#F2F3EF] transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Compartir</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(preview.id);
                  setPreview(null);
                }}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#F0CFD2] text-[#9E1F28] hover:bg-[#FCEEEF] transition-colors cursor-pointer"
                aria-label="Eliminar creación"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
