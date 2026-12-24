import {Download, Share, Smartphone, X} from 'lucide-react';
import React, {useState} from 'react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'inline' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({variant = 'inline'}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <p className="text-sm font-medium text-[#24573E]">
          Додаток уже встановлено на цьому пристрої та працює в автономному режимі.
        </p>
      );
    }
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#24573E] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1C4430] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24573E] whitespace-nowrap shrink-0"
      >
        <Download className="h-4 w-4" strokeWidth={2} />
        <span>Встановити додаток</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D4DBD0] bg-white px-4 py-2 text-sm font-medium text-[#18251E] transition-colors hover:bg-[#EEF1EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24573E] whitespace-nowrap shrink-0"
        >
          <Smartphone className="h-4 w-4 text-[#24573E]" strokeWidth={1.9} />
          <span>Встановити на iPhone</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#18251E]/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ios-install-title"
              className="w-full max-w-md rounded-t-3xl bg-white p-6 pb-8 shadow-xl sm:rounded-2xl sm:pb-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#D4DBD0] sm:hidden" />
              <div className="flex items-start justify-between gap-4">
                <h3 id="ios-install-title" className="font-display text-xl font-semibold text-[#18251E]">
                  Встановлення на iPhone та iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Закрити інструкцію"
                  className="flex min-h-[44px] min-w-[44px] -mt-2 -mr-2 items-center justify-center rounded-xl text-[#5B6B61] hover:bg-[#EEF1EB] hover:text-[#18251E]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#3E4E45]">
                <li className="flex items-start gap-3">
                  <span className="font-mono text-xs font-medium text-[#24573E] pt-0.5">01.</span>
                  <span>
                    Натисни кнопку <strong className="font-semibold text-[#18251E]">Поділитися</strong>{' '}
                    <Share className="inline h-3.5 w-3.5 align-text-bottom text-[#24573E]" /> на нижній панелі Safari.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono text-xs font-medium text-[#24573E] pt-0.5">02.</span>
                  <span>
                    Прогорни меню вниз і обери{' '}
                    <strong className="font-semibold text-[#18251E]">На екран «Домой»</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono text-xs font-medium text-[#24573E] pt-0.5">03.</span>
                  <span>
                    Підтвердь назву <strong className="font-semibold text-[#18251E]">Квітник</strong> і натисни{' '}
                    <strong className="font-semibold text-[#18251E]">Додати</strong>.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#24573E] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1C4430]"
              >
                Зрозуміло
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (variant === 'card') {
    return (
      <p className="text-sm leading-relaxed text-[#5B6B61]">
        Відкрий сайт у Chrome, Edge або Safari на смартфоні — у меню браузера з’явиться пункт{' '}
        <strong className="font-medium text-[#18251E]">«Встановити додаток»</strong> або{' '}
        <strong className="font-medium text-[#18251E]">«На екран «Домой»»</strong>.
      </p>
    );
  }

  return null;
};
