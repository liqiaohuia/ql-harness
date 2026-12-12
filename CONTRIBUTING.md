# Contributing

English | [中文](CONTRIBUTING.zh.md)

QL Harness is an internal fork of [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (MIT), maintained by the studio. Development happens internally: external pull requests are not accepted, and upstream changes are pulled in as baseline upgrades against the pinned upstream commit.

## Working in this repository

- Read [AGENTS.md](AGENTS.md), [docs/architecture.md](docs/architecture.md), and the [development guide](docs/development.md) before changing code.
- Keep the brand boundaries intact: the desktop product is "QL Harness" (application id `com.ql.harness`, protocol `qlh`), while the npm scope `@deepseek-ai/*`, the `dsh` CLI, and the `~/.dsh` data home stay unchanged so the fork remains mergeable with upstream.
- Keep the attribution line in [README.md](README.md): QL Harness is built on DeepSeek Harness (MIT).

## Checks

Run the following before committing; they mirror the upstream gates:

```sh
pnpm run build        # build:artifacts + build:check
pnpm run typecheck
pnpm run lint
pnpm run test
pnpm run verify-client-ui-i18n
```

Documentation changes also need the pairing and wrap checks:

```sh
pnpm run verify-translation-pairing --write <file.md>
pnpm run verify-md-wrap <file.md>
```

Bilingual docs are edited as pairs (`*.md` / `*.zh.md`); the `.i18n.yaml` pairing records are re-recorded with `verify-translation-pairing --write`.

## Release flow

Internal desktop releases are built from this repository with `DSH_DESKTOP_BUILD_VERSION` set to the upstream version plus a `-ql.n` suffix, packaged unsigned, and published to the self-hosted feed (`dsh-desk/<release id>/feeds/win-x64/`). See the [README](README.md).
