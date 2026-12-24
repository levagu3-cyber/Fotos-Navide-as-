import React, { useRef, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { FRAME_CATEGORIES } from '../data/frames';
import { ChristmasFrame, FrameCategory } from '../types';

interface FramesBrowserProps {
  frames: ChristmasFrame[];
  selectedFrameId: string;
  onSelectFrame: (frame: ChristmasFrame) => void;
  onImportCustomFrame: (file: File) => void;
  onDeleteCustomFrame: (id: string) => void;
}

export const FramesBrowser: React.FC<FramesBrowserProps> = ({
  frames,
  selectedFrameId,
  onSelectFrame,
  onImportCustomFrame,
  onDeleteCustomFrame,
}) => {
  const [category, setCategory] = useState<FrameCategory>('all');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const hasCustom = frames.some((f) => f.isCustom);
  const categories = hasCustom
    ? [...FRAME_CATEGORIES, { id: 'custom' as FrameCategory, label: 'Propios' }]
    : FRAME_CATEGORIES;

  const filtered =
    category === 'all' ? frames : frames.filter((f) => f.category === category);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportCustomFrame(file);
    }
    e.target.value = '';
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6E9E5]">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#18231F] tracking-tight">
            Colección de marcos
          </h1>
          <p className="mt-1 text-sm text-[#56635E]">
            {frames.length} diseños disponibles · Selecciona uno para abrirlo en el editor
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/gif,image/webp"
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-[#164234] text-[#164234] text-sm font-medium hover:bg-[#164234] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>Añadir marco PNG/GIF</span>
        </button>
      </div>

      <div className="mt-5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {categories.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`min-h-[40px] px-4 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#164234] text-white'
                  : 'bg-[#EEF1EC] text-[#3B4A44] hover:bg-[#E2E7E0]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
        {filtered.map((frame) => {
          const selected = frame.id === selectedFrameId;
          return (
            <div key={frame.id} className="group relative flex flex-col">
              <button
                type="button"
                onClick={() => onSelectFrame(frame)}
                className={`relative aspect-square w-full overflow-hidden rounded-2xl bg-white p-3 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#164234] ${
                  selected
                    ? 'ring-2 ring-[#164234] shadow-md'
                    : 'border border-[#E6E9E5] hover:border-[#BFC8C1] hover:shadow-sm'
                }`}
              >
                <div className="w-full h-full flex items-center justify-center rounded-xl bg-[#FAFAF8]">
                  <img
                    src={frame.src}
                    alt={frame.alt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-200"
                  />
                </div>
                {selected && (
                  <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-[#164234] text-white flex items-center justify-center shadow-sm">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </button>

              <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
                <span className="text-sm font-medium text-[#18231F] truncate">
                  {frame.name}
                </span>
                {frame.isCustom && (
                  <button
                    type="button"
                    onClick={() => onDeleteCustomFrame(frame.id)}
                    className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-[#56635E] hover:text-[#9E1F28] hover:bg-[#FCEEEF] transition-colors cursor-pointer"
                    aria-label={`Eliminar ${frame.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
