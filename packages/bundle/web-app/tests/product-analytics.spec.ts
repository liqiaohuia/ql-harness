/** A10: the fork composes no product analytics consumer; the desktop telemetry exporter stays mounted but dormant. */
import { fileURLToPath } from 'node:url'
import { loadOverlayPatches } from '@deepseek-ai/dsh-app-boot'
import { expect, it } from 'vitest'

const rows = loadOverlayPatches('product-analytics', fileURLToPath(new URL('../cordis.patch.yml', import.meta.url)))
  .flatMap(patch => patch.insert ?? [])

it('mounts no product analytics consumer row in any profile', () => {
  expect(rows.some(row => row.id === 'product-analytics' || row.name === '@deepseek-ai/dsh-client-product-analytics')).toBe(false)
})

it('keeps the desktop-gated telemetry exporter row, which sends nothing while the consumer is unmounted', () => {
  const exporter = rows.find(row => row.id === 'desktop-product-telemetry')
  expect(exporter?.name).toBe('@deepseek-ai/dsh-host-product-telemetry-otel')
  expect(exporter?.disabled).toEqual({ __jsExpr: "ctx.get('profileContext')?.name !== 'desktop' && (ctx.get('profileContext')?.name !== 'web' || !ctx.get('profileContext')?.runtimeVersion)" })
})
