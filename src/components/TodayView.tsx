import {Check, ChevronRight, Plus, RotateCcw} from 'lucide-react';
import React, {useMemo, useState} from 'react';
import {CARE_META, CARE_TYPES} from '../data/presets';
import {computeTasksForDate} from '../hooks/usePlantStore';
import type {CareLogEntry, CareTask, CareType, Plant} from '../types/plant';
import {
  addDays,
  formatDayNumber,
  formatDueLabel,
  formatTimeFromIso,
  formatUkrainianFullDate,
  formatWeekdayShort,
  pluralizeShortDays,
  pluralizeTasks,
  toLocalDateKey,
} from '../utils/dates';
import {CareIcon} from './CareIcon';
import {PlantImage} from './PlantImage';

interface TodayViewProps {
  plants: Plant[];
  logs: CareLogEntry[];
  onCompleteCare: (plantId: string, careType: CareType) => void;
  onUndoCare: (entry: CareLogEntry) => void;
  onOpenPlant: (plant: Plant) => void;
  onOpenAddPlant: () => void;
}

export const TodayView: React.FC<TodayViewProps> = ({
  plants,
  logs,
  onCompleteCare,
  onUndoCare,
  onOpenPlant,
  onOpenAddPlant,
}) => {
  const todayKey = toLocalDateKey();
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const [careFilter, setCareFilter] = useState<CareType | 'all'>('all');

  const isViewingToday = selectedDate === todayKey;

  const weekDates = useMemo(() => {
    return Array.from({length: 7}, (_, idx) => {
      const dateKey = addDays(todayKey, idx);
      const count = computeTasksForDate(plants, dateKey).length;
      return {dateKey, count};
    });
  }, [plants, todayKey]);

  const tasksForSelectedDay = useMemo(
    () => computeTasksForDate(plants, selectedDate),
    [plants, selectedDate],
  );

  const filteredTasks = useMemo(() => {
    if (careFilter === 'all') return tasksForSelectedDay;
    return tasksForSelectedDay.filter((t) => t.careType === careFilter);
  }, [tasksForSelectedDay, careFilter]);

  const todayLogs = useMemo(
    () => logs.filter((entry) => entry.completedDate === todayKey),
    [logs, todayKey],
  );

  const todayRemainingCount = useMemo(
    () => computeTasksForDate(plants, todayKey).length,
    [plants, todayKey],
  );

  const overdueCount = useMemo(
    () => tasksForSelectedDay.filter((t) => t.status === 'overdue').length,
    [tasksForSelectedDay],
  );

  const totalTodayWorkload = todayRemainingCount + todayLogs.length;
  const progressRatio =
    totalTodayWorkload === 0 ? 1 : Math.min(1, todayLogs.length / totalTodayWorkload);
  const progressPercent = Math.round(progressRatio * 100);
  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progressRatio);

  const countsByType = useMemo(() => {
    const counts: Record<CareType, number> = {water: 0, fertilize: 0, mist: 0};
    for (const task of tasksForSelectedDay) {
      counts[task.careType] += 1;
    }
    return counts;
  }, [tasksForSelectedDay]);

  const renderTaskRow = (task: CareTask) => {
    const meta = CARE_META[task.careType];
    const isOverdue = task.status === 'overdue';

    return (
      <div
        key={task.key}
        className="flex items-center justify-between gap-4 border-b border-[#EEF1EB] px-4 py-3.5 last:border-b-0 sm:px-5"
      >
        <button
          type="button"
          onClick={() => onOpenPlant(task.plant)}
          className="flex min-w-0 flex-1 items-center gap-3.5 text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24573E] rounded-xl"
        >
          <PlantImage
            src={task.plant.imageUrl}
            alt={task.plant.name}
            className="h-12 w-12 shrink-0 rounded-xl border border-[#E1E6DC]"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate text-[15px] font-semibold text-[#18251E] group-hover:text-[#24573E] transition-colors">
                {task.plant.name}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5B6B61]">
              <span className={`inline-flex items-center gap-1 font-medium ${meta.colorText}`}>
                <CareIcon type={task.careType} className="h-3.5 w-3.5" />
                {meta.label}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{task.plant.room}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">кожні {pluralizeShortDays(task.intervalDays)}</span>
              {isOverdue && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#B03A2E]">
                    {formatDueLabel(task.dueDate, todayKey)}
                  </span>
                </>
              )}
            </div>
          </div>
        </button>

        {isViewingToday ? (
          <button
            type="button"
            onClick={() => onCompleteCare(task.plant.id, task.careType)}
            aria-label={`${meta.actionLabel} ${task.plant.name}`}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#D4DBD0] bg-[#F7F8F5] px-3.5 text-sm font-medium text-[#18251E] transition-all duration-150 hover:border-[#24573E] hover:bg-[#24573E] hover:text-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24573E] whitespace-nowrap"
          >
            <Check className="h-4 w-4" strokeWidth={2.2} />
            <span className="hidden sm:inline">{meta.actionLabel}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onOpenPlant(task.plant)}
            aria-label={`Відкрити ${task.plant.name}`}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[#5B6B61] transition-colors hover:bg-[#EEF1EB] hover:text-[#18251E]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#18251E] sm:text-4xl">
            {formatUkrainianFullDate(selectedDate)}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 text-sm text-[#5B6B61]">
            <span className="font-mono tabular-nums">
              {tasksForSelectedDay.length > 0
                ? pluralizeTasks(tasksForSelectedDay.length)
                : 'Запланованих справ немає'}
            </span>
            {isViewingToday && overdueCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#B03A2E]">
                  Потребує уваги: <span className="font-mono tabular-nums">{overdueCount}</span>
                </span>
              </>
            )}
            {isViewingToday && todayLogs.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#24573E]">
                  Виконано сьогодні: <span className="font-mono tabular-nums">{todayLogs.length}</span>
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Main Care Queue Column */}
        <section className="space-y-5 lg:col-span-8">
          {/* 7-Day Horizontal Date Scroller */}
          <div
            role="tablist"
            aria-label="Розклад на 7 днів"
            className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
          >
            {weekDates.map(({dateKey, count}) => {
              const isSelected = dateKey === selectedDate;
              const isDayToday = dateKey === todayKey;
              return (
                <button
                  key={dateKey}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedDate(dateKey)}
                  className={`flex min-h-[68px] min-w-[68px] flex-1 flex-col items-center justify-center rounded-2xl border px-3 py-2.5 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24573E] shrink-0 ${
                    isSelected
                      ? 'border-[#24573E] bg-[#24573E] text-white'
                      : 'border-[#E1E6DC] bg-white text-[#18251E] hover:border-[#C2CCC0]'
                  }`}
                >
                  <span
                    className={`text-[11px] font-medium ${
                      isSelected ? 'text-white/80' : 'text-[#5B6B61]'
                    }`}
                  >
                    {isDayToday ? 'Сьог.' : formatWeekdayShort(dateKey)}
                  </span>
                  <span className="mt-0.5 font-mono text-base font-semibold tabular-nums">
                    {formatDayNumber(dateKey)}
                  </span>
                  <span
                    className={`mt-0.5 font-mono text-[11px] tabular-nums ${
                      isSelected
                        ? 'text-white/85'
                        : count > 0
                          ? 'text-[#24573E] font-medium'
                          : 'text-[#8C9991]'
                    }`}
                  >
                    {count > 0 ? `${count}` : '—'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Care Type Segmented Filter */}
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl bg-[#EEF1EB] p-1">
            <button
              type="button"
              onClick={() => setCareFilter('all')}
              className={`min-h-[40px] flex-1 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                careFilter === 'all'
                  ? 'bg-white text-[#18251E] shadow-xs'
                  : 'text-[#5B6B61] hover:text-[#18251E]'
              }`}
            >
              Усі ({tasksForSelectedDay.length})
            </button>
            {CARE_TYPES.map((type) => {
              const meta = CARE_META[type];
              const count = countsByType[type];
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setCareFilter(type)}
                  className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    careFilter === type
                      ? 'bg-white text-[#18251E] shadow-xs'
                      : 'text-[#5B6B61] hover:text-[#18251E]'
                  }`}
                >
                  <CareIcon type={type} className="h-3.5 w-3.5" />
                  <span>{meta.label}</span>
                  <span className="font-mono tabular-nums text-[#5B6B61]">({count})</span>
                </button>
              );
            })}
          </div>

          {/* Task List Container */}
          {plants.length === 0 ? (
            <div className="rounded-2xl border border-[#E1E6DC] bg-white px-6 py-12 text-center">
              <h2 className="font-display text-2xl font-semibold text-[#18251E]">
                Твій квітник поки порожній
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#5B6B61]">
                Додай першу кімнатну рослину та вкажи частоту поливу, підживлення чи обприскування — додаток автоматично складе графік.
              </p>
              <button
                type="button"
                onClick={onOpenAddPlant}
                className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#24573E] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1C4430]"
              >
                <Plus className="h-4 w-4" />
                <span>Додати першу рослину</span>
              </button>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="rounded-2xl border border-[#E1E6DC] bg-white px-6 py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF1EC] text-[#24573E]">
                <Check className="h-6 w-6" strokeWidth={2} />
              </div>
              <h2 className="mt-4 font-display text-2xl font-semibold text-[#18251E]">
                {careFilter === 'all'
                  ? isViewingToday
                    ? 'На сьогодні все доглянуто'
                    : 'На цей день процедур немає'
                  : `Немає завдань у категорії «${CARE_META[careFilter].label}»`}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#5B6B61]">
                {careFilter !== 'all'
                  ? 'Спробуй обрати інший тип догляду або переглянь усі процедури.'
                  : isViewingToday
                    ? 'Усі кімнатні рослини отримали необхідний догляд. Переглянь найближчі дні у стрічці вище.'
                    : 'Усі рослини мають спокійний день без поливу та підживлення.'}
              </p>
              {careFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setCareFilter('all')}
                  className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#D4DBD0] bg-white px-4 py-2 text-sm font-medium text-[#18251E] hover:bg-[#EEF1EB]"
                >
                  Показати всі процедури
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[#E1E6DC] bg-white">
              {filteredTasks.map(renderTaskRow)}
            </div>
          )}
        </section>

        {/* Summary & Today's Completed Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Progress Card */}
          <div className="rounded-2xl border border-[#E1E6DC] bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#18251E]">
                  Підсумок дня
                </h2>
                <p className="mt-1 text-xs text-[#5B6B61]">
                  {totalTodayWorkload === 0
                    ? 'Сьогодні відпочинок для всієї колекції'
                    : `Виконано ${todayLogs.length} із ${totalTodayWorkload} справ`}
                </p>
              </div>
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
                  <circle
                    cx="32"
                    cy="32"
                    r={ringRadius}
                    fill="none"
                    stroke="#EEF1EB"
                    strokeWidth="5"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r={ringRadius}
                    fill="none"
                    stroke="#24573E"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-300"
                  />
                </svg>
                <span className="absolute font-mono text-xs font-semibold tabular-nums text-[#18251E]">
                  {progressPercent}%
                </span>
              </div>
            </div>

            <div className="mt-5 divide-y divide-[#EEF1EB] border-t border-[#EEF1EB]">
              {CARE_TYPES.map((type) => {
                const meta = CARE_META[type];
                const activePlants = plants.filter((p) => p.schedules[type].enabled).length;
                const dueCount = computeTasksForDate(plants, todayKey).filter(
                  (t) => t.careType === type,
                ).length;

                return (
                  <div key={type} className="flex items-center justify-between py-3 text-sm">
                    <div className="flex items-center gap-2.5">
                      <span className={meta.colorText}>
                        <CareIcon type={type} className="h-4 w-4" />
                      </span>
                      <span className="font-medium text-[#18251E]">{meta.label}</span>
                    </div>
                    <div className="text-right text-xs text-[#5B6B61]">
                      <span className="font-mono font-medium tabular-nums text-[#18251E]">
                        {dueCount}
                      </span>{' '}
                      сьогодні <span aria-hidden="true">·</span>{' '}
                      <span className="font-mono tabular-nums">{activePlants}</span> у графіку
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Completed Today List */}
          {todayLogs.length > 0 && (
            <div className="rounded-2xl border border-[#E1E6DC] bg-white p-5 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-[#18251E]">
                Виконано сьогодні
              </h2>
              <div className="mt-3 divide-y divide-[#EEF1EB]">
                {todayLogs.slice(0, 6).map((entry) => {
                  const meta = CARE_META[entry.careType];
                  return (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#18251E]">
                          {entry.plantName}
                        </p>
                        <p className="mt-0.5 text-xs text-[#5B6B61]">
                          <span className={meta.colorText}>{meta.label}</span>{' '}
                          <span aria-hidden="true">·</span>{' '}
                          <span className="font-mono tabular-nums">
                            {formatTimeFromIso(entry.completedAt)}
                          </span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onUndoCare(entry)}
                        aria-label={`Скасувати ${meta.label} для ${entry.plantName}`}
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-[#5B6B61] transition-colors hover:bg-[#EEF1EB] hover:text-[#18251E] whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Скасувати</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
