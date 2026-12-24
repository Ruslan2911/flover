import {useCallback, useEffect, useState} from 'react';
import {CARE_TYPES, createStarterData} from '../data/presets';
import type {
  BackupPayload,
  CareLogEntry,
  CareTask,
  CareType,
  Plant,
  PlantDraft,
} from '../types/plant';
import {addDays, diffDays, toLocalDateKey} from '../utils/dates';

const STORAGE_KEY = 'kvitnyk_state_v1';

interface StoredState {
  version: 1;
  plants: Plant[];
  logs: CareLogEntry[];
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadInitialState(): StoredState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredState>;
      if (Array.isArray(parsed.plants) && Array.isArray(parsed.logs)) {
        return {
          version: 1,
          plants: parsed.plants,
          logs: parsed.logs,
        };
      }
    }
  } catch {
    // Fallback to starter data if storage is unavailable or corrupted
  }
  const starter = createStarterData();
  return {
    version: 1,
    plants: starter.plants,
    logs: starter.logs,
  };
}

export function computeTasksForDate(plants: Plant[], selectedDate: string): CareTask[] {
  const today = toLocalDateKey();
  const isToday = selectedDate === today;
  const tasks: CareTask[] = [];

  for (const plant of plants) {
    for (const careType of CARE_TYPES) {
      const schedule = plant.schedules[careType];
      if (!schedule || !schedule.enabled) continue;

      const interval = Math.max(1, schedule.intervalDays || 1);
      const dueDate = addDays(schedule.lastDoneAt, interval);
      const daysFromSelected = diffDays(selectedDate, dueDate);

      if (isToday) {
        // On Today view, include overdue and due today
        if (daysFromSelected <= 0) {
          tasks.push({
            key: `${plant.id}-${careType}`,
            plant,
            careType,
            dueDate,
            daysFromSelected,
            daysOverdue: Math.abs(Math.min(0, daysFromSelected)),
            status: daysFromSelected < 0 ? 'overdue' : 'due',
            intervalDays: interval,
          });
        }
      } else if (diffDays(today, selectedDate) > 0) {
        // On a future day, show tasks landing on that exact day (including recurring projections)
        const daysSinceDue = diffDays(dueDate, selectedDate);
        if (daysSinceDue >= 0 && daysSinceDue % interval === 0) {
          tasks.push({
            key: `${plant.id}-${careType}-${selectedDate}`,
            plant,
            careType,
            dueDate: selectedDate,
            daysFromSelected: 0,
            daysOverdue: 0,
            status: 'upcoming',
            intervalDays: interval,
          });
        }
      }
    }
  }

  // Sort: overdue most urgent first, then water -> fertilize -> mist, then plant name
  const typeOrder: Record<CareType, number> = {water: 0, fertilize: 1, mist: 2};
  tasks.sort((a, b) => {
    if (a.daysOverdue !== b.daysOverdue) return b.daysOverdue - a.daysOverdue;
    if (typeOrder[a.careType] !== typeOrder[b.careType]) {
      return typeOrder[a.careType] - typeOrder[b.careType];
    }
    return a.plant.name.localeCompare(b.plant.name, 'uk');
  });

  return tasks;
}

export function getPlantNextDueDelta(plant: Plant, referenceDate = toLocalDateKey()): number | null {
  let minDelta: number | null = null;
  for (const careType of CARE_TYPES) {
    const schedule = plant.schedules[careType];
    if (!schedule || !schedule.enabled) continue;
    const dueDate = addDays(schedule.lastDoneAt, Math.max(1, schedule.intervalDays));
    const delta = diffDays(referenceDate, dueDate);
    if (minDelta === null || delta < minDelta) {
      minDelta = delta;
    }
  }
  return minDelta;
}

export function parseAndValidateBackup(
  rawJson: string,
): {ok: true; payload: BackupPayload} | {ok: false; error: string} {
  try {
    const parsed = JSON.parse(rawJson) as Partial<BackupPayload>;
    if (!parsed || typeof parsed !== 'object') {
      return {ok: false, error: 'Файл не містить коректного JSON-об’єкта.'};
    }
    if (!Array.isArray(parsed.plants) || !Array.isArray(parsed.logs)) {
      return {
        ok: false,
        error: 'У файлі відсутні обов’язкові розділи «plants» та «logs».',
      };
    }

    const validPlants: Plant[] = [];
    const today = toLocalDateKey();

    for (const item of parsed.plants) {
      if (!item || typeof item !== 'object' || typeof item.name !== 'string' || !item.name.trim()) {
        return {ok: false, error: 'Знайдено запис рослини без коректної назви.'};
      }
      const normalizeSchedule = (
        s: Partial<{enabled: boolean; intervalDays: number; lastDoneAt: string}> | undefined,
        fallbackInterval: number,
      ) => ({
        enabled: Boolean(s?.enabled),
        intervalDays: Math.max(1, Math.min(365, Number(s?.intervalDays) || fallbackInterval)),
        lastDoneAt:
          typeof s?.lastDoneAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.lastDoneAt)
            ? s.lastDoneAt
            : today,
      });

      validPlants.push({
        id: typeof item.id === 'string' && item.id ? item.id : generateId('plant'),
        name: item.name.trim(),
        species: typeof item.species === 'string' ? item.species.trim() : '',
        room: typeof item.room === 'string' && item.room.trim() ? item.room.trim() : 'Дім',
        imageUrl: typeof item.imageUrl === 'string' ? item.imageUrl : '',
        notes: typeof item.notes === 'string' ? item.notes : '',
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : today,
        schedules: {
          water: normalizeSchedule(item.schedules?.water, 7),
          fertilize: normalizeSchedule(item.schedules?.fertilize, 14),
          mist: normalizeSchedule(item.schedules?.mist, 3),
        },
      });
    }

    const validLogs: CareLogEntry[] = parsed.logs
      .filter(
        (l): l is CareLogEntry =>
          Boolean(l) &&
          typeof l.plantId === 'string' &&
          typeof l.plantName === 'string' &&
          (l.careType === 'water' || l.careType === 'fertilize' || l.careType === 'mist'),
      )
      .map((l) => ({
        id: typeof l.id === 'string' && l.id ? l.id : generateId('log'),
        plantId: l.plantId,
        plantName: l.plantName,
        careType: l.careType,
        completedAt: typeof l.completedAt === 'string' ? l.completedAt : new Date().toISOString(),
        completedDate:
          typeof l.completedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(l.completedDate)
            ? l.completedDate
            : today,
        previousLastDoneAt:
          typeof l.previousLastDoneAt === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(l.previousLastDoneAt)
            ? l.previousLastDoneAt
            : today,
      }));

    return {
      ok: true,
      payload: {
        version: 1,
        exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
        plants: validPlants,
        logs: validLogs,
      },
    };
  } catch {
    return {ok: false, error: 'Не вдалося розпізнати JSON. Перевір, чи це файл резервної копії Квітника.'};
  }
}

export function usePlantStore() {
  const [state, setState] = useState<StoredState>(() => loadInitialState());
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setStorageWarning(null);
    } catch {
      setStorageWarning(
        'Пам’ять браузера майже заповнена. Зроби резервну копію JSON або зменш кількість власних фото.',
      );
    }
  }, [state]);

  const completeCare = useCallback(
    (plantId: string, careType: CareType): CareLogEntry | null => {
      const target = state.plants.find((p) => p.id === plantId);
      if (!target) return null;

      const today = toLocalDateKey();
      const nowIso = new Date().toISOString();
      const previousLastDoneAt = target.schedules[careType].lastDoneAt;

      const createdLog: CareLogEntry = {
        id: generateId('log'),
        plantId,
        plantName: target.name,
        careType,
        completedAt: nowIso,
        completedDate: today,
        previousLastDoneAt,
      };

      setState((prev) => ({
        ...prev,
        plants: prev.plants.map((p) =>
          p.id === plantId
            ? {
                ...p,
                schedules: {
                  ...p.schedules,
                  [careType]: {
                    ...p.schedules[careType],
                    lastDoneAt: today,
                  },
                },
              }
            : p,
        ),
        logs: [createdLog, ...prev.logs].slice(0, 500),
      }));

      return createdLog;
    },
    [state.plants],
  );

  const undoCare = useCallback((logEntry: CareLogEntry) => {
    setState((prev) => ({
      ...prev,
      plants: prev.plants.map((p) =>
        p.id === logEntry.plantId
          ? {
              ...p,
              schedules: {
                ...p.schedules,
                [logEntry.careType]: {
                  ...p.schedules[logEntry.careType],
                  lastDoneAt: logEntry.previousLastDoneAt,
                },
              },
            }
          : p,
      ),
      logs: prev.logs.filter((l) => l.id !== logEntry.id),
    }));
  }, []);

  const deleteLogEntry = useCallback((logId: string) => {
    setState((prev) => ({
      ...prev,
      logs: prev.logs.filter((l) => l.id !== logId),
    }));
  }, []);

  const addPlant = useCallback((draft: PlantDraft): Plant => {
    const newPlant: Plant = {
      ...draft,
      id: generateId('plant'),
      createdAt: toLocalDateKey(),
    };
    setState((prev) => ({
      ...prev,
      plants: [newPlant, ...prev.plants],
    }));
    return newPlant;
  }, []);

  const updatePlant = useCallback((id: string, draft: PlantDraft) => {
    setState((prev) => ({
      ...prev,
      plants: prev.plants.map((p) => (p.id === id ? {...p, ...draft} : p)),
    }));
  }, []);

  const deletePlant = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      plants: prev.plants.filter((p) => p.id !== id),
    }));
  }, []);

  const exportBackup = useCallback(() => {
    const payload: BackupPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      plants: state.plants,
      logs: state.logs,
    };
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kvitnyk-backup-${toLocalDateKey()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [state]);

  const applyBackup = useCallback((payload: BackupPayload, mode: 'replace' | 'merge') => {
    setState((prev) => {
      if (mode === 'replace') {
        return {
          version: 1,
          plants: payload.plants,
          logs: payload.logs,
        };
      }
      const existingPlantIds = new Set(prev.plants.map((p) => p.id));
      const mergedPlants = [
        ...prev.plants,
        ...payload.plants.filter((p) => !existingPlantIds.has(p.id)),
      ];
      const existingLogIds = new Set(prev.logs.map((l) => l.id));
      const mergedLogs = [
        ...prev.logs,
        ...payload.logs.filter((l) => !existingLogIds.has(l.id)),
      ].sort((a, b) => b.completedAt.localeCompare(a.completedAt));

      return {
        version: 1,
        plants: mergedPlants,
        logs: mergedLogs.slice(0, 500),
      };
    });
  }, []);

  const resetStarterData = useCallback(() => {
    const starter = createStarterData();
    setState({
      version: 1,
      plants: starter.plants,
      logs: starter.logs,
    });
  }, []);

  const clearAllData = useCallback(() => {
    setState({
      version: 1,
      plants: [],
      logs: [],
    });
  }, []);

  return {
    plants: state.plants,
    logs: state.logs,
    storageWarning,
    completeCare,
    undoCare,
    deleteLogEntry,
    addPlant,
    updatePlant,
    deletePlant,
    exportBackup,
    applyBackup,
    resetStarterData,
    clearAllData,
  };
}
