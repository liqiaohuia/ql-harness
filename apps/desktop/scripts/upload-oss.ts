/** Publish a packaged win-x64 Desktop release to the self-hosted Aliyun OSS feed.
 *
 * Usage: `pnpm --filter @deepseek-ai/dsh-desktop run upload:oss:win:x64`
 *
 * Environment:
 * - `OSS_AK` / `OSS_SK`: Aliyun access key pair. Read from the process
 *   environment only (CI Secrets or the local shell); never written to files.
 * - `OSS_BUCKET` (default `ql-harness-feed`) and `OSS_REGION` (default
 *   `oss-cn-shenzhen`): feed location. The bucket must allow public reads.
 * - `DOWNLOAD_TEST_ORIGIN` / `DOWNLOAD_TEST_RELEASE_ID` / `DSH_DESKTOP_AUTO_UPDATE_ENV`:
 *   the same updater settings the package step consumed, so the published
 *   `stable.yml` points at the feed the app will actually query.
 *
 * Objects: `dsh-desk/<release id>/feeds/win-x64/` holding the NSIS installer,
 * its blockmap, and `stable.yml`. Payloads upload first and the channel
 * metadata last, so a reader never observes a manifest without its payload.
 */

import { createHash } from 'node:crypto'
import { stat } from 'node:fs/promises'
import OSS from 'ali-oss'
import { dump, load } from 'js-yaml'
import { resolveDesktopAutoUpdateConfig } from '@deepseek-ai/dsh-desktop-publisher/desktop-auto-update-environment.mjs'
import { validateDesktopUploadFiles } from './desktop-upload-plan.ts'

const TARGET = 'win-x64'
const DEFAULT_BUCKET = 'ql-harness-feed'
const DEFAULT_REGION = 'oss-cn-shenzhen'

/** Masked release settings for the OSS feed; the access key pair never appears. */
interface OssSettings {
  readonly bucket: string
  readonly region: string
  readonly accessKeyId: string
  readonly accessKeySecret: string
}

/**
 * Read the Aliyun settings without printing any of them.
 * @param env Process environment holding the settings.
 * @returns Bucket, region, and the key pair for the OSS client.
 */
function readOssSettings(env: NodeJS.ProcessEnv): OssSettings {
  const accessKeyId = env.OSS_AK?.trim()
  const accessKeySecret = env.OSS_SK?.trim()
  if (accessKeyId === undefined || accessKeyId === ''
    || accessKeySecret === undefined || accessKeySecret === '') {
    console.log('upload-oss: KEY_PRESENT=false (set OSS_AK and OSS_SK in the process environment)')
    throw new Error('upload-oss: OSS_AK and OSS_SK must be set to non-empty values')
  }
  return {
    bucket: env.OSS_BUCKET?.trim() || DEFAULT_BUCKET,
    region: env.OSS_REGION?.trim() || DEFAULT_REGION,
    accessKeyId,
    accessKeySecret,
  }
}

/**
 * Point every published file URL at the feed directory that receives the payload.
 * @param contents Channel metadata emitted against the binary prefix.
 * @param origin Public feed origin from the updater configuration.
 * @param binaryPrefix Binary object prefix referenced by the metadata.
 * @param feedPrefix Feed object prefix that receives every object.
 * @returns Metadata whose file URLs resolve inside the feed prefix.
 */
function retargetFeedContents(contents: string, origin: string, binaryPrefix: string, feedPrefix: string): string {
  const source = origin.endsWith('/') ? origin : `${origin}/`
  const metadata = load(contents)
  if (typeof metadata !== 'object' || metadata === null || !Array.isArray((metadata as Record<string, unknown>).files)) {
    throw new Error('upload-oss: channel metadata has no files list')
  }
  const files = (metadata as { files: Array<Record<string, unknown>> }).files
  for (const file of files) {
    for (const field of ['url', 'path'] as const) {
      const value = file[field]
      if (typeof value === 'string' && value.startsWith(`${source}${binaryPrefix}/`)) {
        file[field] = `${source}${feedPrefix}/${value.split('/').pop()}`
      }
    }
  }
  return dump(metadata)
}

/** One feed object: a local artifact path or an in-memory metadata body. */
interface FeedObject {
  readonly key: string
  readonly contentType: string
  readonly size: number
  readonly file?: string
  readonly body?: Buffer
}

/**
 * Upload one feed object and verify the stored size.
 * @param client OSS client bound to the feed bucket.
 * @param object Feed key, media type, local source, and verified byte count.
 */
async function putFeedObject(client: OSS, object: FeedObject): Promise<void> {
  const source: string | Buffer = object.file ?? object.body!
  await client.put(object.key, source, { mime: object.contentType })
  const probe = await client.head(object.key)
  const stored = Number(probe.headers['content-length'] ?? -1)
  if (stored !== object.size) {
    throw new Error(`upload-oss: stored ${object.key} is ${stored} bytes, expected ${object.size}`)
  }
  console.log(`upload-oss: UPLOAD_OK ${object.key} size=${object.size}`)
  console.log(`upload-oss: VERIFY_OK ${object.key} size=${stored}`)
}

/**
 * Verify and publish the packaged win-x64 release to the OSS feed.
 * @param env Process environment with updater and Aliyun settings.
 */
async function main(env: NodeJS.ProcessEnv): Promise<void> {
  const settings = readOssSettings(env)
  const update = resolveDesktopAutoUpdateConfig(env, 'win32', 'x64')
  if (update.environment !== 'test' || update.channel !== 'stable') {
    throw new Error('upload-oss: the OSS feed publishes the test stable win-x64 channel only')
  }
  const endpointOrigin = `https://${settings.bucket}.${settings.region}.aliyuncs.com`
  if (update.origin !== endpointOrigin) {
    console.log(`upload-oss: WARN DOWNLOAD_TEST_ORIGIN ${update.origin} differs from the feed endpoint ${endpointOrigin}`)
  }
  console.log(`upload-oss: CONFIG_LOADED=true BUCKET=${settings.bucket} REGION=${settings.region} KEY_PRESENT=true`)

  const plan = await validateDesktopUploadFiles(TARGET, { environment: env })
  const feedPrefix = update.keyPrefix
  const client = new OSS({
    region: settings.region,
    bucket: settings.bucket,
    accessKeyId: settings.accessKeyId,
    accessKeySecret: settings.accessKeySecret,
  })

  const channel = plan.artifacts.find(artifact => artifact.channelMetadata)
  if (channel === undefined) throw new Error('upload-oss: plan has no channel metadata')
  const objects: FeedObject[] = []
  for (const artifact of plan.artifacts.filter(entry => !entry.channelMetadata)) {
    objects.push({
      key: `${feedPrefix}/${artifact.filename}`,
      contentType: artifact.contentType,
      size: (await stat(artifact.path)).size,
      file: artifact.path,
    })
  }
  const manifestBody = Buffer.from(retargetFeedContents(channel.contents ?? '', update.origin, update.binaryKeyPrefix, feedPrefix), 'utf8')
  objects.push({ key: `${feedPrefix}/${channel.filename}`, contentType: 'application/yaml', size: manifestBody.byteLength, body: manifestBody })

  console.log(`upload-oss: PLAN_OK version=${plan.version} target=${plan.target} artifacts=${objects.length}`)
  for (const object of objects) {
    await putFeedObject(client, object)
  }
  const digest = createHash('sha256').update(manifestBody).digest('hex')
  console.log(`upload-oss: DONE feed=${update.publicUrl} stable.yml sha256=${digest}`)
}

try {
  await main(process.env)
}
catch (error) {
  const detail = error instanceof Error ? error.message : String(error)
  if (!detail.includes('OSS_AK') && !detail.includes('OSS_SK')) {
    console.log(`upload-oss: FAIL ${detail}`)
  }
  process.exitCode = 1
}
