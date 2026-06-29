import { NextRequest, NextResponse } from "next/server"
import { getAgentUnlockHistory } from "@/lib/gamification/district-history"

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const agentId = params.id
  
  if (!agentId) {
    return NextResponse.json({ error: "Missing agent ID" }, { status: 400 })
  }

  const unlocks = getAgentUnlockHistory(agentId)

  return NextResponse.json({
    agentId,
    unlocks
  })
}
