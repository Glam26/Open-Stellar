import { describe, it, expect, beforeEach, afterEach, vi } from "vitest"
import { NextRequest } from "next/server"
import { POST as registerPOST } from "./register/route"
import { GET as skillsGET } from "./route"
import { POST as invokePOST } from "./[id]/invoke/route"
import { resetSkillRegistryForTests, getSkill } from "@/lib/skill-registry"

describe("Skill Registration with Environment Variables", () => {
  const originalEnv = process.env

  beforeEach(() => {
    resetSkillRegistryForTests()
    process.env = { ...originalEnv }
  })

  afterEach(() => {
    process.env = originalEnv
    vi.restoreAllMocks()
  })

  it("should fail to register if required env is missing", async () => {
    const req = new NextRequest("http://localhost/api/skills/register", {
      method: "POST",
      body: JSON.stringify({
        id: "test-skill-1",
        name: "Test Skill",
        requiredEnv: ["MISSING_ENV_VAR_123"]
      })
    })

    const res = await registerPOST(req)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.ok).toBe(false)
    expect(json.error).toBe("missing_env")
    expect(json.missing).toContain("MISSING_ENV_VAR_123")
  })

  it("should succeed in registering if required env is present", async () => {
    process.env.EXISTING_ENV_VAR_123 = "secret"
    const req = new NextRequest("http://localhost/api/skills/register", {
      method: "POST",
      body: JSON.stringify({
        id: "test-skill-2",
        name: "Test Skill 2",
        requiredEnv: ["EXISTING_ENV_VAR_123"]
      })
    })

    const res = await registerPOST(req)
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.ok).toBe(true)
    expect(json.skill.id).toBe("test-skill-2")
  })

  it("should show envSatisfied: false when var was present at registration but removed later", async () => {
    process.env.TEST_API_KEY = "key123"
    
    // Register
    const regReq = new NextRequest("http://localhost/api/skills/register", {
      method: "POST",
      body: JSON.stringify({
        id: "test-skill-3",
        name: "Test Skill 3",
        requiredEnv: ["TEST_API_KEY"]
      })
    })
    await registerPOST(regReq)

    // Remove env var
    delete process.env.TEST_API_KEY

    // List skills
    const getReq = new NextRequest("http://localhost/api/skills")
    const getRes = await skillsGET(getReq)
    const getJson = await getRes.json()

    expect(getJson.ok).toBe(true)
    const skill = getJson.skills.find((s: any) => s.id === "test-skill-3")
    expect(skill).toBeDefined()
    expect(skill.envSatisfied).toBe(false)
  })

  it("should return 503 skill_config_unavailable when invoking a skill with envSatisfied: false", async () => {
    process.env.INVOKE_TEST_KEY = "key456"
    
    // Register
    const regReq = new NextRequest("http://localhost/api/skills/register", {
      method: "POST",
      body: JSON.stringify({
        id: "test-skill-4",
        name: "Test Skill 4",
        requiredEnv: ["INVOKE_TEST_KEY"]
      })
    })
    await registerPOST(regReq)

    // Remove env var
    delete process.env.INVOKE_TEST_KEY

    // Invoke skill
    const invReq = new NextRequest("http://localhost/api/skills/test-skill-4/invoke", {
      method: "POST"
    })
    // Simulate dynamic route params
    const invRes = await invokePOST(invReq, { params: { id: "test-skill-4" } })
    expect(invRes.status).toBe(503)
    
    const invJson = await invRes.json()
    expect(invJson.ok).toBe(false)
    expect(invJson.error).toBe("skill_config_unavailable")
  })
})
