---
description: "QL Harness sidebar branding and the static home hero mark."
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-brand-official

English | [中文](README.zh.md)

## Summary

This package gives every client build the QL Harness sidebar identity — the square mark and the name wordmark — and the home hero mark. On the blank home it rests the static mark below the Conversation content as a faint background layer. The shipped Web and Desktop compositions load it by default. The package owns only the mark image and the baked wordmark paths and adds no model requests.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

The shipped Web and Desktop compositions already mount this plugin. No extra installation or enablement is needed.

### Identity across profiles

The occupants register in every build profile: an `official` client build and a `local` one both show the QL mark and name in the sidebar and the QL mark in the home hero, so the shell fallbacks stay unreachable in this product. The plugin still loads and validates in both cases; the artwork identity is not configurable.

### Home mark

The blank home shows the QL mark twice: at 34 pixels before the hero headline through the `conversation.hero.brand.mark` slot, and as a static layer centered below the home content while `hero` is true. The layer takes neither focus nor pointer events; leaving the blank home unmounts it.

The artwork values are fixed and the row takes no configuration. This is built-in presentation, without a separately installed bundle or Plugins-page toggle.

### Replacing the brand

A deployment with its own identity leaves this package out and composes another package that occupies the same four slots. Occupying a slot is the only composition route; the artwork identity is not configurable.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

The four occupants install as one declaration-aware registration set: nested `ctx.slots.inject()` calls wait on the sidebar and conversation declarations, so the set works whether this row activates before or after a declarer, withdraws every occupant when a declaration collapses, and leaves no partial brand mix during HMR. The `conversation.hero.frame` layer renders the static mark at negative `z-index` only while `hero` is true, which the frame contract places above the Conversation background and below all Conversation content; with `hero` false it renders its children unmodified. The mark is the package's [`ql-mark.png`](src/client/assets/ql-mark.png) image, loaded through the plugin asset route; the name is a baked SVG wordmark whose path takes the host's `currentColor`. The wordmark is artwork, not text: the slot owners carry no locale seat, so no copy crosses this boundary. The browser half is [`src/client/index.ts`](src/client/index.ts); the node half is an empty Loader seat. The browser title is a build-environment concern (`DSH_CLIENT_TITLE`), outside the slot system.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

Read these pages when the brand surface is not enough. They move from the slots this package occupies to the shell that renders them.

- [ui-sidebar](../ui-sidebar/README.md) — declares `sidebar.brand.mark` and `sidebar.brand.name` and renders their fallbacks.
- [ui-conversation](../ui-conversation/README.md) — declares `conversation.hero.brand.mark` in the hero and the `conversation.hero.frame` layer this package occupies.
- [Web client architecture](../../../docs/subsystems/web-client.md) — how browser plugin rows load and register slots.

-----

<a id="model-experience"></a>
## Model Experience

None, as the package contributes browser presentation only; nothing here reaches a model request.

#### KV Cache effect

None; this package neither assembles nor sends a provider request.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>


These limits define how brand presentation is supplied. They are current package constraints, not a brand-design comparison or a task backlog.

- **One occupant set** — alternative presentation belongs in another Cordis package occupying the same slots.
- **The browser title is independent** — `DSH_CLIENT_TITLE` selects title text at build time rather than through a UI slot.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
