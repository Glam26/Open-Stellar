import { NextRequest, NextResponse } from "next/server"
import { listSkills } from "@/lib/skill-registry"

export async function GET(req: NextRequest) {
  const skills = listSkills()
  const result = skills.map(skill => {
    let envSatisfied = true
    if (skill.requiredEnv && Array.isArray(skill.requiredEnv)) {
      for (const key of skill.requiredEnv) {
        if (process.env[key] === undefined) {
          envSatisfied = false
          break
        }
      }
    }
    return {
      ...skill,
      envSatisfied,
    }
  })

  // Optional: filter by envSatisfied query param
  const url = new URL(req.url)
  const envSatisfiedParam = url.searchParams.get("envSatisfied")
  
  let filtered = result
  if (envSatisfiedParam === "true") {
    filtered = result.filter(s => s.envSatisfied === true)
  } else if (envSatisfiedParam === "false") {
    filtered = result.filter(s => s.envSatisfied === false)
  }

  return NextResponse.json({ ok: true, skills: filtered }, { status: 200 })
}
