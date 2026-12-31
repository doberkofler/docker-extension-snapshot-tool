# Agent Rules for Snapshot Tools

Docker Desktop extension for snapshot management: a Vite/React UI, an Express backend running directly on Node.js 26, and a shared workspace package.

## Commands

```bash
pnpm install
pnpm verify             # typecheck, Oxlint, Knip, Oxfmt, build, Vitest coverage
pnpm typecheck
pnpm lint
pnpm knip
pnpm format
pnpm format:check
pnpm build
pnpm test
pnpm test:coverage
pnpm dev
```

## Invariants

- The UI runs inside Docker Desktop and uses React 19 and MUI 9. `DockerThemeProvider` consumes the Docker Desktop theme options from `window.__ddMuiV6Themes`.
- The backend listens on `/run/guest-services/backend.sock` and invokes the Docker CLI with explicit argument arrays, never a shell command string.
- The backend is executed directly from TypeScript by Node.js 26; keep source erasable and use explicit TypeScript extensions for relative imports and workspace source imports.
- External Docker CLI and persisted data are validated with Zod before use.
- The container image is built from the repository root; keep the pnpm workspace, lockfile, and package manifests compatible with `pnpm install --frozen-lockfile`.

## Scope

Keep changes focused on the extension. Preserve the Makefile extension workflow and the metadata and Docker labels required by Docker Desktop.
