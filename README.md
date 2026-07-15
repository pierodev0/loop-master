# Loop Master

A YouTube A-B loop controller for practice and music learning. Browser extension built with WXT + Svelte 5.

## Stack

- **Framework**: [WXT](https://wxt.dev) — Next-gen web extension framework
- **UI**: [Svelte 5](https://svelte.dev) (runes: `$state`, `$derived`, `$props`)
- **Styling**: [Tailwind CSS](https://tailwindcss.com) 3 + [daisyUI](https://daisyui.com) 4
- **Language**: TypeScript
- **Package manager**: pnpm

## Project structure

```
src/
├── entrypoints/
│   ├── background.ts        # Extension background (service worker)
│   ├── content.ts           # Injected into YouTube, manages video state & looping
│   └── popup/
│       ├── App.svelte       # Popup root component
│       ├── main.ts          # Popup entry point
│       ├── index.html        # Popup HTML shell
│       └── app.css           # Global styles
└── lib/
    ├── components/
    │   ├── Timeline.svelte      # Visual timeline with markers A/B
    │   ├── MarkerCard.svelte    # Set/clear marker card
    │   ├── LoopButton.svelte    # Start/stop loop toggle
    │   ├── LoopControls.svelte  # Composes markers, timeline & loop controls
    │   ├── SpeedControls.svelte # Playback speed slider & presets
    │   ├── Library.svelte       # Saved loops library
    │   ├── SaveDialog.svelte    # Save loop dialog
    │   ├── Disconnected.svelte  # Shown when no YouTube tab is connected
    │   └── Header.svelte        # App header with status indicator
    ├── stores.svelte.ts     # Reactive store — popup <-> content IPC via Port
    └── types.ts             # Shared types (SavedLoop, messages)
```

## Architecture

The content script (`content.ts`) runs on YouTube watch pages and controls the `<video>` element — setting markers, toggling loop, seeking, and adjusting speed. It communicates with the popup via `browser.runtime.connect()` / `Port` messaging.

The popup (Svelte 5 app) connects to the content script of the active tab, renders the UI, and sends commands. Saved loops are persisted in `browser.storage.local` keyed by video ID.

## Commands

| Command | Description |
|---|---|
| `pnpm dev` | Start dev server (Chromium) |
| `pnpm dev:firefox` | Start dev server (Firefox) |
| `pnpm build` | Build for production (Chromium) |
| `pnpm build:firefox` | Build for production (Firefox) |
| `pnpm zip` | Package extension (Chromium) |
| `pnpm zip:firefox` | Package extension (Firefox) |
| `pnpm check` | Run `svelte-check` for type safety |
