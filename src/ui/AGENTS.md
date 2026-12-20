# Effect UI

## Project instructions

These instructions cover `src/ui/` and everything under it. The UI uses [Effect UI](https://ui.effect.website) (`effect/ui`, `effect/ui/html`, `effect/ui/kit`), an Elm-style frontend framework whose apps are composed with Effect Layers. It ships inside `effect` from 4.2 and continues Foldkit 0.x.

- Effect UI is part of the `effect` package, so it moves with `effect` and the `@effect/*` packages. The DevTools are the separate `@effect/ui-devtools` package, released with `effect` and pinned to the same version. See "Upgrading Effect UI" below.
- **Read the `effect/ui` section of `node_modules/effect/AGENTS.md` before writing UI code.** It links the framework's guides for the installed version under `node_modules/effect/ai-docs/src/90_ui/`: basics and naming, composition, headless components, data, state, forms, browser APIs, routing, server rendering, testing, and the kit. Each guide links runnable examples. Each `effect/ui/kit` component documents its anatomy, data attributes, and keyboard behavior at the top of its source in `node_modules/effect/src/ui/kit/`.
- Run `mise run effect-ui:source` to clone the Effect repository at the installed `effect` release tag into `repos/effect/` (gitignored). Effect UI's source is in `packages/effect/src/ui/` and the DevTools in `packages/ui/devtools/`. When these instructions or the online docs disagree with the installed APIs, the installed source wins.
- Effect UI needs `strict` and `exactOptionalPropertyTypes` in `tsconfig.json`. Its APIs are marked `@stability experimental` (unstable before Effect `4.2.1`); a language-service override in `tsconfig.json` allows `effect/ui` through `allowedExperimentalApis` in `src/ui/` and in tests. `@effect/ui-devtools` is also experimental and allowed the same way.
- Runtime boot lives in `src/ui/entry.ts`; the definitions it boots live in their own modules. Server code lives outside `src/ui/` (see the root `AGENTS.md`). Alchemy runs the Vite dev server under `alchemy dev` and the Vite build for the Website Worker on deploy. `mise run build` is a local check.

## Layout

The app follows [Effect UI's app organization](../../node_modules/effect/ai-docs/src/90_ui/02_composition/LLMS.md) ("Organizing an Effect UI app"):

- `entry.ts` mounts the root with `BrowserHost.mount` and provides only platform Layers: `AppClient` (the RPC client) and, in development, the DevTools overlay. It defines no components.
- `App.ts` is the root component: its Schemas (`AppModel`, `AppMessage`), its `FetchGreeting` Command, `update`, and `view`. `AppNoDeps` is the component as defined; `App` provides its own domain Layers with `Component.provide`, and is what `entry.ts` mounts.
- A Command lives in the file of the component that runs it. A `Command.Service` captures its services in `toLayer`, so components require the Command, never the service.
- As the app grows: shared Schemas go in `domain/` (reuse `src/model.ts` where it fits), queries in `queries/`, components shared across pages in `components/`, and one file per route in `pages/`, in folders that mirror the URL. Keep `AppRoute` in `routes.ts`, apart from `App.ts`.
- Shared leaves know nothing about the root app: `api.ts` (the typed RPC client), `lib/` (`cn`, `mergeClass`), and `components/ui/` (styled view functions).

## Testing conventions

- Use `it.effect` from `@effect/vitest`. Name each file for the component and the kind of test: `App.story.test.ts` (a `Story` drives `update` and asserts on the Model and pending Commands), `App.scene.test.ts` (an `HtmlScene` drives the view through accessible locators), and `<name>.play.test.ts` (an `HtmlPlay` runs the real runtime on `TestHost`).
- Every effect a step causes must be accounted for before the next step: resolve Commands with `resolve`, acknowledge events with `emitted`, and follow an ignored interaction with `expectIgnored()`. This is stricter than Foldkit's stories.
- Test a component that renders a kit headless child, such as `Collapsible`, with a `Play` under `TestHost.layer()`: a consumer's Scene doesn't run the child's `update`. Mounts never run under `TestHost`.
- Test a `Command.Service`'s body by providing its `layer` and running `Command.make(args).effect`, as `api.test.ts` does against the real API routes.
- Name each test for its trigger and observable result. Prefer role, label, and text locators (`HtmlLocator.role`, `HtmlLocator.label`, `Locator.text`); use `Locator.attr` for presentation structure or explicit attribute wiring.
- Tests run on Node without a DOM. A file that renders on the server with `ssr` needs `// @vitest-environment happy-dom` and an exact-pinned `happy-dom` dev dependency.

## Styling and components

The UI uses Tailwind CSS v4. `src/ui/components/ui/` holds styled view functions that the project owns: badge, bubble, button, empty, input, message, textarea, and Trace. They were ported from foldcn (shadcn's look) onto `effect/ui/kit`, so edit them freely. There is no registry to add from. To add one, start from the matching `effect/ui/kit` component, which owns behavior and ARIA, and style it with the shadcn classes.

- A view function takes `h: Html.H<M>` and returns its builder, so callers chain children and attributes: `Button(h, { onPress }).children("Save")`. Sub-parts are CapitalCase properties: `Empty.Header(h)`, `Trace.Line(h, { status })`.
- `.class(...)` replaces a builder's earlier class. Give a styled element its base classes with `.forward(mergeClass(base))` from `@/lib/utils`, so a caller's `.class("w-full")` merges with them through `cn` instead of replacing them.
- `Input` and `Textarea` return the control's builder wrapped in its label and description, so chained attributes land on the control. `fieldDescriptionId(id)` names a description the caller renders itself.
- `Trace.Collapsible` wraps the kit `Collapsible` component, so give each one a `key` when a parent renders several.
- Import through the `@/` alias, which maps to `src/ui/` in `tsconfig.json`, `vite.config.ts`, and `vitest.config.ts`.
- Theme tokens live in `src/ui/styles.css`. Use semantic tokens like `bg-card` and `text-muted-foreground` instead of raw colors. For a saved theme, keep the system preference and an explicit `data-theme` in sync across Tailwind's dark variant, the boot props, the persistence Command, and a same-origin pre-paint script.
- Fonts are self-hosted with Fontsource and imported in `entry.ts`; Inter and IBM Plex Mono are installed. The CSP in `public/_headers` sets `font-src 'self'`, so load fonts and stylesheets from this origin.

## Code style

- Model fields, props, messages, and events are Schemas. Declare unions with `UiSchema.TaggedEnum`, construct values with its case constructors (`AppMessage.ClickedReset()`), and match them with its `match`.
- Encode state in discriminated unions, not booleans or nullable fields: `GreetingRequest` is `Idle | InvalidName | Loading | Succeeded | Failed`.
- Name messages as facts, never instructions, as the Effect UI guide's naming table describes. Never write a no-op message; a Command with nothing to report ends in `Component.noop`.
- Never cast Schema values with `as`. Decode with Schema or use the constructors.
- Don't add inline comments to explain code. Use better names instead. Reserve `// NOTE:` for behavior that would mislead a careful reader.

## Debugging

`@effect/ui-devtools` is wired in for development. `entry.ts` mounts its overlay when `import.meta.env.DEV` is true; it shows the message log, each instance's Model, and time travel, and production builds leave it out. Under `vite dev` (and so `mise run dev`), `DevToolsVite.plugin()` in `vite.config.ts` starts a local MCP server at `http://127.0.0.1:4774/mcp`, which `.mcp.json` registers as `effect-ui`. Its tools list sessions and instances, read Models, entries and causal chains, and paint the page at an entry. Reach for them before adding `console.log` when the question is about state or message flow.

Treat those tools as privileged access to the application. They return Models, message payloads, and Command arguments, and the server has no token, so any local user can connect. Keep credentials and private data out of browser state, and use `Schema.Redacted` for sensitive values the browser must hold. `dispatch` is off; leave it off unless a task needs an agent to send messages.

## Upgrading Effect UI

1. Effect UI ships in `effect`. Move `effect`, every `@effect/*` package (including `@effect/ui-devtools`), and the `overrides` to the same release together.
2. `bun install`, `bun run prepare`, and `mise run effect-ui:source`.
3. Read the release notes and the diff of the `effect/ui` guides in `node_modules/effect/ai-docs/src/90_ui/` against the previous release, update this file where it disagrees, and run `mise run check`, `mise run build`, and `mise run test:e2e`.
