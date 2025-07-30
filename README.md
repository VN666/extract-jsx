# extract-jsx

A **CLI tool** that scans your project for files containing **JSX syntax**, including `.vue` files (in `<script>` or `<template>` blocks), and outputs a list with optional **statistics**.

Helps developers quickly locate JSX usage across a codebase. Cross-platform support (macOS / Windows / Linux), and supports `.js`, `.ts`, `.jsx`, `.tsx`, `.vue` files.

## Installation

``` bash
npm install -g extract-jsx
```

## 🚀 Features

✅ Detects JSX in .js, .jsx, .ts, .tsx, and .vue files

✅ Scans `<template>`, `<script>`, and `<script setup>` blocks in .vue files

✅ Outputs matched files to file or stdout

✅ Supports output in text or json format

✅ Includes optional file line count statistics

✅ Cross-platform: macOS, Windows, Linux


## Usage

``` bash
jsx [target-directory] [--format text|json] [--output output-file]

```

If no directory is passed, it scans the current working directory.

## Examples

### Print results to console (default):

``` bash
jsx ./src
```

### Save results as JSON:

``` bash
jsx ./src --format json --output result.json
```

### Save results as text:

``` bash
jsx ./src --format text --output result.txt
```

## Options

| Name              | Type     | Default | Description                                                     |
| ----------------- | -------- | ------- | --------------------------------------------------------------- |
| `--format`        | `string` | `text`  | Output format: `text` for plain list, `json` for detailed stats |
| `--output` / `-o` | `string` | `null`  | Output file path. If omitted, prints result to the console      |
| `directory`       | `string` | `.`     | Target directory to scan (optional, positional argument)        |

## Output Example

###  Text Output (console or file):

``` css
src/components/Button.vue (line: 120)
src/App.jsx (line: 88)
```

### JSON Output:

``` json
[
  {
    "file": "src/App.vue",
    "hasJSX": true,
    "lines": 132
  },
  {
    "file": "src/pages/Login.tsx",
    "hasJSX": true,
    "lines": 98
  }
]
```

## License
MIT (see LICENSE)

© 2025-present VN666