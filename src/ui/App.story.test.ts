import { Story } from "effect/ui/testing";
import { describe, expect, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import { GreetingName } from "../model.ts";
import { AppMessage, AppNoDeps, FetchGreeting, GreetingFailure, GreetingRequest } from "./App.ts";

const ada = GreetingName.make("Ada");
const greeting = { message: "Hello, Ada!", app: "Starter" };

it.effect("increments compose and reset returns to zero", () =>
  Effect.gen(function* () {
    const s = yield* Story.make(AppNoDeps, {});
    s.send(AppMessage.ClickedIncrement()).send(AppMessage.ClickedIncrement());
    expect(s.model.count).toBe(2);
    s.send(AppMessage.ClickedReset());
    expect(s.model.count).toBe(0);
  }),
);

describe("greeting", () => {
  it.effect("submits the trimmed name and shows the greeting", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(AppNoDeps, {});
      s.send(AppMessage.UpdatedName({ value: "  Ada " })).send(AppMessage.SubmittedGreeting());
      expect(s.model.greeting).toEqual(GreetingRequest.Loading({ name: ada }));
      s.expectExact(FetchGreeting.make({ name: ada })).resolve(
        FetchGreeting,
        AppMessage.SucceededFetchGreeting({ greeting }),
      );
      expect(s.model.greeting).toEqual(GreetingRequest.Succeeded({ greeting }));
    }),
  );

  it.effect("rejects an invalid name without calling the API", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(AppNoDeps, {});
      s.send(AppMessage.UpdatedName({ value: "   " })).send(AppMessage.SubmittedGreeting());
      expect(s.model.greeting).toEqual(GreetingRequest.InvalidName());
      s.expectNone();
      s.send(AppMessage.UpdatedName({ value: "x".repeat(41) })).send(
        AppMessage.SubmittedGreeting(),
      );
      expect(s.model.greeting).toEqual(GreetingRequest.InvalidName());
      s.expectNone();
    }),
  );

  it.effect("ignores a second submit while a request is in flight", () =>
    Effect.gen(function* () {
      const loading = { count: 0, name: "Grace", greeting: GreetingRequest.Loading({ name: ada }) };
      const s = yield* Story.make(AppNoDeps, {});
      s.given(loading).send(AppMessage.SubmittedGreeting());
      expect(s.model).toEqual(loading);
      s.expectNone().send(
        AppMessage.FailedFetchGreeting({ failure: GreetingFailure.Unavailable() }),
      );
      expect(s.model.greeting).toEqual(
        GreetingRequest.Failed({ failure: GreetingFailure.Unavailable() }),
      );
    }),
  );
});
