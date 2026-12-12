/** Partial ambient declaration for the `ali-oss` client surface the dev-only
 * `upload-oss.ts` and `oss-connectivity-probe.ts` scripts use: constructor,
 * `put`, `head`, `getBucketInfo`, and `delete`. The package ships no type
 * declarations; this narrow surface keeps the scripts typed without pulling a
 * third-party type package into the repository. */
declare module 'ali-oss' {
  /** Raw HTTP response carried by the client for object operations. */
  export interface HttpResponse {
    readonly status: number
    readonly headers: Record<string, string>
  }
  /** Stored-object metadata returned by `head`. */
  export interface HeadResult {
    readonly meta: Record<string, unknown> | null
    readonly res: HttpResponse
    readonly status: number
  }
  /** Bucket metadata returned by `getBucketInfo`. */
  export interface BucketInfo {
    readonly bucket: { readonly Location?: string }
  }
  export default class OSS {
    constructor(options: {
      readonly region: string
      readonly bucket: string
      readonly accessKeyId: string
      readonly accessKeySecret: string
    })
    put(name: string, file: string | Buffer, options?: { readonly mime?: string }): Promise<unknown>
    head(name: string): Promise<HeadResult>
    getBucketInfo(): Promise<BucketInfo>
    delete(name: string): Promise<unknown>
  }
}
