/** Keyless real-profile checks for the static QL home mark and native input isolation. */
import { mkdir, mkdtemp } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, type Browser, type Page } from 'playwright'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { launchWebScaffold, watchConsole, type WebScaffold } from './scaffold.ts'
import { ZH_BROWSER_LOCALE } from './support.ts'

const artifacts = fileURLToPath(new URL('../../../.artifacts/home-mark/', import.meta.url))

describe('official home mark in the default web profile', () => {
  let scaffold: WebScaffold
  let browser: Browser
  let page: Page
  let consoleState: ReturnType<typeof watchConsole>
  let captureDir: string

  beforeAll(async () => {
    await mkdir(artifacts, { recursive: true })
    captureDir = await mkdtemp(join(artifacts, 'run-'))
    scaffold = await launchWebScaffold({ firstUse: true })
    browser = await chromium.launch()
    page = await browser.newPage({ viewport: { width: 1440, height: 960 }, locale: ZH_BROWSER_LOCALE })
    consoleState = watchConsole(page)
    await page.goto(scaffold.authenticatedUrl)
    await page.locator('[data-ql-home-mark]').waitFor()
    await page.locator('[data-composer-input]').waitFor()
  }, 120_000)

  afterAll(async () => {
    try {
      await browser?.close()
    } finally {
      await scaffold?.close()
    }
  })

  it('rests a static 160 px mark centered in the home content', async () => {
    const mark = page.locator('[data-ql-home-mark]')
    expect(await mark.evaluate(node => getComputedStyle(node).pointerEvents)).toBe('none')
    expect(await mark.getAttribute('aria-hidden')).toBe('true')
    expect(await mark.evaluate(node => getComputedStyle(node).opacity)).toBe('0.18')
    expect(await mark.evaluate(node => node.getAnimations().length)).toBe(0)
    const box = await mark.boundingBox()
    expect(box).not.toBeNull()
    expect(box!.width).toBeCloseTo(160)
    expect(box!.height).toBeCloseTo(160)
    const surface = (await page.locator('[data-conversation-content]').boundingBox())!
    expect(box!.x + box!.width / 2).toBeGreaterThanOrEqual(surface.x)
    expect(box!.x + box!.width / 2).toBeLessThanOrEqual(surface.x + surface.width)
    expect(box!.y + box!.height / 2).toBeGreaterThanOrEqual(surface.y)
    expect(box!.y + box!.height / 2).toBeLessThanOrEqual(surface.y + surface.height)
    await page.screenshot({ path: `${captureDir}/idle.png` })
  })

  it('lets native draft editing pass through the mark', async () => {
    const surface = page.locator('[data-conversation-content]')
    const box = (await surface.boundingBox())!
    const card = (await page.locator('[data-composer-card]').boundingBox())!
    // The home above the input card: the mark paints beneath it, and a click at its edge still reaches the composer.
    const marginX = box.x + 12
    const marginY = card.y + card.height / 2
    expect(await page.evaluate(({ x, y }) =>
      document.elementFromPoint(x, y)?.closest('[data-composer-seat]') !== null,
    { x: marginX, y: marginY })).toBe(true)
    const input = page.locator('[data-composer-input]')
    const mark = page.locator('[data-ql-home-mark]')
    const idleBox = await mark.boundingBox()
    expect(idleBox).not.toBeNull()
    await input.fill('保留这个试用草稿')
    await input.click()
    // Observe several normal frames while focus stays in the composer: the static mark never moves.
    await page.waitForTimeout(300)
    expect(await mark.boundingBox()).toEqual(idleBox)
    expect(await input.innerText()).toBe('保留这个试用草稿')
    await input.press('ControlOrMeta+A')
    await input.press('Backspace')
  })

  it('paints the mark between the Conversation background and the home content', async () => {
    const order = await page.locator('[data-ql-home-mark]').evaluate((node) => {
      // The mark's negative z-index resolves in the nearest ancestor that establishes a stacking context. Walk up to
      // the document root and report the first one, which must be the home Conversation root that paints the background.
      const stacking = (element: Element): boolean => {
        const style = getComputedStyle(element)
        return style.isolation === 'isolate' || (style.zIndex !== 'auto' && style.position !== 'static')
          || style.transform !== 'none' || style.opacity !== '1' || style.filter !== 'none'
      }
      let context: Element | null = node.parentElement
      while (context !== null && context !== document.documentElement && !stacking(context)) context = context.parentElement
      if (context === null || context === document.documentElement) return { found: false }
      return {
        found: true,
        markZIndex: getComputedStyle(node).zIndex,
        conversationPhase: context.getAttribute('data-phase'),
        isolation: getComputedStyle(context).isolation,
        paintsBackground: getComputedStyle(context).backgroundColor !== 'rgba(0, 0, 0, 0)',
      }
    })
    expect(order).toEqual({
      found: true, markZIndex: '-1', conversationPhase: 'hero', isolation: 'isolate', paintsBackground: true,
    })
  })

  it('loads from the default composition without a separately enabled bundle', async () => {
    await page.reload()
    await page.locator('[data-ql-home-mark]').waitFor()
    const facts = await page.locator('[data-ql-home-mark]').evaluate((node: HTMLImageElement) => ({
      count: document.querySelectorAll('[data-ql-home-mark]').length,
      hiddenFromAssistiveTech: node.getAttribute('aria-hidden'),
      pointerEvents: getComputedStyle(node).pointerEvents,
      nativeComposer: document.querySelectorAll('[data-composer-seat]').length,
      imageLoaded: node.complete && node.naturalWidth > 0,
      scrollInChildrenOutlet: node.parentElement?.querySelector(
        ':scope > [data-slot-children="conversation.hero.frame"] > [data-conversation-scroll]',
      ) != null,
    }))
    expect(facts).toEqual({
      count: 1,
      hiddenFromAssistiveTech: 'true',
      imageLoaded: true,
      nativeComposer: 1,
      pointerEvents: 'none',
      scrollInChildrenOutlet: true,
    })
    expect(consoleState.pageErrors).toEqual([])
    expect(consoleState.warnings).toEqual([])
  })

  it('keeps the mark present in both themes and fits a narrow home', async () => {
    const settings = scaffold.ctx.get('settings')!
    const mark = page.locator('[data-ql-home-mark]')
    const markFacts = () => mark.evaluate((node: HTMLImageElement) => ({
      complete: node.complete,
      naturalWidth: node.naturalWidth,
      opacity: getComputedStyle(node).opacity,
    }))
    await settings.update('ui-theme', { preference: 'light' })
    await expect.poll(() => page.locator('body').getAttribute('data-ds-dark-theme')).toBeNull()
    await page.screenshot({ path: `${captureDir}/light.png` })
    try {
      await settings.update('ui-theme', { preference: 'dark' })
      await expect.poll(() => page.locator('body').getAttribute('data-ds-dark-theme')).toBe('')
      const darkFacts = await markFacts()
      expect(darkFacts.complete).toBe(true)
      expect(darkFacts.naturalWidth).toBeGreaterThan(0)
      expect(darkFacts.opacity).toBe('0.18')
      await page.screenshot({ path: `${captureDir}/dark.png` })
      await page.setViewportSize({ width: 390, height: 844 })
      const box = (await mark.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(390)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    } finally {
      await page.setViewportSize({ width: 1440, height: 960 })
      await settings.update('ui-theme', { preference: 'light' })
    }
  })
})
