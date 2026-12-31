# Development

## Prerequisites

- Node.js 26 or newer
- The latest stable pnpm release
- Docker Desktop with the `docker extension` CLI available

## Checks

```shell
pnpm install
pnpm typecheck
pnpm lint
pnpm knip
pnpm format:check
pnpm build
pnpm test:coverage
pnpm verify
```

`pnpm verify` runs the complete local verification pipeline: TypeScript type checking, Oxlint with type-aware rules, Knip, Oxfmt, the UI production build, and Vitest with coverage thresholds.

Use `pnpm format` to format supported files with Oxfmt.

## Local development

You can use `docker` to build, install and push your extension. Also, we provide an opinionated [Makefile](Makefile) that could be convenient for you. There isn't a strong preference of using one over the other, so just use the one you're most comfortable with.

To build the extension, use `make build-extension`

To install the extension, use `make install-extension`

> If you want to automate this command, use the `-f` or `--force` flag to accept the warning message.

To preview the extension in Docker Desktop, open Docker Dashboard once the installation is complete. The left-hand menu displays a new tab with the name of your extension. You can also use `docker extension ls` to see that the extension has been installed successfully.

### Frontend development

During the development of the frontend part, it's helpful to use hot reloading to test your changes without rebuilding your entire extension. To do this, you can configure Docker Desktop to load your UI from a development server.
Start the UI development server from the repository root:

```shell
pnpm install
pnpm dev
```

This starts a development server that listens on port `3000`.

You can now tell Docker Desktop to use this as the frontend source. In another terminal run:

```shell
docker extension dev ui-source doberkofler/snapshottools:latest http://localhost:3000
```

In order to open the Chrome Dev Tools for your extension when you click on the extension tab, run:

```shell
docker extension dev debug doberkofler/snapshottools:latest
```

Each subsequent click on the extension tab will also open Chrome Dev Tools. To stop this behaviour, run:

```shell
docker extension dev reset doberkofler/snapshottools:latest
```

### Backend development

The backend is an Express server written in TypeScript and executed directly by Node.js 26 from the container. It listens on the Docker Desktop extension socket `/run/guest-services/backend.sock` and exposes the Docker CLI operations used by the UI.

Whenever you make changes in the [backend](./backend) source code, rebuild and re-install the extension:

```shell
make update-extension
```

> If you want to automate this command, use the `-f` or `--force` flag to accept the warning message.

> Extension containers are hidden from the Docker Dashboard by default. You can change this in Settings > Extensions > Show Docker Extensions system containers.

### Docker Desktop theming

The UI uses React 19 and MUI 9. The former `@docker/docker-mui-theme` package only supports React 18 and MUI 6, so `ui/src/theme/DockerThemeProvider.tsx` provides the equivalent Docker Desktop theming using the host-injected `window.__ddMuiV6Themes` options and MUI's `ThemeProvider`.

### Clean up

To remove the extension:

```shell
docker extension rm doberkofler/snapshottools:latest
```
