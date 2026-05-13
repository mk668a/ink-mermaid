# Contributing

Thanks for considering a contribution to `ink-mermaid`.

## Development

```sh
git clone https://github.com/mk668a/ink-mermaid
cd ink-mermaid
npm install
```

### Useful scripts

| Command           | What it does                              |
| ----------------- | ----------------------------------------- |
| `npm run build`   | Compile TypeScript to `build/`            |
| `npm run dev`     | Compile in watch mode                     |
| `npm run example` | Run `examples/basic.tsx` in the terminal  |
| `npm run lint`    | Run `xo` (lint)                           |
| `npm run typecheck` | Type-check without emitting             |
| `npm test`        | Lint + typecheck + tests (ava)            |

## Submitting changes

1. Fork the repo and create a feature branch.
2. Make your changes, add a test that covers them, and ensure `npm test` passes.
3. If you change public behavior, update `readme.md` and `CHANGELOG.md` under `[Unreleased]`.
4. Open a pull request describing what changed and why.

## Reporting bugs

Please open an issue at https://github.com/mk668a/ink-mermaid/issues with:

- The Mermaid source code that reproduces the problem.
- The expected vs. actual output.
- Versions of `ink-mermaid`, `ink`, `react`, and Node.js.
