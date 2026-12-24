import {Check, Pencil, Trash2, X} from 'lucide-react';
import React, {useMemo, useState} from 'react';
import {CARE_META, CARE_TYPES} from '../data/presets';
import type {CareLogEntry, CareType, Plant} from '../types/plant';
import {
  addDays,
  diffDays,
  formatDueLabel,
  formatTimeFromIso,
  formatUkrainianFullDate,
  pluralizeShortDays,
  toLocalDateKey,
} from '../utils/dates';
import {CareIcon} from './CareIcon';
import {PlantImage} from './PlantImage';

interface PlantDetailSheetProps {
  plant: Plant;
  logs: CareLogEntry[];
  onClose: () => void;
  onEdit: (plant: Plant) => void;
  onDelete: (plantId: string) => void;
  onCompleteCare: (plantId: string, careType: CareType) => void;
}

export const PlantDetailSheet: React.FC<PlantDetailSheetProps> = ({
  plant,
  logs,
  onClose,
  onEdit,
  onDelete,
  onCompleteCare,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const todayKey = toLocalDateKey();

  const plantLogs = useMemo(
    () => logs.filter((l) => l.plantId === plant.id).slice(0, 8),
    [logs, plant.id],
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#18251E]/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="plant-detail-title"
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle on mobile */}
        <div className="pt-3 pb-1 sm:hidden">
          <div className="mx-auto h-1.5 w-10 rounded-full bg-[#D4DBD0]" />
        </div>

        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 border-b border-[#EEF1EB] px-5 py-3.5 sm:px-6">
          <div className="min-w-0">
            <h2
              id="plant-detail-title"
              className="truncate font-display text-xl font-semibold text-[#18251E]"
            >
              {plant.name}
            </h2>
            <p className="truncate text-xs text-[#5B6B61]">
              <span>{plant.room}</span>
              {plant.species && (
                <>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span className="italic">{plant.species}</span>
                </>
              )}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onEdit(plant)}
              aria-label="Редагувати рослину"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#5B6B61] transition-colors hover:bg-[#EEF1EB] hover:text-[#18251E]"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрити"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#5B6B61] transition-colors hover:bg-[#EEF1EB] hover:text-[#18251E]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6 sm:px-6">
          <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#E1E6DC] bg-[#EEF1EB]">
            <PlantImage src={plant.imageUrl} alt={plant.name} className="h-full w-full" />
          </div>

          {plant.notes && (
            <div>
              <h3 className="text-xs font-semibold text-[#5B6B61]">Нотатки догляду</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#2C3B33]">{plant.notes}</p>
            </div>
          )}

          {/* Care Schedules */}
          <div>
            <h3 className="text-xs font-semibold text-[#5B6B61]">Графік процедур</h3>
            <div className="mt-2 divide-y divide-[#EEF1EB] rounded-2xl border border-[#E1E6DC]">
              {CARE_TYPES.map((type) => {
                const meta = CARE_META[type];
                const schedule = plant.schedules[type];

                if (!schedule.enabled) {
                  return (
                    <div
                      key={type}
                      className="flex items-center justify-between gap-4 px-4 py-3.5 text-sm text-[#8C9991]"
                    >
                      <div className="flex items-center gap-2.5">
                        <CareIcon type={type} className="h-4 w-4 opacity-60" />
                        <span>{meta.label}</span>
                      </div>
                      <span className="text-xs">Не заплановано</span>
                    </div>
                  );
                }

                const dueDate = addDays(schedule.lastDoneAt, Math.max(1, schedule.intervalDays));
                const delta = diffDays(todayKey, dueDate);
                const isDueNow = delta <= 0;

                return (
                  <div
                    key={type}
                    className="flex items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div className="min-w-0">
                      <div className={`flex items-center gap-2 text-sm font-semibold ${meta.colorText}`}>
                        <CareIcon type={type} className="h-4 w-4" />
                        <span>{meta.label}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#5B6B61]">
                        <span className="font-mono tabular-nums">
                          Кожні {pluralizeShortDays(schedule.intervalDays)}
                        </span>{' '}
                        <span aria-hidden="true">·</span>{' '}
                        <span
                          className={
                            delta < 0
                              ? 'font-medium text-[#B03A2E]'
                              : delta === 0
                                ? 'font-medium text-[#24573E]'
                                : ''
                          }
                        >
                          {formatDueLabel(dueDate, todayKey)}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#7E8C83]">
                        Востаннє: {formatUkrainianFullDate(schedule.lastDoneAt)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onCompleteCare(plant.id, type)}
                      className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                        isDueNow
                          ? 'bg-[#24573E] text-white hover:bg-[#1C4430]'
                          : 'border border-[#D4DBD0] bg-[#F7F8F5] text-[#18251E] hover:bg-[#EEF1EB]'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                      <span>{meta.actionLabel}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Plant Care History */}
          <div>
            <h3 className="text-xs font-semibold text-[#5B6B61]">Останні дії</h3>
            {plantLogs.length === 0 ? (
              <p className="mt-2 text-sm text-[#7E8C83]">
                Для цієї рослини ще немає записів у журналі.
              </p>
            ) : (
              <div className="mt-2 divide-y divide-[#EEF1EB] border-t border-[#EEF1EB]">
                {plantLogs.map((entry) => {
                  const meta = CARE_META[entry.careType];
                  return (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between py-2.5 text-xs"
                    >
                      <span className={`inline-flex items-center gap-1.5 font-medium ${meta.colorText}`}>
                        <CareIcon type={entry.careType} className="h-3.5 w-3.5" />
                        {meta.label}
                      </span>
                      <span className="font-mono tabular-nums text-[#5B6B61]">
                        {formatUkrainianFullDate(entry.completedDate)} ·{' '}
                        {formatTimeFromIso(entry.completedAt)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Delete Section (2-step inline confirmation) */}
          <div className="border-t border-[#EEF1EB] pt-4">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#B03A2E] transition-colors hover:bg-[#FDF2F1]"
              >
                <Trash2 className="h-4 w-4" />
                <span>Видалити рослину</span>
              </button>
            ) : (
              <div className="flex flex-col gap-3 rounded-xl border border-[#ECCAC6] bg-[#FDF5F4] p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-[#7D261D]">
                  Видалити «{plant.name}» із колекції?
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[40px] rounded-lg border border-[#D4DBD0] bg-white px-3.5 text-xs font-medium text-[#18251E] hover:bg-[#EEF1EB]"
                  >
                    Скасувати
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(plant.id)}
                    className="min-h-[40px] rounded-lg bg-[#B03A2E] px-3.5 text-xs font-medium text-white hover:bg-[#922F25]"
                  >
                    Так, видалити
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
