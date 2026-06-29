import { subscribeToSystemEvents, type PublishedSystemEvent } from "@/lib/events/system-events"
import { getAgentXP } from "@/lib/gamification/xp"

export interface DistrictUnlockEvent {
  agentId: string
  districtId: string
  unlockedAt: string
  xpAtUnlock: number
}

const globalHistory = globalThis as typeof globalThis & {
  __openStellarDistrictUnlockDb__?: Map<string, DistrictUnlockEvent[]>
}

const unlockDb: Map<string, DistrictUnlockEvent[]> = globalHistory.__openStellarDistrictUnlockDb__ ?? new Map()
if (!globalHistory.__openStellarDistrictUnlockDb__) {
  globalHistory.__openStellarDistrictUnlockDb__ = unlockDb
}

export function resetDistrictUnlockDb(): void {
  unlockDb.clear()
}

export function recordDistrictUnlock(agentId: string, districtId: string, occurredAt: string): void {
  const currentLog = unlockDb.get(agentId) ?? []
  
  const existing = currentLog.find((e) => e.districtId === districtId)
  if (existing) {
    return
  }

  const { xp } = getAgentXP(agentId)
  const newEvent: DistrictUnlockEvent = {
    agentId,
    districtId,
    unlockedAt: occurredAt,
    xpAtUnlock: xp,
  }

  currentLog.push(newEvent)
  unlockDb.set(agentId, currentLog)
}

export function getAgentUnlockHistory(agentId: string): DistrictUnlockEvent[] {
  const log = unlockDb.get(agentId) ?? []
  return [...log].sort((a, b) => new Date(b.unlockedAt).getTime() - new Date(a.unlockedAt).getTime())
}

subscribeToSystemEvents((event: PublishedSystemEvent) => {
  if (event.type === "district.unlocked") {
    // Handle both districtId or district object
    const districtId = event.districtId || (event as any).district?.id
    if (event.agentId && districtId) {
      recordDistrictUnlock(event.agentId, districtId, event.occurredAt)
    }
  }
})
