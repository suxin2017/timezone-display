import { useEffect, useMemo, useState } from 'react'
import './App.css'
import {
  CACHE_VERSION,
  STORAGE_KEYS,
  capList,
  safeRead,
  safeWrite,
  type CachedOptions,
  type QuickHistoryRecord,
  type SnapshotRecord,
} from './lib/storage'
import {
  convertUtcToZones,
  findZoneLabel,
  listZones,
  nowInputValue,
  zonedInputToUtcMs,
} from './lib/timezone'

function App() {
  const zones = useMemo(() => listZones(), [])

  const cachedOptions = safeRead<CachedOptions | null>(STORAGE_KEYS.options, null)

  const [sourceZone, setSourceZone] = useState<string>(
    cachedOptions?.sourceZone ?? 'Asia/Shanghai',
  )
  const [targetZones, setTargetZones] = useState<string[]>(
    cachedOptions?.targetZones?.length
      ? cachedOptions.targetZones
      : ['Asia/Tokyo','Europe/Rome', 'Europe/London', 'America/New_York'],
  )
  const [inputValue, setInputValue] = useState<string>(nowInputValue())
  const [searchText, setSearchText] = useState<string>(cachedOptions?.searchText ?? '')
  const [hourCycle, setHourCycle] = useState<'h23' | 'h12'>(cachedOptions?.hourCycle ?? 'h23')
  const historyLimit = cachedOptions?.historyLimit ?? 50
  const [usDefault] = useState<string>(
    cachedOptions?.usDefault ?? 'America/New_York',
  )
  const [quickHistory, setQuickHistory] = useState<QuickHistoryRecord[]>(
    safeRead<QuickHistoryRecord[]>(STORAGE_KEYS.quickHistory, []),
  )
  const [snapshots, setSnapshots] = useState<SnapshotRecord[]>(
    safeRead<SnapshotRecord[]>(STORAGE_KEYS.snapshots, []),
  )
  const [errorText, setErrorText] = useState<string>('')

  const quickZones = useMemo(
    () => [
      'Asia/Tokyo',
      'Europe/Rome',
      'Europe/London',
      usDefault,
      'America/Chicago',
      'America/Los_Angeles',
    ],
    [usDefault],
  )


  const conversionItems = useMemo(() => {
    try {
      const utcMs = zonedInputToUtcMs(inputValue, sourceZone)
      setErrorText('')
      return convertUtcToZones(utcMs, targetZones, hourCycle)
    } catch {
      setErrorText('时间输入无效，请重新选择时间。')
      return []
    }
  }, [hourCycle, inputValue, sourceZone, targetZones])

  useEffect(() => {
    safeWrite<CachedOptions>(STORAGE_KEYS.options, {
      version: CACHE_VERSION,
      sourceZone,
      targetZones,
      searchText,
      hourCycle,
      historyLimit,
      usDefault,
    })
  }, [historyLimit, hourCycle, searchText, sourceZone, targetZones, usDefault])

  useEffect(() => {
    safeWrite(STORAGE_KEYS.zoneList, zones.map((zone) => zone.id))
  }, [zones])

  useEffect(() => {
    safeWrite(STORAGE_KEYS.quickHistory, capList(quickHistory, historyLimit))
  }, [historyLimit, quickHistory])

  useEffect(() => {
    safeWrite(STORAGE_KEYS.snapshots, capList(snapshots, historyLimit))
  }, [historyLimit, snapshots])

  const isZoneActive = (zoneId: string) => targetZones.includes(zoneId)

  const toggleTargetZone = (zoneId: string) => {
    setTargetZones((prev) => {
      if (prev.includes(zoneId)) {
        return prev.filter((id) => id !== zoneId)
      }
      return [...prev, zoneId]
    })
  }

  const saveQuickHistory = () => {
    if (!conversionItems.length) {
      return
    }

    const first = conversionItems[0]
    const item: QuickHistoryRecord = {
      id: `${Date.now()}-q`,
      createdAt: new Date().toISOString(),
      sourceZone,
      targetZone: first.zone,
      inputValue,
      resultLabel: `${first.dateLabel} ${first.timeLabel} (${first.offsetLabel})`,
    }

    setQuickHistory((prev) => capList([item, ...prev], historyLimit))
  }

  const saveSnapshot = () => {
    if (!conversionItems.length) {
      return
    }

    const item: SnapshotRecord = {
      id: `${Date.now()}-s`,
      createdAt: new Date().toISOString(),
      sourceZone,
      targetZones,
      inputValue,
      searchText,
      hourCycle,
      items: conversionItems.map((row) => ({
        zone: row.zone,
        label: row.label,
        dateLabel: row.dateLabel,
        timeLabel: row.timeLabel,
        offsetLabel: row.offsetLabel,
      })),
    }

    setSnapshots((prev) => capList([item, ...prev], historyLimit))
  }

  const reuseQuick = (item: QuickHistoryRecord) => {
    setSourceZone(item.sourceZone)
    setTargetZones([item.targetZone])
    setInputValue(item.inputValue)
  }

  const reuseSnapshot = (item: SnapshotRecord) => {
    setSourceZone(item.sourceZone)
    setTargetZones(item.targetZones)
    setInputValue(item.inputValue)
    setSearchText(item.searchText)
    setHourCycle(item.hourCycle)
  }

  const removeQuick = (id: string) => {
    setQuickHistory((prev) => prev.filter((row) => row.id !== id))
  }

  const removeSnapshot = (id: string) => {
    setSnapshots((prev) => prev.filter((row) => row.id !== id))
  }

  return (
    <main className="page">
      <section className="panel hero-panel">
        <p className="eyebrow">One page / Mobile first</p>
        <h1>时区转化</h1>
        <p className="subtitle">支持日本、罗马、美国、英国，选项缓存与历史记录同页完成。</p>

        <div className="quick-list">
          {quickZones.map((zone) => (
            <button
              key={zone}
              className={`chip ${isZoneActive(zone) ? 'chip-active' : ''}`}
              type="button"
              onClick={() => toggleTargetZone(zone)}
            >
              {findZoneLabel(zone)}
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>转换区</h2>
        <div className="field-grid">
          <label className="field">
            <span>源时区</span>
            <select value={sourceZone} onChange={(event) => setSourceZone(event.target.value)}>
              {zones.map((zone) => (
                <option value={zone.id} key={zone.id}>
                  {zone.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>时间</span>
            <input
              type="datetime-local"
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
            />
          </label>
        </div>

        <div className="action-row">
          <button type="button" className="btn strong" onClick={saveQuickHistory}>
            保存最近转换
          </button>
          <button type="button" className="btn" onClick={saveSnapshot}>
            保存完整快照
          </button>
        </div>

        {errorText ? <p className="error">{errorText}</p> : null}

        <div className="result-list">
          {conversionItems.map((item) => (
            <article className="result-card" key={item.zone}>
              <p className="zone-name">{item.label}</p>
              <p className="zone-time">{item.timeLabel}</p>
              <p className="zone-date">{item.dateLabel}</p>
              <p className="zone-offset">{item.offsetLabel}</p>
            </article>
          ))}
          {!conversionItems.length ? <p className="empty">请先修正输入时间或添加目标时区。</p> : null}
        </div>
      </section>

      <section className="panel">
        <h2>历史记录</h2>

        <div className="history-head">
          <button type="button" className="btn" onClick={() => setQuickHistory([])}>
            清空最近转换
          </button>
          <button type="button" className="btn" onClick={() => setSnapshots([])}>
            清空完整快照
          </button>
        </div>

        <h3>最近转换</h3>
        <div className="history-list">
          {quickHistory.map((item) => (
            <article key={item.id} className="history-card">
              <p>
                {findZoneLabel(item.sourceZone)} → {findZoneLabel(item.targetZone)}
              </p>
              <p>{item.resultLabel}</p>
              <div className="history-actions">
                <button type="button" className="btn" onClick={() => reuseQuick(item)}>
                  复用
                </button>
                <button type="button" className="btn" onClick={() => removeQuick(item.id)}>
                  删除
                </button>
              </div>
            </article>
          ))}
          {!quickHistory.length ? <p className="empty">暂无最近转换记录。</p> : null}
        </div>

        <h3>完整快照</h3>
        <div className="history-list">
          {snapshots.map((item) => (
            <article key={item.id} className="history-card">
              <p>
                源时区：{findZoneLabel(item.sourceZone)} | 目标数量：{item.targetZones.length}
              </p>
              <p>时间：{item.inputValue}</p>
              <div className="history-actions">
                <button type="button" className="btn" onClick={() => reuseSnapshot(item)}>
                  复用快照
                </button>
                <button type="button" className="btn" onClick={() => removeSnapshot(item.id)}>
                  删除
                </button>
              </div>
            </article>
          ))}
          {!snapshots.length ? <p className="empty">暂无完整快照。</p> : null}
        </div>
      </section>


    </main>
  )
}

export default App
