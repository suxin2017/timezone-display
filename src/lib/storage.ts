export const CACHE_VERSION = 1

export const STORAGE_KEYS = {
  options: 'tz-display-options-v1',
  quickHistory: 'tz-display-quick-history-v1',
  snapshots: 'tz-display-snapshots-v1',
  zoneList: 'tz-display-zones-v1',
} as const

export type CachedOptions = {
  version: number
  sourceZone: string
  targetZones: string[]
  searchText: string
  hourCycle: 'h23' | 'h12'
  historyLimit: number
  usDefault: string
}

export type QuickHistoryRecord = {
  id: string
  createdAt: string
  sourceZone: string
  targetZone: string
  inputValue: string
  resultLabel: string
}

export type SnapshotRecord = {
  id: string
  createdAt: string
  sourceZone: string
  targetZones: string[]
  inputValue: string
  searchText: string
  hourCycle: 'h23' | 'h12'
  items: Array<{
    zone: string
    label: string
    dateLabel: string
    timeLabel: string
    offsetLabel: string
  }>
}

export function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) {
      return fallback
    }
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function safeWrite<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function capList<T>(list: T[], limit: number): T[] {
  if (list.length <= limit) {
    return list
  }
  return list.slice(0, limit)
}
