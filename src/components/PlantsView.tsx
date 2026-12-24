import {Check, Plus, Search, X} from 'lucide-react';
import React, {useMemo, useState} from 'react';
import {CARE_META, CARE_TYPES} from '../data/presets';
import {getPlantNextDueDelta} from '../hooks/usePlantStore';
import type {CareType, Plant} from '../types/plant';
import {addDays, diffDays, formatDueLabel, pluralizePlants, toLocalDateKey} from '../utils/dates';
import {CareIcon} from './CareIcon';
import {PlantImage} from './PlantImage';

interface PlantsViewProps {
  plants: Plant[];
  onOpenPlant: (plant: Plant) => void;
  onCompleteCare: (plantId: string, careType: CareType) => void;
  onOpenAddPlant: () => void;
}

type SortMode = 'urgency' | 'name';

export const PlantsView: React.FC<PlantsViewProps> = ({
  plants,
  onOpenPlant,
  onCompleteCare,
  onOpenAddPlant,
}) => {
  const [query, setQuery] = useState('');
  const [roomFilter, setRoomFilter] = useState<string>('all');
  const [sortMode, setSortMode] = useState<SortMode>('urgency');
  const todayKey = toLocalDateKey();

  const rooms = useMemo(() => {
    const unique = Array.from(new Set(plants.map((p) => p.room).filter(Boolean)));
    return unique.sort((a, b) => a.localeCompare(b, 'uk'));
  }, [plants]);

  const filteredPlants = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const list = plants.filter((p) => {
      if (roomFilter !== 'all' && p.room !== roomFilter) return false;
      if (!normalized) return true;
      return (
        p.name.toLowerCase().includes(normalized) ||
        p.species.toLowerCase().includes(normalized) ||
        p.room.toLowerCase().includes(normalized)
      );
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'name') {
        return a.name.localeCompare(b.name, 'uk');
      }
      const deltaA = getPlantNextDueDelta(a, todayKey) ?? 9999;
      const deltaB = getPlantNextDueDelta(b, todayKey) ?? 9999;
      if (deltaA !== deltaB) return deltaA - deltaB;
      return a.name.localeCompare(b.name, 'uk');
    });
  }, [plants, query, roomFilter, sortMode, todayKey]);

  const getMostUrgentDueAction = (plant: Plant): CareType | null => {
    let best: {type: CareType; delta: number} | null = null;
    for (const type of CARE_TYPES) {
      const s = plant.schedules[type];
      if (!s.enabled) continue;
      const dueDate = addDays(s.lastDoneAt, Math.max(1, s.intervalDays));
      const delta = diffDays(todayKey, dueDate);
      if (delta <= 0 && (!best || delta < best.delta)) {
        best = {type, delta};
      }
    }
    return best ? best.type : null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#18251E] sm:text-4xl">
            Мої рослини
          </h1>
          <p className="mt-1.5 text-sm text-[#5B6B61]">
            <span className="font-mono tabular-nums">{pluralizePlants(plants.length)}</span> у
            локальній колекції
          </p>
        </div>

        {/* Sort segmented control */}
        {plants.length > 1 && (
          <div className="inline-flex self-start rounded-xl bg-[#EEF1EB] p-1 sm:self-auto">
            <button
              type="button"
              onClick={() => setSortMode('urgency')}
              className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                sortMode === 'urgency'
                  ? 'bg-white text-[#18251E] shadow-xs'
                  : 'text-[#5B6B61] hover:text-[#18251E]'
              }`}
            >
              За терміновістю
            </button>
            <button
              type="button"
              onClick={() => setSortMode('name')}
              className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                sortMode === 'name'
                  ? 'bg-white text-[#18251E] shadow-xs'
                  : 'text-[#5B6B61] hover:text-[#18251E]'
              }`}
            >
              За назвою
            </button>
          </div>
        )}
      </div>

      {/* Search & Room Filters */}
      {plants.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5B6B61]"
              strokeWidth={1.9}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Пошук за назвою або кімнатою"
              aria-label="Пошук рослин"
              className="min-h-[44px] w-full rounded-xl border border-[#E1E6DC] bg-white py-2 pr-10 pl-10 text-sm text-[#18251E] placeholder:text-[#7E8C83] focus:border-[#24573E] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Очистити пошук"
                className="absolute top-1/2 right-1 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#5B6B61] hover:bg-[#EEF1EB] hover:text-[#18251E]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {rooms.length > 1 && (
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => setRoomFilter('all')}
                className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  roomFilter === 'all'
                    ? 'border-[#24573E] bg-[#24573E] text-white'
                    : 'border-[#E1E6DC] bg-white text-[#5B6B61] hover:text-[#18251E]'
                }`}
              >
                Усі кімнати
              </button>
              {rooms.map((room) => (
                <button
                  key={room}
                  type="button"
                  onClick={() => setRoomFilter(room)}
                  className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    roomFilter === room
                      ? 'border-[#24573E] bg-[#24573E] text-white'
                      : 'border-[#E1E6DC] bg-white text-[#5B6B61] hover:text-[#18251E]'
                  }`}
                >
                  {room}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Grid */}
      {plants.length === 0 ? (
        <div className="rounded-2xl border border-[#E1E6DC] bg-white px-6 py-14 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#18251E]">
            Додай свою першу рослину
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#5B6B61]">
            Створи картку рослини з інтервалами поливу, підживлення та обприскування — усе зберігається локально на твоєму пристрої.
          </p>
          <button
            type="button"
            onClick={onOpenAddPlant}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#24573E] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1C4430]"
          >
            <Plus className="h-4 w-4" />
            <span>Додати рослину</span>
          </button>
        </div>
      ) : filteredPlants.length === 0 ? (
        <div className="rounded-2xl border border-[#E1E6DC] bg-white px-6 py-12 text-center">
          <p className="text-base font-medium text-[#18251E]">Нічого не знайдено</p>
          <p className="mt-1 text-sm text-[#5B6B61]">
            Спробуй змінити пошуковий запит або скинути фільтр кімнати.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setRoomFilter('all');
            }}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#D4DBD0] bg-white px-4 py-2 text-sm font-medium text-[#18251E] hover:bg-[#EEF1EB]"
          >
            Скинути фільтри
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPlants.map((plant) => {
            const urgentType = getMostUrgentDueAction(plant);

            return (
              <article
                key={plant.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E1E6DC] bg-white transition-colors hover:border-[#C5CFC1]"
              >
                <button
                  type="button"
                  onClick={() => onOpenPlant(plant)}
                  className="group block text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#24573E]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EEF1EB]">
                    <PlantImage
                      src={plant.imageUrl}
                      alt={plant.name}
                      className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="p-5 pb-4">
                    <h2 className="font-display text-xl font-semibold text-[#18251E] group-hover:text-[#24573E] transition-colors">
                      {plant.name}
                    </h2>
                    <p className="mt-1 truncate text-xs text-[#5B6B61]">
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

                    {/* Clean 3-row schedule summary */}
                    <div className="mt-4 divide-y divide-[#EEF1EB] border-t border-[#EEF1EB]">
                      {CARE_TYPES.map((type) => {
                        const meta = CARE_META[type];
                        const schedule = plant.schedules[type];
                        if (!schedule.enabled) {
                          return (
                            <div
                              key={type}
                              className="flex items-center justify-between py-2 text-xs text-[#8C9991]"
                            >
                              <span className="inline-flex items-center gap-1.5">
                                <CareIcon type={type} className="h-3.5 w-3.5 opacity-60" />
                                {meta.label}
                              </span>
                              <span>Вимкнено</span>
                            </div>
                          );
                        }

                        const dueDate = addDays(
                          schedule.lastDoneAt,
                          Math.max(1, schedule.intervalDays),
                        );
                        const delta = diffDays(todayKey, dueDate);
                        const statusColor =
                          delta < 0
                            ? 'text-[#B03A2E] font-medium'
                            : delta === 0
                              ? 'text-[#24573E] font-medium'
                              : 'text-[#5B6B61]';

                        return (
                          <div
                            key={type}
                            className="flex items-center justify-between py-2 text-xs"
                          >
                            <span className={`inline-flex items-center gap-1.5 font-medium ${meta.colorText}`}>
                              <CareIcon type={type} className="h-3.5 w-3.5" />
                              {meta.label}
                            </span>
                            <span className={`font-mono tabular-nums ${statusColor}`}>
                              {formatDueLabel(dueDate, todayKey)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </button>

                {/* Card footer action */}
                <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#EEF1EB] px-5 py-3.5">
                  {urgentType ? (
                    <button
                      type="button"
                      onClick={() => onCompleteCare(plant.id, urgentType)}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#24573E] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1C4430] active:scale-[0.98] whitespace-nowrap"
                    >
                      <Check className="h-4 w-4" strokeWidth={2.2} />
                      <span>{CARE_META[urgentType].actionLabel} зараз</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenPlant(plant)}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-[#E1E6DC] bg-[#F7F8F5] px-4 py-2 text-sm font-medium text-[#18251E] transition-colors hover:bg-[#EEF1EB] whitespace-nowrap"
                    >
                      Керувати доглядом
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
