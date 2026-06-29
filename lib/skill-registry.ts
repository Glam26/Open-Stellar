export interface SkillManifest {
  id: string
  name?: string
  description?: string
  requiredEnv?: string[]
}

interface SkillRegistryState {
  skills: Map<string, SkillManifest>
}

const globalState = globalThis as typeof globalThis & {
  __openStellarSkillRegistry__?: SkillRegistryState
}

const registry: SkillRegistryState = globalState.__openStellarSkillRegistry__ ?? {
  skills: new Map(),
}

if (!globalState.__openStellarSkillRegistry__) {
  globalState.__openStellarSkillRegistry__ = registry
}

export function registerSkill(input: any): SkillManifest {
  if (!input || typeof input !== "object") {
    throw new Error("skill manifest must be an object")
  }
  
  const id = input.id
  if (typeof id !== "string" || id.trim().length === 0) {
    throw new Error("skill id must be a non-empty string")
  }

  let requiredEnv: string[] | undefined = undefined
  if (input.requiredEnv !== undefined) {
    if (!Array.isArray(input.requiredEnv)) {
      throw new Error("requiredEnv must be an array of strings")
    }
    requiredEnv = input.requiredEnv.map((v: any) => String(v))
  }

  const skill: SkillManifest = {
    ...input,
    id,
    requiredEnv,
  }

  registry.skills.set(id, skill)
  return skill
}

export function getSkill(id: string): SkillManifest | null {
  return registry.skills.get(id) ?? null
}

export function listSkills(): SkillManifest[] {
  return Array.from(registry.skills.values())
}

export function resetSkillRegistryForTests(): void {
  registry.skills.clear()
}
