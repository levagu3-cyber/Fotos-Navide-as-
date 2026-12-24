import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#164234] focus-visible:ring-offset-2 ${
          compact
            ? 'min-h-[40px] px-3 text-xs bg-[#164234] text-white hover:bg-[#0f3126]'
            : 'min-h-[40px] px-4 text-sm bg-[#164234] text-white hover:bg-[#0f3126]'
        }`}
        aria-label="Instalar aplicación en el móvil"
      >
        {isInstallable ? <Download className="w-4 h-4 shrink-0" /> : <Smartphone className="w-4 h-4 shrink-0" />}
        <span>{compact ? 'Instalar' : 'Instalar app'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white p-6 shadow-2xl text-[#18231F]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[#DCE0DC] rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="install-guide-title" className="font-display text-xl font-semibold text-[#18231F]">
                  Instalar en tu teléfono
                </h2>
                <p className="mt-1 text-sm text-[#56635E]">
                  Úsala como una app en pantalla completa y sin conexión.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="min-h-[40px] min-w-[40px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-[#56635E] hover:bg-[#F2F3EF] cursor-pointer"
                aria-label="Cerrar ventana"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#2D3A35]">
              {isIOS ? (
                <div className="space-y-2">
                  <p className="font-semibold text-[#164234]">En iPhone o iPad (Safari)</p>
                  <ol className="list-decimal pl-5 space-y-1.5">
                    <li>Toca el botón <strong>Compartir</strong> en la barra inferior de Safari.</li>
                    <li>Desplázate hacia abajo y selecciona <strong>Añadir a pantalla de inicio</strong>.</li>
                    <li>Confirma tocando <strong>Añadir</strong> en la esquina superior derecha.</li>
                  </ol>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <p className="font-semibold text-[#164234]">En Android (Chrome)</p>
                    <ol className="list-decimal pl-5 space-y-1.5">
                      <li>Abre esta dirección desde <strong>Google Chrome</strong> en tu Android.</li>
                      <li>Toca el menú de tres puntos (⋮) arriba a la derecha.</li>
                      <li>Elige <strong>Instalar aplicación</strong> o <strong>Añadir a pantalla de inicio</strong>.</li>
                    </ol>
                  </div>
                  <div className="pt-3 border-t border-[#E6E9E5] space-y-1.5 text-xs text-[#56635E]">
                    <p className="font-semibold text-[#18231F]">¿Necesitas un archivo .apk instalable?</p>
                    <p>
                      Esta app cumple con el estándar PWA (manifiesto, íconos y modo offline). Puedes
                      generar un paquete APK firmado para Android en pocos minutos subiendo la URL
                      publicada en <strong>PWABuilder</strong> o usando <strong>Bubblewrap</strong>.
                    </p>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[44px] rounded-xl bg-[#164234] text-white text-sm font-medium hover:bg-[#0f3126] transition-colors cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
