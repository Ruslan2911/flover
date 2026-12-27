import {CalendarCheck2, Clock, Database, Flower2, Plus, RotateCcw, X} from 'lucide-react';
import React, {useEffect, useMemo, useRef, useState} from 'react';
import {AccessGate} from './components/AccessGate';
import {DataView} from './components/DataView';
import {JournalView} from './components/JournalView';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PlantDetailSheet} from './components/PlantDetailSheet';
import {PlantFormSheet} from './components/PlantFormSheet';
import {PlantsView} from './components/PlantsView';
import {PWAInstallButton} from './components/PWAInstallButton';
import {TodayView} from './components/TodayView';
import {CARE_META} from './data/presets';
import {computeTasksForDate, usePlantStore} from './hooks/usePlantStore';
import {usePWAInstall} from './hooks/usePWAInstall';
import type {AppTab, CareLogEntry, CareType, Plant, PlantDraft} from './types/plant';
import {clearGateUnlock, getConfiguredAccessHash, isGateUnlocked} from './utils/accessGate';
import {toLocalDateKey} from './utils/dates';

interface UndoToastState {
  log: CareLogEntry;
  message: string;
}

const NAV_ITEMS: Array<{id: AppTab; label: string; mobileLabel: string}> = [
  {id: 'today', label: 'Сьогодні', mobileLabel: 'Сьогодні'},
  {id: 'plants', label: 'Мої рослини', mobileLabel: 'Рослини'},
  {id: 'journal', label: 'Журнал', mobileLabel: 'Журнал'},
  {id: 'data', label: 'Дані', mobileLabel: 'Дані'},
];

export default function App() {
  const expectedAccessHash = getConfiguredAccessHash();
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() =>
    isGateUnlocked(expectedAccessHash),
  );

  const {
    plants,
    logs,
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
  } = usePlantStore();

  const {isInstallable, isInstalled, isIOS} = usePWAInstall();

  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [selectedPlantId, setSelectedPlantId] = useState<string | null>(null);
  const [editingPlant, setEditingPlant] = useState<Plant | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [undoToast, setUndoToast] = useState<UndoToastState | null>(null);
  const [dismissedInstallStrip, setDismissedInstallStrip] = useState(false);

  const toastTimerRef = useRef<number | null>(null);

  const selectedPlant = useMemo(
    () => plants.find((p) => p.id === selectedPlantId) ?? null,
    [plants, selectedPlantId],
  );

  const todayDueCount = useMemo(
    () => computeTasksForDate(plants, toLocalDateKey()).length,
    [plants],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleLockApp = () => {
    clearGateUnlock();
    setIsUnlocked(false);
  };

  if (expectedAccessHash && !isUnlocked) {
    return (
      <AccessGate
        expectedHash={expectedAccessHash}
        onUnlocked={() => setIsUnlocked(true)}
      />
    );
  }

  const handleCompleteCare = (plantId: string, careType: CareType) => {
    const entry = completeCare(plantId, careType);
    if (!entry) return;

    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setUndoToast({
      log: entry,
      message: `${CARE_META[careType].completedLabel} · ${entry.plantName}`,
    });
    toastTimerRef.current = window.setTimeout(() => {
      setUndoToast(null);
    }, 5200);
  };

  const handleUndo = (entry: CareLogEntry) => {
    undoCare(entry);
    if (undoToast?.log.id === entry.id) {
      setUndoToast(null);
    }
  };

  const handleOpenAddPlant = () => {
    setEditingPlant(null);
    setIsFormOpen(true);
  };

  const handleOpenEditPlant = (plant: Plant) => {
    setSelectedPlantId(null);
    setEditingPlant(plant);
    setIsFormOpen(true);
  };

  const handleSavePlant = (draft: PlantDraft) => {
    if (editingPlant) {
      updatePlant(editingPlant.id, draft);
    } else {
      addPlant(draft);
    }
    setIsFormOpen(false);
    setEditingPlant(null);
  };

  const handleDeletePlant = (plantId: string) => {
    deletePlant(plantId);
    setSelectedPlantId(null);
  };

  const renderMobileNavIcon = (id: AppTab, active: boolean) => {
    const props = {className: 'h-5 w-5', strokeWidth: active ? 2.2 : 1.7};
    switch (id) {
      case 'today':
        return <CalendarCheck2 {...props} />;
      case 'plants':
        return <Flower2 {...props} />;
      case 'journal':
        return <Clock {...props} />;
      case 'data':
        return <Database {...props} />;
    }
  };

  const showInstallBanner = !isInstalled && !dismissedInstallStrip && (isInstallable || isIOS);

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#18251E]">
      {/* Desktop Top Bar — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-30 hidden border-b border-[#E1E6DC] bg-[#F7F8F5]/92 backdrop-blur-md md:block">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 lg:px-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className="font-display text-2xl font-semibold tracking-tight text-[#18251E] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#24573E]"
          >
            Квітник
          </button>

          {/* Zone 2: 4 clean single-line text navigation links */}
          <nav aria-label="Основна навігація" className="flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#24573E] ${
                    isActive
                      ? 'text-[#18251E]'
                      : 'text-[#5B6B61] hover:text-[#18251E]'
                  }`}
                >
                  <span>
                    {item.label}
                    {item.id === 'today' && todayDueCount > 0 ? ` (${todayDueCount})` : ''}
                  </span>
                  {isActive && (
                    <span className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-[#24573E]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={handleOpenAddPlant}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#24573E] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1C4430] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24573E]"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            <span>Додати рослину</span>
          </button>
        </div>
      </header>

      {/* Mobile Compact Top App Bar (52px) */}
      <header className="sticky top-0 z-30 flex h-[52px] items-center justify-between border-b border-[#E1E6DC] bg-[#F7F8F5]/92 px-4 backdrop-blur-md md:hidden">
        <button
          type="button"
          onClick={() => setActiveTab('today')}
          className="font-display text-xl font-semibold tracking-tight text-[#18251E] whitespace-nowrap shrink-0"
        >
          Квітник
        </button>
        <button
          type="button"
          onClick={handleOpenAddPlant}
          aria-label="Додати рослину"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#24573E] px-3.5 text-xs font-medium text-white active:scale-[0.98] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" strokeWidth={2.2} />
          <span>Додати</span>
        </button>
      </header>

      {/* Main Content Workspace */}
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-6 md:pt-9 md:pb-16 lg:px-8">
        {/* In-App PWA Install Strip (only shown when browser signals installability or iOS) */}
        {showInstallBanner && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4DBD0] bg-white px-4 py-3 sm:px-5">
            <p className="text-sm text-[#2C3B33]">
              Встанови <strong className="font-semibold text-[#18251E]">Квітник</strong> на головний екран для швидкого доступу офлайн.
            </p>
            <div className="flex items-center gap-2">
              <PWAInstallButton variant="inline" />
              <button
                type="button"
                onClick={() => setDismissedInstallStrip(true)}
                aria-label="Приховати підказку встановлення"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#5B6B61] hover:bg-[#EEF1EB] hover:text-[#18251E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'today' && (
          <TodayView
            plants={plants}
            logs={logs}
            onCompleteCare={handleCompleteCare}
            onUndoCare={handleUndo}
            onOpenPlant={(plant) => setSelectedPlantId(plant.id)}
            onOpenAddPlant={handleOpenAddPlant}
          />
        )}

        {activeTab === 'plants' && (
          <PlantsView
            plants={plants}
            onOpenPlant={(plant) => setSelectedPlantId(plant.id)}
            onCompleteCare={handleCompleteCare}
            onOpenAddPlant={handleOpenAddPlant}
          />
        )}

        {activeTab === 'journal' && (
          <JournalView logs={logs} onDeleteLog={deleteLogEntry} />
        )}

        {activeTab === 'data' && (
          <DataView
            plants={plants}
            logs={logs}
            storageWarning={storageWarning}
            isAccessLockEnabled={Boolean(expectedAccessHash)}
            onLockApp={handleLockApp}
            onExportBackup={exportBackup}
            onApplyBackup={applyBackup}
            onResetStarter={resetStarterData}
            onClearAll={clearAllData}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Tab Bar (60px — total mobile sticky = 112px <= 15% cap) */}
      <nav
        aria-label="Мобільна навігація"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#E1E6DC] bg-white/95 backdrop-blur-md pb-safe md:hidden"
      >
        <div className="grid h-[60px] grid-cols-4 items-center">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors ${
                  isActive ? 'text-[#24573E]' : 'text-[#6A7870]'
                }`}
              >
                {renderMobileNavIcon(item.id, isActive)}
                <span className="text-[11px] font-medium leading-none tracking-tight whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Undo Completion Toast */}
      {undoToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-20 left-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-[#18251E] px-4 py-3 text-sm text-white shadow-lg md:right-6 md:bottom-6 md:left-auto"
        >
          <span className="truncate">{undoToast.message}</span>
          <button
            type="button"
            onClick={() => handleUndo(undoToast.log)}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg bg-white/15 px-3 text-xs font-medium text-white transition-colors hover:bg-white/25 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Скасувати</span>
          </button>
        </div>
      )}

      {/* Offline Connectivity Banner */}
      <OfflineIndicator />

      {/* Plant Detail Drawer / Modal */}
      {selectedPlant && (
        <PlantDetailSheet
          plant={selectedPlant}
          logs={logs}
          onClose={() => setSelectedPlantId(null)}
          onEdit={handleOpenEditPlant}
          onDelete={handleDeletePlant}
          onCompleteCare={handleCompleteCare}
        />
      )}

      {/* Plant Create / Edit Drawer / Modal */}
      {isFormOpen && (
        <PlantFormSheet
          initialPlant={editingPlant}
          onClose={() => {
            setIsFormOpen(false);
            setEditingPlant(null);
          }}
          onSave={handleSavePlant}
        />
      )}
    </div>
  );
}
