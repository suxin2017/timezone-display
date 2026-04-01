import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import 'dayjs/locale/zh-cn'

dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.extend(customParseFormat)
dayjs.locale('zh-cn')

export type SupportedZone = {
  id: string
  label: string
  region: 'jp' | 'it' | 'us' | 'uk' | 'other'
}

export type ConversionResult = {
  zone: string
  label: string
  iso: string
  dateLabel: string
  timeLabel: string
  offsetLabel: string
}

const SUPPORTED_ZONES: SupportedZone[] = [
  { id: 'Asia/Tokyo', label: '日本 - 东京', region: 'jp' },
  { id: 'Europe/Rome', label: '意大利 - 罗马', region: 'it' },
  { id: 'Europe/London', label: '英国 - 伦敦', region: 'uk' },
  { id: 'America/New_York', label: '美国 - 纽约 (东部)', region: 'us' },
  { id: 'America/Chicago', label: '美国 - 芝加哥 (中部)', region: 'us' },
  { id: 'America/Denver', label: '美国 - 丹佛 (山地)', region: 'us' },
  { id: 'America/Los_Angeles', label: '美国 - 洛杉矶 (太平洋)', region: 'us' },
  { id: 'Asia/Shanghai', label: '中国 - 上海', region: 'other' },
  { id: 'Asia/Singapore', label: '新加坡', region: 'other' },
  { id: 'Asia/Dubai', label: '阿联酋 - 迪拜', region: 'other' },
  { id: 'Europe/Berlin', label: '德国 - 柏林', region: 'other' },
  { id: 'Europe/Paris', label: '法国 - 巴黎', region: 'other' },
  { id: 'Australia/Sydney', label: '澳大利亚 - 悉尼', region: 'other' },
]

const INPUT_FORMAT = 'YYYY-MM-DDTHH:mm'

export function listZones() {
  return SUPPORTED_ZONES
}

export function nowInputValue() {
  return dayjs().format(INPUT_FORMAT)
}

export function zonedInputToUtcMs(inputValue: string, zone: string): number {
  const parsed = dayjs.tz(inputValue, INPUT_FORMAT, zone)
  if (!parsed.isValid()) {
    throw new Error('无效时间输入')
  }
  return parsed.valueOf()
}

export function convertUtcToZones(
  utcMs: number,
  zones: string[],
  hourCycle: 'h23' | 'h12',
): ConversionResult[] {
  return zones.map((zone) => {
    const dt = dayjs(utcMs).tz(zone)
    const baseLabel = SUPPORTED_ZONES.find((item) => item.id === zone)?.label ?? zone
    const offsetStr = dt.format('Z')
    const label = `${baseLabel} ${offsetStr}`

    return {
      zone,
      label,
      iso: dt.toISOString(),
      dateLabel: dt.format('YYYY/MM/DD dddd'),
      timeLabel: hourCycle === 'h12' ? dt.format('hh:mm:ss A') : dt.format('HH:mm:ss'),
      offsetLabel: `UTC${offsetStr}`,
    }
  })
}

export function findZoneLabel(zone: string): string {
  return SUPPORTED_ZONES.find((item) => item.id === zone)?.label ?? zone
}
