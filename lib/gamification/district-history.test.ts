import { describe, it, expect, beforeEach } from "vitest"
import {
  recordDistrictUnlock,
  getAgentUnlockHistory,
  resetDistrictUnlockDb,
} from "./district-history"
import { awardXP, resetAgentXpDb } from "./xp"

describe("District Unlock History", () => {
  beforeEach(() => {
    resetDistrictUnlockDb()
    resetAgentXpDb()
  })

  it("records a single unlock with current XP", () => {
    // Setup XP
    awardXP("bot-1", 1200, "task.completed")
    
    recordDistrictUnlock("bot-1", "district-3", "2026-06-26T10:00:00Z")
    
    const history = getAgentUnlockHistory("bot-1")
    expect(history).toHaveLength(1)
    expect(history[0]).toEqual({
      agentId: "bot-1",
      districtId: "district-3",
      unlockedAt: "2026-06-26T10:00:00Z",
      xpAtUnlock: 1200,
    })
  })

  it("records multiple districts and returns them sorted newest-first", () => {
    awardXP("bot-2", 500, "task.completed")
    recordDistrictUnlock("bot-2", "district-1", "2026-06-26T10:00:00Z")
    
    awardXP("bot-2", 300, "task.completed") // Total 800
    recordDistrictUnlock("bot-2", "district-2", "2026-06-26T11:00:00Z")
    
    const history = getAgentUnlockHistory("bot-2")
    expect(history).toHaveLength(2)
    
    // Newest first means district-2 should be first
    expect(history[0].districtId).toBe("district-2")
    expect(history[0].xpAtUnlock).toBe(800)
    
    expect(history[1].districtId).toBe("district-1")
    expect(history[1].xpAtUnlock).toBe(500)
  })

  it("deduplicates multiple unlocks of the same district, keeping the earliest", () => {
    awardXP("bot-3", 100, "task.completed")
    recordDistrictUnlock("bot-3", "district-1", "2026-06-26T10:00:00Z") // Earliest
    
    awardXP("bot-3", 500, "task.completed")
    recordDistrictUnlock("bot-3", "district-1", "2026-06-26T12:00:00Z") // Later, should be ignored
    
    const history = getAgentUnlockHistory("bot-3")
    expect(history).toHaveLength(1)
    expect(history[0].unlockedAt).toBe("2026-06-26T10:00:00Z")
    expect(history[0].xpAtUnlock).toBe(100)
  })

  it("returns empty array for agent with no unlocks", () => {
    const history = getAgentUnlockHistory("bot-4")
    expect(history).toEqual([])
  })
})
