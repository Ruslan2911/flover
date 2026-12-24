import calatheaImg from '../assets/images/plant_calathea_medallion_1798103888148.jpg';
import ficusImg from '../assets/images/plant_ficus_lyrata_1798103884288.jpg';
import monsteraImg from '../assets/images/plant_monstera_deliciosa_1798103885096.jpg';
import sansevieriaImg from '../assets/images/plant_sansevieria_1798103887593.jpg';
import zamioculcasImg from '../assets/images/plant_zamioculcas_1798103885267.jpg';
import type {CareLogEntry, CareType, Plant} from '../types/plant';
import {addDays, toLocalDateKey} from '../utils/dates';

export interface PresetPhoto {
  id: string;
  label: string;
  url: string;
}

export const PRESET_PHOTOS: PresetPhoto[] = [
  {id: 'monstera', label: 'Монстера', url: monsteraImg},
  {id: 'ficus', label: 'Фікус Лірата', url: ficusImg},
  {id: 'zamioculcas', label: 'Заміокулькас', url: zamioculcasImg},
  {id: 'calathea', label: 'Калатея', url: calatheaImg},
  {id: 'sansevieria', label: 'Сансевієрія', url: sansevieriaImg},
];

export const CARE_TYPES: CareType[] = ['water', 'fertilize', 'mist'];

export interface CareMetaInfo {
  label: string;
  actionLabel: string;
  completedLabel: string;
  shortLabel: string;
  colorText: string;
  colorSurface: string;
  colorBorder: string;
  defaultInterval: number;
}

export const CARE_META: Record<CareType, CareMetaInfo> = {
  water: {
    label: 'Полив',
    actionLabel: 'Полити',
    completedLabel: 'Полив виконано',
    shortLabel: 'Полив',
    colorText: 'text-[#1C6E7D]',
    colorSurface: 'bg-[#E9F3F5]',
    colorBorder: 'border-[#C7DFE4]',
    defaultInterval: 7,
  },
  fertilize: {
    label: 'Підживлення',
    actionLabel: 'Підживити',
    completedLabel: 'Підживлення виконано',
    shortLabel: 'Добриво',
    colorText: 'text-[#8A6518]',
    colorSurface: 'bg-[#F7F1E3]',
    colorBorder: 'border-[#E6D6B3]',
    defaultInterval: 14,
  },
  mist: {
    label: 'Обприскування',
    actionLabel: 'Обприскати',
    completedLabel: 'Обприскування виконано',
    shortLabel: 'Обприск.',
    colorText: 'text-[#3B6B8C]',
    colorSurface: 'bg-[#EDF3F8]',
    colorBorder: 'border-[#CEDDE9]',
    defaultInterval: 3,
  },
};

export function createStarterData(): {plants: Plant[]; logs: CareLogEntry[]} {
  const today = toLocalDateKey();
  const nowIso = new Date().toISOString();

  const plants: Plant[] = [
    {
      id: 'plant-monstera',
      name: 'Монстера деліціоза',
      species: 'Monstera deliciosa',
      room: 'Вітальня',
      imageUrl: monsteraImg,
      notes: 'Розсіяне світло біля східного вікна. Поливати, коли верхні 3 см ґрунту підсохнуть.',
      createdAt: addDays(today, -40),
      schedules: {
        water: {enabled: true, intervalDays: 7, lastDoneAt: addDays(today, -7)}, // Due today
        fertilize: {enabled: true, intervalDays: 14, lastDoneAt: addDays(today, -12)}, // Due in 2 days
        mist: {enabled: true, intervalDays: 3, lastDoneAt: addDays(today, -2)}, // Due tomorrow
      },
    },
    {
      id: 'plant-calathea',
      name: 'Калатея Медальйон',
      species: 'Goeppertia veitchiana',
      room: 'Спальня',
      imageUrl: calatheaImg,
      notes: 'Любить м’яку відстояну воду та підвищену вологість повітря. Уникати протягів.',
      createdAt: addDays(today, -28),
      schedules: {
        water: {enabled: true, intervalDays: 4, lastDoneAt: addDays(today, -5)}, // Overdue by 1 day
        fertilize: {enabled: true, intervalDays: 21, lastDoneAt: addDays(today, -10)},
        mist: {enabled: true, intervalDays: 2, lastDoneAt: addDays(today, -2)}, // Due today
      },
    },
    {
      id: 'plant-ficus',
      name: 'Фікус Лірата',
      species: 'Ficus lyrata',
      room: 'Кабінет',
      imageUrl: ficusImg,
      notes: 'Протирати листя від пилу раз на два тижні. Не повертати різко відносно вікна.',
      createdAt: addDays(today, -65),
      schedules: {
        water: {enabled: true, intervalDays: 8, lastDoneAt: addDays(today, -6)}, // Due in 2 days
        fertilize: {enabled: true, intervalDays: 14, lastDoneAt: addDays(today, -14)}, // Due today
        mist: {enabled: true, intervalDays: 4, lastDoneAt: addDays(today, -3)}, // Due tomorrow
      },
    },
    {
      id: 'plant-zamioculcas',
      name: 'Заміокулькас',
      species: 'Zamioculcas zamiifolia',
      room: 'Передпокій',
      imageUrl: zamioculcasImg,
      notes: 'Посухостійка рослина. Краще недолити, ніж перелити; обприскування не потребує.',
      createdAt: addDays(today, -90),
      schedules: {
        water: {enabled: true, intervalDays: 14, lastDoneAt: addDays(today, -11)}, // Due in 3 days
        fertilize: {enabled: true, intervalDays: 30, lastDoneAt: addDays(today, -18)},
        mist: {enabled: false, intervalDays: 7, lastDoneAt: today},
      },
    },
  ];

  const yesterday = addDays(today, -1);
  const twoDaysAgo = addDays(today, -2);

  const logs: CareLogEntry[] = [
    {
      id: 'log-init-1',
      plantId: 'plant-calathea',
      plantName: 'Калатея Медальйон',
      careType: 'mist',
      completedAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
      completedDate: twoDaysAgo,
      previousLastDoneAt: addDays(today, -4),
    },
    {
      id: 'log-init-2',
      plantId: 'plant-monstera',
      plantName: 'Монстера деліціоза',
      careType: 'mist',
      completedAt: new Date(Date.now() - 46 * 3600 * 1000).toISOString(),
      completedDate: twoDaysAgo,
      previousLastDoneAt: addDays(today, -5),
    },
    {
      id: 'log-init-3',
      plantId: 'plant-ficus',
      plantName: 'Фікус Лірата',
      careType: 'water',
      completedAt: new Date(Date.now() - 26 * 3600 * 1000).toISOString(),
      completedDate: yesterday,
      previousLastDoneAt: addDays(today, -14),
    },
  ];

  // Keep timestamp valid reference
  void nowIso;

  return {plants, logs};
}
