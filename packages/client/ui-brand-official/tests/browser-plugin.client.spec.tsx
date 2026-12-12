// @vitest-environment jsdom
import { Context } from '@deepseek-ai/cordis'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { SlotRegistry } from '@deepseek-ai/dsh-client-ui-renderer/client'
import { apply, inject } from '../src/client/index.ts'
import { QLBrandMark, QLBrandName } from '../src/client/Brand.tsx'
import { QLHeroFrame } from '../src/client/HeroFrame.tsx'
import { apply as hostApply } from '../src/index.ts'

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const HOLES = [
  'sidebar.brand.mark',
  'sidebar.brand.name',
  'conversation.hero.frame',
  'conversation.hero.brand.mark',
] as const

async function bench(declare = true) {
  const ctx = new Context()
  await ctx.plugin(SlotRegistry).await()
  const slots = ctx.get('slots') as SlotRegistry
  const declareHoles = () => slots.register({
    name: 'root',
    children: Object.fromEntries(HOLES.map(name => [name, {
      kind: name === 'conversation.hero.frame' ? 'hoc' : 'single',
      scope: 'root',
    }])),
  } as never, () => null)
  const disposeHoles = declare ? declareHoles() : undefined
  return { ctx, slots, declareHoles, disposeHoles }
}

describe('ql browser-brand plugin', () => {
  it('keeps the host Loader entry inert', () => {
    expect(hostApply).not.toThrow()
  })

  it('declares only the slot registry', () => {
    expect(inject).toEqual(['slots'])
  })

  it('fills the brand slots in local builds without a profile gate', async () => {
    vi.stubEnv('DSH_CLIENT_BUILD_PROFILE', 'local')
    const subject = await bench()
    await subject.ctx.plugin({ inject: [...inject], apply }).await()
    for (const hole of HOLES) expect(subject.slots.entries(hole)).toHaveLength(1)
  })

  it('fills the brand slots when no profile is set', async () => {
    const subject = await bench()
    await subject.ctx.plugin({ inject: [...inject], apply }).await()
    for (const hole of HOLES) expect(subject.slots.entries(hole)).toHaveLength(1)
  })

  it('fills declarations before or after apply and removes every occupant on teardown', async () => {
    vi.stubEnv('DSH_CLIENT_BUILD_PROFILE', 'official')
    const before = await bench()
    const fiber = before.ctx.plugin({ inject: [...inject], apply })
    await fiber.await()
    for (const hole of HOLES) expect(before.slots.entries(hole)).toHaveLength(1)

    before.disposeHoles?.()
    for (const hole of HOLES) expect(before.slots.entries(hole)).toHaveLength(0)
    before.declareHoles()
    await Promise.resolve()
    for (const hole of HOLES) expect(before.slots.entries(hole)).toHaveLength(1)

    await fiber.dispose()
    for (const hole of HOLES) expect(before.slots.entries(hole)).toHaveLength(0)

    const after = await bench(false)
    await after.ctx.plugin({ inject: [...inject], apply }).await()
    for (const hole of HOLES) expect(after.slots.entries(hole)).toHaveLength(0)
    after.declareHoles()
    await Promise.resolve()
    for (const hole of HOLES) expect(after.slots.entries(hole)).toHaveLength(1)
  })

  it('registers the static frame and the hero mark as self-contained layers', async () => {
    vi.stubEnv('DSH_CLIENT_BUILD_PROFILE', 'official')
    const subject = await bench()
    const fiber = subject.ctx.plugin({ inject: [...inject], apply })
    try {
      await fiber.await()
      const [frame] = subject.slots.entries('conversation.hero.frame')
      expect(frame?.options.id).toBe('ql-hero-frame')
      expect(frame?.inject).toBeUndefined()
      const [mark] = subject.slots.entries('conversation.hero.brand.mark')
      expect(mark?.options.id).toBeUndefined()
    } finally {
      await fiber.dispose()
    }
  })

  it('renders the mark at each requested square edge and the name at its wordmark box', () => {
    const mark = render(<QLBrandMark size={34} />)
    expect(mark.container.querySelector('img')?.getAttribute('width')).toBe('34')
    mark.rerender(<QLBrandMark size={24} />)
    expect(mark.container.querySelector('img')?.getAttribute('width')).toBe('24')
    mark.unmount()

    const name = render(<QLBrandName />)
    const svg = name.container.querySelector('svg')
    expect(svg?.getAttribute('height')).toBe('24')
    expect(svg?.getAttribute('fill')).toBe('currentColor')
    name.unmount()
  })

  it('rests the static mark only on the blank home and keeps the wrapped content', () => {
    const frame = render(<QLHeroFrame hero={false}><div>content</div></QLHeroFrame>)
    expect(frame.container.querySelector('img')).toBeNull()
    expect(frame.container.textContent).toContain('content')
    frame.rerender(<QLHeroFrame hero><div>content</div></QLHeroFrame>)
    expect(frame.container.querySelector('img')).not.toBeNull()
    frame.unmount()
  })
})
