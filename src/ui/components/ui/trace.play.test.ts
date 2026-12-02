import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { Locator, TestHost } from "effect/ui/testing";
import { expect, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";

import { Trace } from "./trace.ts";

const TraceDemoMessage = UiSchema.TaggedEnum({
  ToggledOutput: { open: Schema.Boolean },
  ToggledNestedOutput: { open: Schema.Boolean },
});

/** A trace with every kind of line and a collapsible holding a nested one. */
const TraceDemo = Html.component({
  name: "TraceDemo",
  props: Schema.Struct({ disabled: Schema.Boolean, keepMounted: Schema.Boolean }),
  model: Schema.Struct({ open: Schema.Boolean, nestedOpen: Schema.Boolean }),
  message: TraceDemoMessage,
}).make({
  init: () => ({ open: false, nestedOpen: false }),
  update: {
    ToggledOutput: ($, { open }) => $.evolve({ open }),
    ToggledNestedOutput: ($, { open }) => $.evolve({ nestedOpen: open }),
  },
  view: (h, model) =>
    Trace(h)
      .class("max-w-md")
      .attr("aria-label", "Execution trace")
      .children(
        Trace.Line(h).children(
          Trace.Icon(h).children("✓"),
          Trace.Title(h).children("Installed packages"),
          Trace.Description(h).children("2s"),
        ),
        Trace.Line(h, { status: "error" }).children(Trace.Title(h).children("Failed to run lint")),
        Trace.Line(h, { status: "running" }).children(Trace.Title(h).children("Running build")),
        Trace.Line(h, { status: "pending" }).children(Trace.Title(h).children("Run tests")),
        h.a
          .attr("href", "#source")
          .children(Trace.Line(h).children(Trace.Title(h).children("Read the source"))),
        Trace.Collapsible(h, {
          key: "output",
          open: model.open,
          onToggle: (open) => TraceDemoMessage.ToggledOutput({ open }),
          disabled: h.props.disabled,
          keepMounted: h.props.keepMounted,
          className: "custom-wrapper",
          triggerClass: "custom-trigger",
          contentClass: "custom-content",
          trigger: [
            Trace.Line(h).children(
              Trace.Icon(h).children("$"),
              Trace.Title(h).children("Ran bun --version"),
            ),
          ],
          content: [
            h.pre.children("1.4.3"),
            Trace(h).children(
              Trace.Collapsible(h, {
                key: "nested-output",
                open: model.nestedOpen,
                onToggle: (open) => TraceDemoMessage.ToggledNestedOutput({ open }),
                trigger: [Trace.Line(h).children(Trace.Title(h).children("Show details"))],
                content: ["Nested output"],
              }),
            ),
          ],
        }),
      ),
});

const trigger = HtmlLocator.role("button", { name: "Ran bun --version" });
const panel = Locator.attr("data-slot", "trace-collapsible-content");
const inner = Locator.attr("data-slot", "trace-collapsible-content-inner");

it.layer(TestHost.layer(), { buildPerTest: true })("Trace", (it) => {
  it.effect("trace lines are text; links and collapsible triggers own their semantics", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(TraceDemo, { disabled: false, keepMounted: false });
      yield* play
        .expect(Locator.attr("data-slot", "trace"))
        .toHaveAttribute("aria-label", "Execution trace");
      yield* play.expect(Locator.attr("data-slot", "trace-line")).toHaveCount(6);
      yield* play.expect(Locator.attr("aria-hidden", "true")).toHaveCount(3);
      yield* play
        .expect(HtmlLocator.role("link", { name: "Read the source" }))
        .toHaveAttribute("href", "#source");
      yield* play.expect(Locator.attr("data-status", "error")).toHaveText("Failed to run lint");
      yield* play.expect(Locator.attr("data-status", "running")).toHaveText("Running build");
      yield* play.expect(Locator.attr("data-status", "pending")).toHaveText("Run tests");
      yield* play.expect(trigger).toHaveAttribute("type", "button");
      yield* play.expect(trigger).toHaveAttribute("aria-expanded", "false");
      yield* play
        .expect(Locator.attr("data-slot", "trace-collapsible"))
        .toHaveAttribute("class", /custom-wrapper/);
      yield* play.expect(panel).toBeAbsent();

      yield* play.click(trigger);
      yield* play.expect(trigger).toHaveAttribute("aria-expanded", "true");
      yield* play.expect(Locator.text("1.4.3")).toExist();
      yield* play.expect(inner).toHaveAttribute("class", /custom-content/);
      yield* play.expect(trigger).toHaveAttribute("class", /custom-trigger/);
      const panelNode = play.root.get(panel);
      const panelId = panelNode._tag === "Element" ? panelNode.attrs["id"] : undefined;
      expect(panelId).toMatch(/.+/);
      yield* play.expect(trigger).toHaveAttribute("aria-controls", panelId ?? "");

      yield* play.click(trigger);
      yield* play.expect(trigger).toHaveAttribute("aria-expanded", "false");
      yield* play.expect(panel).toBeAbsent();
    }),
  );

  it.effect("a disabled collapsible's trigger is disabled and stays closed", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(TraceDemo, { disabled: true, keepMounted: false });
      yield* play.expect(trigger).toBeDisabled();
      yield* play.expect(trigger).toHaveAttribute("aria-expanded", "false");
      yield* play.expect(panel).toBeAbsent();
    }),
  );

  it.effect("a kept panel is hidden while closed and keeps nested state across toggles", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(TraceDemo, { disabled: false, keepMounted: true });
      yield* play.expect(panel).toHaveAttribute("hidden");
      yield* play.click(trigger);
      yield* play.expect(panel).toHaveAttribute("hidden", false);
      yield* play.click(HtmlLocator.role("button", { name: "Show details" }));
      yield* play.expect(Locator.text("Nested output")).toExist();
      yield* play.click(trigger);
      yield* play.click(trigger);
      yield* play
        .expect(HtmlLocator.role("button", { name: "Show details" }))
        .toHaveAttribute("aria-expanded", "true");
      yield* play.expect(Locator.text("Nested output")).toExist();
    }),
  );
});
