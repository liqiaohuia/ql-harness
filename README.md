# QL Harness

<p align="center"><img src="apps/desktop/resources/icon.png" alt="QL Harness logo" width="120"></p>

English | [中文](README.zh.md)

QL Harness is a Windows desktop agent workbench maintained by our studio. It is a branded build of the open-source project [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness): **QL Harness is built on DeepSeek Harness (MIT)**, and keeps its everything-is-a-plugin architecture and plugin ecosystem.

QL Harness is distributed as an unsigned internal build and updates from a self-hosted feed. It is not an official DeepSeek product and carries no official endorsement.

## Developer preview

QL Harness is in _developer preview_ and iterating rapidly. **THERE WILL BE COMPATIBILITY-BREAKING CHANGES.**

Review the [safety notice](SAFETY.md) before running the project.

## Run

### Run from source

Prerequisites: `Node.js` (^24.22.3 or later) and `pnpm`. From a checkout of this repository:

```sh
pnpm install
pnpm run build
pnpm dsh web
```

`pnpm run build` prepares the repository artifacts. `pnpm dsh web` uses those built artifacts without rebuilding and starts the Web UI at `http://127.0.0.1:3080` by default. See [Web UI guide](docs/user/guide/index.md).

## Desktop build and install

Build the unsigned Windows x64 installer from a repository checkout:

```sh
pnpm --filter @deepseek-ai/dsh-desktop package:win:x64:unsigned
```

Packaging reads the following environment variables (no values are stored in this repository):

- `DSH_DESKTOP_APP_ID` — application identity, fixed to `com.ql.harness`.
- `DSH_DESKTOP_BUILD_VERSION` — published version: the upstream baseline plus a `-ql.n` suffix (for example `0.3.0-alpha.1-ql.1`).
- `DSH_DESKTOP_AUTO_UPDATE_ENV` — `test` for the internal feed.
- `DOWNLOAD_TEST_ORIGIN` — the self-hosted feed origin (public read).
- `DOWNLOAD_TEST_RELEASE_ID` — the 32-character release identifier for the feed layout.

The installer places the app under `%LOCALAPPDATA%\Programs\QL Harness` and registers the `qlh` URL protocol under the current user. QL Harness coexists with an official DeepSeek Harness installation: the install directory, single-instance lock, URL protocol, and registry owner keys differ, while the shared `~/.dsh` data home is used by both.

## Auto-update

Desktop builds check the self-hosted feed at `dsh-desk/<release id>/feeds/win-x64/` for a `stable.yml` manifest and versioned payloads. Publish a new build by uploading the installer, its blockmap, and `stable.yml` to the feed bucket. No mandatory-update policy is shipped with internal builds.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Development

Start with the [development guide](docs/development.md) and [architecture documentation](docs/architecture.md).

For agents, follow [AGENTS.md](AGENTS.md).

## Citation

QL Harness derives from the following project:

```bibtex
@misc{deepseek-harness2026,
  title={DeepSeek Harness: Everything is a Plugin},
  author={DeepSeek-AI},
  year={2026},
  publisher={GitHub},
  howpublished={\url{https://github.com/deepseek-ai/deepseek-harness}},
}
```

## License

[MIT](LICENSE)

The upstream DeepSeek Harness project is licensed under MIT; this fork retains its license file. Third-party dependencies and their licenses are disclosed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
