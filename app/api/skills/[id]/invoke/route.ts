import { NextRequest, NextResponse } from "next/server"
import { getSkill } from "@/lib/skill-registry"

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = params.id
  const skill = getSkill(id)

  if (!skill) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 })
  }

  let envSatisfied = true
  if (skill.requiredEnv && Array.isArray(skill.requiredEnv)) {
    for (const key of skill.requiredEnv) {
      if (process.env[key] === undefined) {
        envSatisfied = false
        break
      }
    }
  }

  if (!envSatisfied) {
    return NextResponse.json(
      { ok: false, error: "skill_config_unavailable" },
      { status: 503 }
    )
  }

  // Normally it would invoke the skill here
  return NextResponse.json({ ok: true, result: "invoked" }, { status: 200 })
}
