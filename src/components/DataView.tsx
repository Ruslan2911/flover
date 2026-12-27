import {Download, Lock, RotateCcw, Trash2, Upload} from 'lucide-react';
import React, {useRef, useState} from 'react';
import {parseAndValidateBackup} from '../hooks/usePlantStore';
import type {BackupPayload, CareLogEntry, Plant} from '../types/plant';
import {pluralizePlants} from '../utils/dates';
import {PWAInstallButton} from './PWAInstallButton';

interface DataViewProps {
  plants: Plant[];
  logs: CareLogEntry[];
  storageWarning: string | null;
  isAccessLockEnabled: boolean;
  onLockApp: () => void;
  onExportBackup: () => void;
  onApplyBackup: (payload: BackupPayload, mode: 'replace' | 'merge') => void;
  onResetStarter: () => void;
  onClearAll: () => void;
}

export const DataView: React.FC<DataViewProps> = ({
  plants,
  logs,
  storageWarning,
  isAccessLockEnabled,
  onLockApp,
  onExportBackup,
  onApplyBackup,
  onResetStarter,
  onClearAll,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingBackup, setPendingBackup] = useState<BackupPayload | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear' | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setStatusMessage(null);
    setPendingBackup(null);

    try {
      const text = await file.text();
      const result = parseAndValidateBackup(text);
      if (!result.ok) {
        setImportError(result.error);
      } else {
        setPendingBackup(result.payload);
      }
    } catch {
      setImportError('Не вдалося прочитати вибраний файл.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmImport = (mode: 'replace' | 'merge') => {
    if (!pendingBackup) return;
    onApplyBackup(pendingBackup, mode);
    setStatusMessage(
      mode === 'replace'
        ? `Дані успішно відновлено (${pluralizePlants(pendingBackup.plants.length)}).`
        : `До колекції об’єднано резервну копію (${pluralizePlants(pendingBackup.plants.length)}).`,
    );
    setPendingBackup(null);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#18251E] sm:text-4xl">
          Дані та PWA
        </h1>
        <p className="mt-1.5 text-sm text-[#5B6B61]">
          Локальне сховище браузера ·{' '}
          <span className="font-mono tabular-nums">{pluralizePlants(plants.length)}</span> ·{' '}
          <span className="font-mono tabular-nums">{logs.length}</span> записів у журналі
        </p>
      </div>

      {storageWarning && (
        <div
          role="alert"
          className="rounded-2xl border border-[#E6D6B3] bg-[#FBF6EB] px-5 py-4 text-sm text-[#6B4E12]"
        >
          {storageWarning}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* JSON Backup & Restore */}
        <section className="rounded-2xl border border-[#E1E6DC] bg-white p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18251E]">
              Резервна копія JSON
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5B6B61]">
              Усі рослини, фотографії та історія догляду зберігаються на цьому пристрої. Завантаж резервну копію, щоб перенести колекцію на інший телефон або зберегти в архів.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                onExportBackup();
                setStatusMessage('Файл резервної копії JSON завантажено.');
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#24573E] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1C4430] whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              <span>Експортувати JSON</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D4DBD0] bg-white px-4 py-2 text-sm font-medium text-[#18251E] transition-colors hover:bg-[#EEF1EB] whitespace-nowrap"
            >
              <Upload className="h-4 w-4" />
              <span>Імпортувати JSON</span>
            </button>
          </div>

          {importError && (
            <div
              role="alert"
              className="rounded-xl border border-[#ECCAC6] bg-[#FDF5F4] px-4 py-3 text-sm text-[#8F291E]"
            >
              {importError}
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className="rounded-xl border border-[#C6DBC9] bg-[#EFF6F1] px-4 py-3 text-sm text-[#1F4B35]"
            >
              {statusMessage}
            </div>
          )}

          {pendingBackup && (
            <div className="rounded-xl border border-[#D4DBD0] bg-[#F7F8F5] p-4 space-y-3">
              <p className="text-sm font-medium text-[#18251E]">
                Файл перевірено:{' '}
                <span className="font-mono tabular-nums">
                  {pluralizePlants(pendingBackup.plants.length)}
                </span>{' '}
                та{' '}
                <span className="font-mono tabular-nums">{pendingBackup.logs.length}</span> записів.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleConfirmImport('replace')}
                  className="min-h-[40px] rounded-lg bg-[#24573E] px-3.5 text-xs font-medium text-white hover:bg-[#1C4430]"
                >
                  Замінити поточні дані
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmImport('merge')}
                  className="min-h-[40px] rounded-lg border border-[#D4DBD0] bg-white px-3.5 text-xs font-medium text-[#18251E] hover:bg-[#EEF1EB]"
                >
                  Додати до поточних
                </button>
                <button
                  type="button"
                  onClick={() => setPendingBackup(null)}
                  className="min-h-[40px] rounded-lg px-3 text-xs font-medium text-[#5B6B61] hover:text-[#18251E]"
                >
                  Скасувати
                </button>
              </div>
            </div>
          )}
        </section>

        {/* PWA Installation */}
        <section className="rounded-2xl border border-[#E1E6DC] bg-white p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18251E]">
              Встановлення на смартфон
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5B6B61]">
              «Квітник» працює як автономний PWA-додаток із сервіс-воркером: після першого відкриття інтерфейс і фото кешуються та відкриваються навіть без інтернету.
            </p>
          </div>
          <div>
            <PWAInstallButton variant="card" />
          </div>
        </section>

        {/* GitHub Pages Deployment Guide */}
        <section className="rounded-2xl border border-[#E1E6DC] bg-white p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#18251E]">
            Публікація через GitHub Pages
          </h2>
          <p className="text-sm leading-relaxed text-[#5B6B61]">
            Проєкт уже містить готовий сценарій GitHub Actions для автоматичної збірки PWA із правильними шляхами репозиторію.
          </p>
          <ol className="space-y-2.5 text-sm text-[#2C3B33]">
            <li className="flex items-start gap-2.5">
              <span className="font-mono text-xs font-medium text-[#24573E] pt-0.5">01.</span>
              <span>Синхронізуй проєкт у свій репозиторій GitHub.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-mono text-xs font-medium text-[#24573E] pt-0.5">02.</span>
              <span>
                У репозиторії відкрий <strong className="font-medium">Settings → Pages</strong> та обери джерело{' '}
                <strong className="font-medium">GitHub Actions</strong>.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-mono text-xs font-medium text-[#24573E] pt-0.5">03.</span>
              <span>
                Після запуску workflow додаток стане доступний за HTTPS-адресою GitHub Pages і готовий до встановлення на телефон.
              </span>
            </li>
          </ol>
        </section>

        {/* Password Access Lock */}
        <section className="rounded-2xl border border-[#E1E6DC] bg-white p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#18251E]">
            Доступ за паролем
          </h2>
          {isAccessLockEnabled ? (
            <>
              <p className="text-sm leading-relaxed text-[#5B6B61]">
                Перевірка коду при вході активна. На цьому пристрої вхід збережено — можеш заблокувати додаток вручну в будь-який момент.
              </p>
              <button
                type="button"
                onClick={onLockApp}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D4DBD0] bg-white px-4 py-2 text-sm font-medium text-[#18251E] transition-colors hover:bg-[#EEF1EB] whitespace-nowrap"
              >
                <Lock className="h-4 w-4 text-[#24573E]" />
                <span>Заблокувати додаток</span>
              </button>
            </>
          ) : (
            <p className="text-sm leading-relaxed text-[#5B6B61]">
              Зараз доступ відкритий. Щоб увімкнути екран входу, додай у репозиторії GitHub секрет{' '}
              <span className="font-mono text-xs font-medium text-[#18251E]">APP_ACCESS_CODE</span>{' '}
              (Settings → Secrets and variables → Actions) і перезапусти публікацію.
            </p>
          )}
        </section>

        {/* Collection Management */}
        <section className="rounded-2xl border border-[#E1E6DC] bg-white p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18251E]">
              Керування колекцією
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5B6B61]">
              Можеш повернути стартовий набір демонстраційних рослин або повністю очистити список, щоб почати з нуля.
            </p>
          </div>

          {!confirmAction ? (
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setConfirmAction('reset')}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D4DBD0] bg-white px-4 py-2 text-sm font-medium text-[#18251E] hover:bg-[#EEF1EB] whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Відновити приклад колекції</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction('clear')}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#ECCAC6] bg-white px-4 py-2 text-sm font-medium text-[#B03A2E] hover:bg-[#FDF2F1] whitespace-nowrap"
              >
                <Trash2 className="h-4 w-4" />
                <span>Очистити всі дані</span>
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-[#ECCAC6] bg-[#FDF5F4] p-4 space-y-3">
              <p className="text-sm text-[#7D261D]">
                {confirmAction === 'reset'
                  ? 'Замінити поточні рослини та журнал стартовим набором з 4 рослин?'
                  : 'Видалити всі рослини та всю історію догляду з цього пристрою?'}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmAction(null)}
                  className="min-h-[40px] rounded-lg border border-[#D4DBD0] bg-white px-3.5 text-xs font-medium text-[#18251E] hover:bg-[#EEF1EB]"
                >
                  Скасувати
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirmAction === 'reset') {
                      onResetStarter();
                      setStatusMessage('Стартову колекцію відновлено.');
                    } else {
                      onClearAll();
                      setStatusMessage('Усі локальні дані очищено.');
                    }
                    setConfirmAction(null);
                  }}
                  className="min-h-[40px] rounded-lg bg-[#B03A2E] px-3.5 text-xs font-medium text-white hover:bg-[#922F25]"
                >
                  Підтвердити
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
