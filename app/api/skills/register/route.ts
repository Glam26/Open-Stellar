import { NextRequest, NextResponse } from "next/server"
import { registerSkill } from "@/lib/skill-registry"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { requiredEnv } = body

    if (requiredEnv && Array.isArray(requiredEnv)) {
      const missing: string[] = []
      for (const key of requiredEnv) {
        if (process.env[key] === undefined) {
          missing.push(String(key))
        }
      }
      if (missing.length > 0) {
        return NextResponse.json({ ok: false, error: "missing_env", missing }, { status: 400 })
      }
    }

    const skill = registerSkill(body)
    return NextResponse.json({ ok: true, skill }, { status: 200 })
  } catch (error: any) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 })
  }
}
