/** Partial ambient declaration for the `ali-oss` client surface the dev-only
 * `upload-oss.ts` script uses: constructor, `put`, and `head`. The package ships
 * no type declarations; this narrow surface keeps the script typed without
 * pulling a third-party type package into the repository. */
declare module 'ali-oss' {
  /** Stored-object metadata returned by `head`. */
  export interface HeadResult {
    readonly headers: Record<string, string>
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
  }
}
