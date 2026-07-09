<p align="center">
  <img src="public/logo.svg" alt="Inkora" width="240" />
</p>

# Inkora

A rich text editing and data visualization toolkit for React.

![Inkora Editor — light theme](docs/screenshot-light.png)

<details>
<summary>Dark theme</summary>

![Inkora Editor — dark theme](docs/screenshot-dark.png)

</details>

Inkora bundles a ProseMirror-based rich text editor, a set of D3-powered chart components, and drag-and-drop list utilities into a single, self-contained component library. Icons, logos, and map data are served locally; the only external resource is the Inter typeface, loaded from the Google Fonts API (with a system font stack as fallback if it is unreachable).

## Components

**Editor**

- `ProseMirrorEditor` — the rich text editing surface
- `Toolbar` — formatting toolbar (typography, alignment, color, links, images, lists, variables, mentions)
- `ProseProvider` — context provider wiring the editor and toolbar together

**Charts** (D3)

- `AreaChart`, `BarChart`, `BubbleChart`, `LineChart`, `PieChart`, `StackedBarChart`
- `GeoMap` — world choropleth / pinned map (GeoJSON bundled locally)
- `Tooltip` — shared chart tooltip

**Lists**

- `DraggableList`, `ListItem` — drag-to-reorder lists

## Getting started

```bash
npm install

# run the demo app
npm run dev

# build the library (outputs to dist/)
npm run build

# build the demo bundle
npm run build-vite
```

## Usage

```jsx
import { ProseProvider, Toolbar, ProseMirrorEditor } from 'inkora';

const MyEditor = () => (
    <ProseProvider>
        <Toolbar />
        <ProseMirrorEditor />
    </ProseProvider>
);
```

## Peer dependencies

React 18, `@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled`.

## Design tokens

The visual theme is defined as CSS custom properties in `src/main.css` (`--ink-*`: palette, radii, shadows, type stacks). Component accents fall back to the same values when the tokens are not present, so the library renders consistently when consumed standalone.
