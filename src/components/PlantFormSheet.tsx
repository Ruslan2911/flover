import {Minus, Plus, Upload, X} from 'lucide-react';
import React, {useRef, useState} from 'react';
import {CARE_META, CARE_TYPES, PRESET_PHOTOS} from '../data/presets';
import type {CareSchedule, CareType, Plant, PlantDraft} from '../types/plant';
import {compressImageToDataUrl, toLocalDateKey} from '../utils/dates';
import {CareIcon} from './CareIcon';
import {PlantImage} from './PlantImage';

interface PlantFormSheetProps {
  initialPlant?: Plant | null;
  onClose: () => void;
  onSave: (draft: PlantDraft) => void;
}

const SUGGESTED_ROOMS = ['Вітальня', 'Спальня', 'Кухня', 'Кабінет', 'Балкон', 'Передпокій'];

function createDefaultDraft(plant?: Plant | null): PlantDraft {
  const today = toLocalDateKey();
  if (plant) {
    return {
      name: plant.name,
      species: plant.species,
      room: plant.room,
      imageUrl: plant.imageUrl,
      notes: plant.notes,
      schedules: {
        water: {...plant.schedules.water},
        fertilize: {...plant.schedules.fertilize},
        mist: {...plant.schedules.mist},
      },
    };
  }
  return {
    name: '',
    species: '',
    room: 'Вітальня',
    imageUrl: PRESET_PHOTOS[0].url,
    notes: '',
    schedules: {
      water: {enabled: true, intervalDays: 7, lastDoneAt: today},
      fertilize: {enabled: true, intervalDays: 14, lastDoneAt: today},
      mist: {enabled: false, intervalDays: 3, lastDoneAt: today},
    },
  };
}

export const PlantFormSheet: React.FC<PlantFormSheetProps> = ({
  initialPlant,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<PlantDraft>(() => createDefaultDraft(initialPlant));
  const [error, setError] = useState<string | null>(null);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isEditing = Boolean(initialPlant);

  const updateSchedule = (type: CareType, patch: Partial<CareSchedule>) => {
    setDraft((prev) => ({
      ...prev,
      schedules: {
        ...prev.schedules,
        [type]: {
          ...prev.schedules[type],
          ...patch,
        },
      },
    }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setIsProcessingPhoto(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 640, 0.78);
      setDraft((prev) => ({...prev, imageUrl: dataUrl}));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося обробити фото.');
    } finally {
      setIsProcessingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = draft.name.trim();
    if (!trimmedName) {
      setError('Вкажи назву рослини.');
      return;
    }

    const hasAnyEnabled = CARE_TYPES.some((t) => draft.schedules[t].enabled);
    if (!hasAnyEnabled) {
      setError('Увімкни хоча б одну процедуру догляду (полив, підживлення або обприскування).');
      return;
    }

    onSave({
      ...draft,
      name: trimmedName,
      species: draft.species.trim(),
      room: draft.room.trim() || 'Дім',
      notes: draft.notes.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#18251E]/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="plant-form-title"
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle on mobile */}
        <div className="pt-3 pb-1 sm:hidden">
          <div className="mx-auto h-1.5 w-10 rounded-full bg-[#D4DBD0]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EEF1EB] px-5 py-3.5 sm:px-6">
          <h2
            id="plant-form-title"
            className="font-display text-xl font-semibold text-[#18251E]"
          >
            {isEditing ? 'Редагувати рослину' : 'Нова рослина'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити форму"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#5B6B61] hover:bg-[#EEF1EB] hover:text-[#18251E]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6 sm:px-6">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#ECCAC6] bg-[#FDF5F4] px-4 py-3 text-sm text-[#8F291E]"
              >
                {error}
              </div>
            )}

            {/* Name & Species */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="plant-name" className="block text-xs font-semibold text-[#3E4E45]">
                  Назва рослини *
                </label>
                <input
                  id="plant-name"
                  type="text"
                  required
                  value={draft.name}
                  onChange={(e) => {
                    setError(null);
                    setDraft((prev) => ({...prev, name: e.target.value}));
                  }}
                  placeholder="Напр., Монстера"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D4DBD0] bg-white px-3.5 py-2 text-sm text-[#18251E] placeholder:text-[#8C9991] focus:border-[#24573E] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="plant-species" className="block text-xs font-semibold text-[#3E4E45]">
                  Вид або сорт (необов’язково)
                </label>
                <input
                  id="plant-species"
                  type="text"
                  value={draft.species}
                  onChange={(e) => setDraft((prev) => ({...prev, species: e.target.value}))}
                  placeholder="Напр., Monstera deliciosa"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D4DBD0] bg-white px-3.5 py-2 text-sm text-[#18251E] placeholder:text-[#8C9991] focus:border-[#24573E] focus:outline-none"
                />
              </div>
            </div>

            {/* Room */}
            <div>
              <label htmlFor="plant-room" className="block text-xs font-semibold text-[#3E4E45]">
                Кімната або місце
              </label>
              <input
                id="plant-room"
                type="text"
                value={draft.room}
                onChange={(e) => setDraft((prev) => ({...prev, room: e.target.value}))}
                placeholder="Вітальня"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D4DBD0] bg-white px-3.5 py-2 text-sm text-[#18251E] placeholder:text-[#8C9991] focus:border-[#24573E] focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SUGGESTED_ROOMS.map((room) => (
                  <button
                    key={room}
                    type="button"
                    onClick={() => setDraft((prev) => ({...prev, room}))}
                    className={`min-h-[36px] rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      draft.room === room
                        ? 'border-[#24573E] bg-[#EAF1EC] text-[#24573E]'
                        : 'border-[#E1E6DC] bg-[#F7F8F5] text-[#5B6B61] hover:text-[#18251E]'
                    }`}
                  >
                    {room}
                  </button>
                ))}
              </div>
            </div>

            {/* Photo Picker */}
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#3E4E45]">Фотографія</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isProcessingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#24573E] hover:bg-[#EAF1EC] disabled:opacity-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{isProcessingPhoto ? 'Стиснення...' : 'Завантажити своє фото'}</span>
                </button>
              </div>
              <div className="mt-2 grid grid-cols-5 gap-2">
                {PRESET_PHOTOS.map((preset) => {
                  const selected = draft.imageUrl === preset.url;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setDraft((prev) => ({...prev, imageUrl: preset.url}))}
                      title={preset.label}
                      className={`aspect-square overflow-hidden rounded-xl border-2 transition-all ${
                        selected
                          ? 'border-[#24573E] ring-2 ring-[#24573E]/25'
                          : 'border-transparent hover:border-[#C2CCC0]'
                      }`}
                    >
                      <PlantImage src={preset.url} alt={preset.label} className="h-full w-full" />
                    </button>
                  );
                })}
              </div>
              {!PRESET_PHOTOS.some((p) => p.url === draft.imageUrl) && draft.imageUrl && (
                <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#E1E6DC] bg-[#F7F8F5] p-2.5">
                  <PlantImage
                    src={draft.imageUrl}
                    alt="Обране власне фото"
                    className="h-12 w-12 rounded-lg"
                  />
                  <span className="text-xs font-medium text-[#24573E]">
                    Вибрано власне фото (оптимізовано для офлайн-збереження)
                  </span>
                </div>
              )}
            </div>

            {/* Care Schedules */}
            <div>
              <span className="block text-xs font-semibold text-[#3E4E45]">
                Графік догляду
              </span>
              <div className="mt-2 divide-y divide-[#EEF1EB] rounded-2xl border border-[#E1E6DC]">
                {CARE_TYPES.map((type) => {
                  const meta = CARE_META[type];
                  const schedule = draft.schedules[type];

                  return (
                    <div key={type} className="p-4">
                      <div className="flex items-center justify-between gap-3">
                        <label
                          htmlFor={`toggle-${type}`}
                          className={`flex cursor-pointer items-center gap-2 text-sm font-semibold ${meta.colorText}`}
                        >
                          <CareIcon type={type} className="h-4 w-4" />
                          <span>{meta.label}</span>
                        </label>
                        <button
                          id={`toggle-${type}`}
                          type="button"
                          role="switch"
                          aria-checked={schedule.enabled}
                          onClick={() => {
                            setError(null);
                            updateSchedule(type, {enabled: !schedule.enabled});
                          }}
                          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                            schedule.enabled ? 'bg-[#24573E]' : 'bg-[#D4DBD0]'
                          }`}
                        >
                          <span
                            className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                              schedule.enabled ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>

                      {schedule.enabled && (
                        <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <span className="block text-xs text-[#5B6B61]">
                              Періодичність (у днях)
                            </span>
                            <div className="mt-1 flex items-center gap-1.5">
                              <button
                                type="button"
                                aria-label={`Зменшити інтервал ${meta.label}`}
                                onClick={() =>
                                  updateSchedule(type, {
                                    intervalDays: Math.max(1, schedule.intervalDays - 1),
                                  })
                                }
                                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#D4DBD0] bg-[#F7F8F5] text-[#18251E] hover:bg-[#EEF1EB]"
                              >
                                <Minus className="h-4 w-4" />
                              </button>
                              <input
                                type="number"
                                min={1}
                                max={365}
                                value={schedule.intervalDays}
                                onChange={(e) =>
                                  updateSchedule(type, {
                                    intervalDays: Math.max(
                                      1,
                                      Math.min(365, Number(e.target.value) || 1),
                                    ),
                                  })
                                }
                                aria-label={`Інтервал ${meta.label} у днях`}
                                className="min-h-[44px] w-full rounded-xl border border-[#D4DBD0] bg-white px-2 text-center font-mono text-sm font-medium tabular-nums text-[#18251E] focus:border-[#24573E] focus:outline-none"
                              />
                              <button
                                type="button"
                                aria-label={`Збільшити інтервал ${meta.label}`}
                                onClick={() =>
                                  updateSchedule(type, {
                                    intervalDays: Math.min(365, schedule.intervalDays + 1),
                                  })
                                }
                                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#D4DBD0] bg-[#F7F8F5] text-[#18251E] hover:bg-[#EEF1EB]"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor={`last-done-${type}`}
                              className="block text-xs text-[#5B6B61]"
                            >
                              Останнє виконання
                            </label>
                            <input
                              id={`last-done-${type}`}
                              type="date"
                              value={schedule.lastDoneAt}
                              onChange={(e) => {
                                if (e.target.value) {
                                  updateSchedule(type, {lastDoneAt: e.target.value});
                                }
                              }}
                              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBD0] bg-white px-3 py-2 font-mono text-sm text-[#18251E] focus:border-[#24573E] focus:outline-none"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="plant-notes" className="block text-xs font-semibold text-[#3E4E45]">
                Нотатки (освітлення, ґрунт, особливості)
              </label>
              <textarea
                id="plant-notes"
                rows={3}
                value={draft.notes}
                onChange={(e) => setDraft((prev) => ({...prev, notes: e.target.value}))}
                placeholder="Наприклад: поливати відстояною водою кімнатної температури..."
                className="mt-1.5 w-full rounded-xl border border-[#D4DBD0] bg-white px-3.5 py-2.5 text-sm text-[#18251E] placeholder:text-[#8C9991] focus:border-[#24573E] focus:outline-none"
              />
            </div>
          </div>

          {/* Sticky Footer Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-[#EEF1EB] bg-white px-5 py-4 pb-safe sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-[#D4DBD0] bg-white px-4 py-2 text-sm font-medium text-[#18251E] transition-colors hover:bg-[#EEF1EB]"
            >
              Скасувати
            </button>
            <button
              type="submit"
              className="min-h-[44px] flex-1 rounded-xl bg-[#24573E] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1C4430] active:scale-[0.98] sm:flex-none"
            >
              {isEditing ? 'Зберегти зміни' : 'Додати рослину'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
