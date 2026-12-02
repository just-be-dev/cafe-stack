import type { Html } from "effect/ui/html";
import { Button as KitButton } from "effect/ui/kit";

import { cn, mergeClass } from "@/lib/utils";

/** Bubble variant keys. Sync with `bubbleVariants` is compiler-enforced:
 *  `bubbleVariants` is `Record<BubbleVariant, string>` (missing key = error)
 *  and annotated object literals reject unknown keys. */
export const bubbleVariantKeys = [
  "default",
  "secondary",
  "muted",
  "tinted",
  "outline",
  "ghost",
  "destructive",
] as const;

export type BubbleVariant = (typeof bubbleVariantKeys)[number];

export const bubbleVariants: Record<BubbleVariant, string> = {
  default:
    "*:data-[slot=bubble-content]:bg-primary *:data-[slot=bubble-content]:text-primary-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-primary/80",
  secondary:
    "*:data-[slot=bubble-content]:bg-secondary *:data-[slot=bubble-content]:text-secondary-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]",
  muted:
    "*:data-[slot=bubble-content]:bg-muted [&>[data-slot=bubble-content]:is(button,a):hover]:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_5%)]",
  tinted:
    "*:data-[slot=bubble-content]:bg-[oklch(from_var(--primary)_0.93_calc(c*0.4)_h)] dark:*:data-[slot=bubble-content]:bg-[oklch(from_var(--primary)_0.3_calc(c*0.4)_h)] *:data-[slot=bubble-content]:text-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-[oklch(from_var(--primary)_0.88_calc(c*0.5)_h)] dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-[oklch(from_var(--primary)_0.35_calc(c*0.5)_h)]",
  outline:
    "*:data-[slot=bubble-content]:bg-background *:data-[slot=bubble-content]:border-border [&>[data-slot=bubble-content]:is(button,a):hover]:bg-muted [&>[data-slot=bubble-content]:is(button,a):hover]:text-foreground dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-input/30",
  ghost:
    "*:data-[slot=bubble-content]:rounded-none *:data-[slot=bubble-content]:bg-transparent *:data-[slot=bubble-content]:p-0 [&>[data-slot=bubble-content]:is(button,a):hover]:bg-muted [&>[data-slot=bubble-content]:is(button,a):hover]:text-foreground dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-muted/50 border-none",
  destructive:
    "*:data-[slot=bubble-content]:bg-destructive/10 dark:*:data-[slot=bubble-content]:bg-destructive/20 *:data-[slot=bubble-content]:text-destructive [&>[data-slot=bubble-content]:is(button,a):hover]:bg-destructive/20 dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-destructive/30",
};

export type BubbleAlign = "start" | "end";

export type BubbleReactionsSide = "top" | "bottom";

export const bubbleClass =
  "gap-1 data-[align=end]:self-end max-w-[80%] data-[variant=ghost]:max-w-full group-data-[align=end]/message:self-end group/bubble relative flex w-fit min-w-0 flex-col";

export const bubbleGroupClass = "gap-2 flex min-w-0 flex-col";

export const bubbleContentClass =
  "rounded-xl border border-transparent px-3 py-2 text-sm leading-relaxed [button,a]:outline-none [button,a]:focus-visible:border-ring [button,a]:focus-visible:ring-3 [button,a]:focus-visible:ring-ring/50 group-data-[align=end]/bubble:self-end w-fit max-w-full min-w-0 overflow-hidden wrap-break-word [button]:text-left [button,a]:transition-colors";

export const bubbleReactionsClass =
  "rounded-full ring-3 ring-card bg-muted shrink-0 gap-1 px-1.5 py-0.5 has-[button]:p-0 text-sm absolute z-10 flex w-fit items-center justify-center";

export const bubbleReactionsSideClasses: Record<BubbleReactionsSide, string> = {
  top: "top-0 -translate-y-3/4",
  bottom: "bottom-0 translate-y-3/4",
};

export const bubbleReactionsAlignClasses: Record<BubbleAlign, string> = {
  start: "left-3",
  end: "right-3",
};

const BubbleRoot = <M>(
  h: Html.H<M>,
  options: Readonly<{ variant?: BubbleVariant; align?: BubbleAlign }> = {},
) =>
  h.div
    .attrs({
      "data-slot": "bubble",
      "data-variant": options.variant ?? "default",
      "data-align": options.align ?? "start",
    })
    .forward(mergeClass(cn(bubbleClass, bubbleVariants[options.variant ?? "default"])));

const Group = <M>(h: Html.H<M>) =>
  h.div.attr("data-slot", "bubble-group").forward(mergeClass(bubbleGroupClass));

/** The bubble's text, as a `<div>`. */
const Content = <M>(h: Html.H<M>) =>
  h.div.attr("data-slot", "bubble-content").forward(mergeClass(bubbleContentClass));

/** Pressable bubble content: a `<button>` that sends `onPress`. Keeps the
 *  content classes and the variant's hover state. */
const ContentButton = <M>(h: Html.H<M>, options: Readonly<{ onPress?: M }> = {}) =>
  KitButton(h, options.onPress === undefined ? {} : { onPress: options.onPress })
    .attr("data-slot", "bubble-content")
    .forward(mergeClass(bubbleContentClass));

/** Bubble content as a link: chain `.attr("href", ...)`. */
const ContentLink = <M>(h: Html.H<M>) =>
  h.a.attr("data-slot", "bubble-content").forward(mergeClass(bubbleContentClass));

const Reactions = <M>(
  h: Html.H<M>,
  options: Readonly<{ side?: BubbleReactionsSide; align?: BubbleAlign }> = {},
) => {
  const side = options.side ?? "bottom";
  const align = options.align ?? "end";
  return h.div
    .attrs({ "data-slot": "bubble-reactions", "data-align": align, "data-side": side })
    .forward(
      mergeClass(
        cn(
          bubbleReactionsClass,
          bubbleReactionsSideClasses[side],
          bubbleReactionsAlignClasses[align],
        ),
      ),
    );
};

/** Styled chat bubble with `Bubble.Group`, `Bubble.Content`,
 *  `Bubble.ContentButton`, `Bubble.ContentLink` and `Bubble.Reactions` parts.
 *  Mirrors the shadcn v4 `bubble.tsx`. Each part returns its builder: chain
 *  `.children(...)` and any attributes. */
export const Bubble = Object.assign(BubbleRoot, {
  Group,
  Content,
  ContentButton,
  ContentLink,
  Reactions,
});
