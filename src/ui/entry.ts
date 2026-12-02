import { BrowserHost } from "effect/ui/html";
import { DevTools } from "@effect/ui-devtools";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import { AppClient } from "./api.ts";
import { App } from "./App.ts";
import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-mono/400.css";
import "./styles.css";

const root = document.getElementById("root");
if (root === null) {
  throw new Error("index.html has no #root element to mount the app in");
}

// The entry module provides only platform Layers: the RPC client, and the
// DevTools overlay in development. `App` provides its own Commands.
const Main = BrowserHost.mount(App, {}, root).pipe(
  Layer.provide(AppClient.layer),
  Layer.provide(import.meta.env.DEV ? DevTools.layer({ position: "BottomRight" }) : Layer.empty),
);

Layer.launch(Main).pipe(Effect.runFork);
