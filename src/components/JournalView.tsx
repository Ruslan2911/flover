import {Trash2} from 'lucide-react';
import React, {useMemo, useState} from 'react';
import {CARE_META, CARE_TYPES} from '../data/presets';
import type {CareLogEntry, CareType} from '../types/plant';
import {formatTimeFromIso, formatUkrainianFullDate} from '../utils/dates';
import {CareIcon} from './CareIcon';

interface JournalViewProps {
  logs: CareLogEntry[];
  onDeleteLog: (logId: string) => void;
}

export const JournalView: React.FC<JournalViewProps> = ({logs, onDeleteLog}) => {
  const [filter, setFilter] = useState<CareType | 'all'>('all');

  const filteredLogs = useMemo(() => {
    if (filter === 'all') return logs;
    return logs.filter((entry) => entry.careType === filter);
  }, [logs, filter]);

  const groupedByDate = useMemo(() => {
    const groups: Array<{dateKey: string; items: CareLogEntry[]}> = [];
    const map = new Map<string, CareLogEntry[]>();

    for (const entry of filteredLogs) {
      const existing = map.get(entry.completedDate);
      if (existing) {
        existing.push(entry);
      } else {
        const arr = [entry];
        map.set(entry.completedDate, arr);
        groups.push({dateKey: entry.completedDate, items: arr});
      }
    }
    return groups;
  }, [filteredLogs]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#18251E] sm:text-4xl">
            Журнал догляду
          </h1>
          <p className="mt-1.5 text-sm text-[#5B6B61]">
            Усього записів: <span className="font-mono tabular-nums">{logs.length}</span>
          </p>
        </div>

        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl bg-[#EEF1EB] p-1">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              filter === 'all'
                ? 'bg-white text-[#18251E] shadow-xs'
                : 'text-[#5B6B61] hover:text-[#18251E]'
            }`}
          >
            Усі
          </button>
          {CARE_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilter(type)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === type
                  ? 'bg-white text-[#18251E] shadow-xs'
                  : 'text-[#5B6B61] hover:text-[#18251E]'
              }`}
            >
              <CareIcon type={type} className="h-3.5 w-3.5" />
              <span>{CARE_META[type].label}</span>
            </button>
          ))}
        </div>
      </div>

      {groupedByDate.length === 0 ? (
        <div className="rounded-2xl border border-[#E1E6DC] bg-white px-6 py-12 text-center">
          <h2 className="font-display text-xl font-semibold text-[#18251E]">
            Історія поки порожня
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5B6B61]">
            Щойно ти відмітиш полив, підживлення чи обприскування, запис автоматично з’явиться тут.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByDate.map(({dateKey, items}) => (
            <section key={dateKey} className="space-y-2.5">
              <h2 className="text-sm font-semibold text-[#3E4E45]">
                {formatUkrainianFullDate(dateKey)}
              </h2>
              <div className="overflow-hidden rounded-2xl border border-[#E1E6DC] bg-white divide-y divide-[#EEF1EB]">
                {items.map((entry) => {
                  const meta = CARE_META[entry.careType];
                  return (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.colorSurface} ${meta.colorText}`}
                        >
                          <CareIcon type={entry.careType} className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#18251E]">
                            {entry.plantName}
                          </p>
                          <p className="mt-0.5 text-xs text-[#5B6B61]">
                            <span className={`font-medium ${meta.colorText}`}>{meta.label}</span>
                            <span className="mx-1.5" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-mono tabular-nums">
                              {formatTimeFromIso(entry.completedAt)}
                            </span>
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteLog(entry.id)}
                        aria-label={`Видалити запис: ${meta.label} для ${entry.plantName}`}
                        className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[#8C9991] transition-colors hover:bg-[#FDF2F1] hover:text-[#B03A2E]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
