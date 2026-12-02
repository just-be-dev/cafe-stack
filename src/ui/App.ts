import { Command, Component, Head, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import * as Cause from "effect/Cause";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import { Greeting, GreetingName } from "../model.ts";
import { AppClient } from "@/api";
import { Button } from "@/components/ui/button";
import { fieldDescriptionId, Input } from "@/components/ui/input";

// MODEL

export const GreetingFailure = UiSchema.TaggedEnum({
  ReservedName: { name: GreetingName },
  Unavailable: {},
});
export type GreetingFailure = typeof GreetingFailure.Type;

export const GreetingRequest = UiSchema.TaggedEnum({
  Idle: {},
  InvalidName: {},
  Loading: { name: GreetingName },
  Succeeded: { greeting: Greeting },
  Failed: { failure: GreetingFailure },
});
export type GreetingRequest = typeof GreetingRequest.Type;

export const AppModel = Schema.Struct({
  count: Schema.Int,
  name: Schema.String,
  greeting: GreetingRequest,
});
export type AppModel = typeof AppModel.Type;

// MESSAGE

export const AppMessage = UiSchema.TaggedEnum({
  ClickedIncrement: {},
  ClickedReset: {},
  UpdatedName: { value: Schema.String },
  SubmittedGreeting: {},
  SucceededFetchGreeting: { greeting: Greeting },
  FailedFetchGreeting: { failure: GreetingFailure },
});
export type AppMessage = typeof AppMessage.Type;

// COMMAND

export const GREETING_TIMEOUT = "10 seconds";

const failedFetchGreeting = (failure: GreetingFailure) =>
  Effect.succeed(AppMessage.FailedFetchGreeting({ failure }));

/** Calls the Greet RPC. Every outcome, defects included, ends as an `AppMessage`. */
export class FetchGreeting extends Command.Service<FetchGreeting>()("app/FetchGreeting", {
  args: { name: GreetingName },
  success: AppMessage,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* AppClient;
      return ({ name }) =>
        client.Greet({ name }).pipe(
          Effect.map((greeting) => AppMessage.SucceededFetchGreeting({ greeting })),
          Effect.timeout(GREETING_TIMEOUT),
          Effect.catchTag("ReservedName", (error) =>
            failedFetchGreeting(GreetingFailure.ReservedName({ name: error.requestedName })),
          ),
          Effect.catch(() => failedFetchGreeting(GreetingFailure.Unavailable())),
          Effect.catchDefect((defect) =>
            Effect.logError("Greeting failed unexpectedly", Cause.die(defect)).pipe(
              Effect.andThen(failedFetchGreeting(GreetingFailure.Unavailable())),
            ),
          ),
        );
    }),
  );
}

// COMPONENT

const AppDef = Html.component({
  name: "App",
  model: AppModel,
  message: AppMessage,
});

const decodeName = Schema.decodeUnknownOption(GreetingName);

const submittedGreeting = AppDef.update("SubmittedGreeting", ($) =>
  GreetingRequest.guards.Loading($.model.greeting)
    ? $.model
    : Option.match(decodeName($.model.name.trim()), {
        onNone: () => $.evolve({ greeting: GreetingRequest.InvalidName() }),
        onSome: (name) =>
          $.evolve({ greeting: GreetingRequest.Loading({ name }) }).run(
            FetchGreeting.make({ name }),
          ),
      }),
);

// VIEW

const GREETING_NAME_ID = "greeting-name";

const GreetingStatus = AppDef.fragment((h, request: GreetingRequest) =>
  GreetingRequest.match(request, {
    Idle: () => h.p.class("text-sm text-muted-foreground").children("No greeting yet."),
    InvalidName: () =>
      h.p.class("text-sm text-destructive").children("Enter a name of 1 to 40 characters."),
    Loading: ({ name }) => h.p.class("text-sm text-muted-foreground").children(`Greeting ${name}…`),
    Succeeded: ({ greeting }) =>
      h.p.class("font-mono text-sm").children(`${greeting.message} (from ${greeting.app})`),
    Failed: ({ failure }) =>
      h.p.class("text-sm text-destructive").children(
        GreetingFailure.match(failure, {
          ReservedName: ({ name }) => `“${name}” is reserved. Try another name.`,
          Unavailable: () => "The API didn't answer. Try again.",
        }),
      ),
  }),
);

const appView = AppDef.view((h, model) =>
  h.main
    .class("mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-8 px-6 py-12")
    .children(
      h.header
        .class("space-y-3")
        .children(
          h.p
            .class("font-mono text-sm text-muted-foreground")
            .children("EFFECT / CLOUDFLARE / EFFECT UI"),
          h.h1
            .class("text-4xl font-semibold tracking-tight")
            .children("Your next project starts here."),
          h.p
            .class("text-muted-foreground")
            .children("The tooling and boundaries are ready. Make the product your own."),
        ),
      h.section
        .class("rounded-xl border border-border bg-card p-6 shadow-sm")
        .attr("aria-label", "Counter example")
        .children(
          h.h2.class("text-lg font-medium").children("A small, pure update"),
          h.p
            .class("mt-2 text-sm text-muted-foreground")
            .children("Messages change the Model; the view follows."),
          h.p
            .class("my-6 font-mono text-4xl")
            .attr("aria-live", "polite")
            .children(`Count: ${model.count}`),
          h.div
            .class("flex gap-3")
            .children(
              Button(h, { onPress: AppMessage.ClickedIncrement() }).children("Increment"),
              Button(h, { onPress: AppMessage.ClickedReset(), variant: "outline" }).children(
                "Reset",
              ),
            ),
        ),
      h.section
        .class("rounded-xl border border-border bg-card p-6 shadow-sm")
        .attr("aria-label", "RPC example")
        .children(
          h.h2.class("text-lg font-medium").children("A typed call to the API"),
          h.p
            .class("mt-2 text-sm text-muted-foreground")
            .children("A Command calls the Greet RPC; its result comes back as a Message."),
          h.form
            .class("mt-6 flex items-end gap-3")
            .attr("aria-label", "Greeting")
            .on("submit", AppMessage.SubmittedGreeting())
            .children(
              Input(h, {
                id: GREETING_NAME_ID,
                label: "Your name",
                value: model.name,
                invalid: GreetingRequest.guards.InvalidName(model.greeting),
                hasExternalDescription: true,
                onUpdate: (value) => AppMessage.UpdatedName({ value }),
              }),
              Button(h, {
                props: { type: "submit", disabled: GreetingRequest.guards.Loading(model.greeting) },
              }).children("Greet"),
            ),
          h.p
            .attr("id", fieldDescriptionId(GREETING_NAME_ID))
            .class("mt-1.5 text-sm text-muted-foreground")
            .children("1 to 40 characters."),
          // NOTE: min-h fits two lines so wrapped results don't shift the centred page.
          h.div
            .class("mt-4 min-h-10")
            .attr("aria-live", "polite")
            .children(GreetingStatus(h, model.greeting)),
        ),
      h.p
        .class("text-sm text-muted-foreground")
        .children(
          "Start with README.md and docs/. The API serves GET /api/health and POST /api/rpc.",
        ),
    ),
);

/** The root component as defined, requiring `FetchGreeting`. Tests provide their own Layers. */
export const AppNoDeps = AppDef.make({
  init: () => ({ count: 0, name: "", greeting: GreetingRequest.Idle() }),
  update: {
    ClickedIncrement: ($) => $.evolve({ count: (count) => count + 1 }),
    ClickedReset: ($) => $.evolve({ count: 0 }),
    UpdatedName: ($, { value }) => $.evolve({ name: value }),
    SubmittedGreeting: submittedGreeting,
    SucceededFetchGreeting: ($, { greeting }) =>
      $.evolve({ greeting: GreetingRequest.Succeeded({ greeting }) }),
    FailedFetchGreeting: ($, { failure }) =>
      $.evolve({ greeting: GreetingRequest.Failed({ failure }) }),
  },
  head: () => [Head.title("Project starter")],
  view: appView,
});

/** The root component with its Commands provided. The entry module provides `AppClient`. */
export const App = AppNoDeps.pipe(Component.provide(FetchGreeting.layer));
