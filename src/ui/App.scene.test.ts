import { HtmlLocator, HtmlScene } from "effect/ui/html/testing";
import { Locator } from "effect/ui/testing";
import { describe, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import { GreetingName } from "../model.ts";
import { AppMessage, AppNoDeps, FetchGreeting, GreetingFailure } from "./App.ts";

const greet = HtmlLocator.role("button", { name: "Greet" });

it.effect("the accessible controls update the rendered count", () =>
  Effect.gen(function* () {
    const s = yield* HtmlScene.make(AppNoDeps, {});
    s.expect(Locator.text("Count: 0"))
      .toExist()
      .click(HtmlLocator.role("button", { name: "Increment" }))
      .expect(Locator.text("Count: 1"))
      .toExist()
      .click(HtmlLocator.role("button", { name: "Reset" }))
      .expect(Locator.text("Count: 0"))
      .toExist();
  }),
);

describe("greeting form", () => {
  const form = HtmlLocator.role("form", { name: "Greeting" });
  const nameField = HtmlLocator.label("Your name");

  it.effect("shows loading, then the greeting", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(AppNoDeps, {});
      s.expect(Locator.text("No greeting yet."))
        .toExist()
        .type(nameField, "Ada")
        .submit(form)
        .expect(Locator.text("Greeting Ada…"))
        .toExist()
        .expect(greet)
        .toBeDisabled()
        .resolve(
          FetchGreeting,
          AppMessage.SucceededFetchGreeting({
            greeting: { message: "Hello, Ada!", app: "Starter" },
          }),
        )
        .expect(Locator.text("Hello, Ada! (from Starter)"))
        .toExist()
        .expect(greet)
        .toBeDisabled(false);
    }),
  );

  it.effect("marks the field invalid and points it at its description", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(AppNoDeps, {});
      s.expect(nameField)
        .toHaveAttribute("aria-invalid", false)
        .submit(form)
        .expect(nameField)
        .toHaveAttribute("aria-invalid", "true")
        .expect(nameField)
        .toHaveAttribute("aria-describedby", "greeting-name-description")
        .expect(Locator.attr("id", "greeting-name-description"))
        .toHaveText("1 to 40 characters.");
    }),
  );

  it.effect("explains invalid, reserved, and unavailable outcomes", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(AppNoDeps, {});
      s.submit(form)
        .expect(Locator.text("Enter a name of 1 to 40 characters."))
        .toExist()
        .type(nameField, "admin")
        .submit(form)
        .resolve(
          FetchGreeting,
          AppMessage.FailedFetchGreeting({
            failure: GreetingFailure.ReservedName({ name: GreetingName.make("admin") }),
          }),
        )
        .expect(Locator.text("“admin” is reserved. Try another name."))
        .toExist()
        .type(nameField, "Ada")
        .submit(form)
        .resolve(
          FetchGreeting,
          AppMessage.FailedFetchGreeting({ failure: GreetingFailure.Unavailable() }),
        )
        .expect(Locator.text("The API didn't answer. Try again."))
        .toExist();
    }),
  );
});
