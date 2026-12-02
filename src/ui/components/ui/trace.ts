import type { Component, View } from "effect/ui";
import type { Html } from "effect/ui/html";
import { Collapsible as KitCollapsible } from "effect/ui/kit";

import { cn, mergeClass } from "@/lib/utils";

export type TraceStatus = "running" | "error" | "pending";

export const traceClass =
  "flex w-full min-w-0 flex-col gap-2 *:has-[>[data-slot=trace-line]]:flex *:has-[>[data-slot=trace-line]]:w-fit *:has-[>[data-slot=trace-line]]:max-w-full *:has-[>[data-slot=trace-line]]:min-w-0 *:has-[>[data-slot=trace-line]]:rounded-md *:has-[>[data-slot=trace-line]]:text-left *:has-[>[data-slot=trace-line]]:outline-none *:has-[>[data-slot=trace-line]]:focus-visible:ring-3 *:has-[>[data-slot=trace-line]]:focus-visible:ring-ring/50";

export const traceLineClass =
  "flex w-fit max-w-full min-w-0 items-center gap-2 text-sm text-muted-foreground transition-colors in-[a,button]:cursor-pointer in-[a:hover,button:hover]:text-foreground data-[status=error]:text-destructive data-[status=error]:in-[a:hover,button:hover]:text-destructive data-[status=pending]:opacity-60 data-[status=running]:*:data-[slot=trace-title]:trace-shimmer";

export const traceIconClass =
  "flex size-4 shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [[data-slot=trace-title]~&]:-ml-1";

export const traceTitleClass = "min-w-0 truncate motion-reduce:trace-shimmer-none";

export const traceDescriptionClass = "shrink-0 text-muted-foreground/70 tabular-nums";

export const traceCollapsibleClass = "flex w-full min-w-0 flex-col";

export const traceCollapsibleTriggerClass =
  "group/trace-collapsible-trigger flex w-fit max-w-full min-w-0 cursor-pointer items-center gap-1 rounded-md text-left text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 has-[[data-status=error]]:text-destructive disabled:pointer-events-none disabled:opacity-50";

export const traceCollapsibleContentClass = "min-w-0 overflow-hidden";

/** Height transition driven by the kit Collapsible's panel size variable and
 *  its `data-starting-style` / `data-ending-style` attributes. */
export const traceCollapsibleAnimatedClass =
  "h-(--collapsible-panel-height) transition-[height] duration-200 ease-out data-starting-style:h-0 data-ending-style:h-0 motion-reduce:transition-none";

export const traceCollapsibleContentInnerClass =
  "mt-2 mb-1 ml-[calc(--spacing(2)-1px)] min-w-0 border-l border-border pr-1 pl-4 text-sm leading-relaxed wrap-break-word text-muted-foreground";

const TraceRoot = <M>(h: Html.H<M>) =>
  h.div.attr("data-slot", "trace").forward(mergeClass(traceClass));

/** One step of the trace. Text, not a control: wrap it in an `h.a` or a
 *  `Trace.CollapsibleTrigger` to make it one. */
const Line = <M>(h: Html.H<M>, options: Readonly<{ status?: TraceStatus }> = {}) =>
  h.span
    .attrs({ "data-slot": "trace-line", "data-status": options.status })
    .forward(mergeClass(traceLineClass));

const Icon = <M>(h: Html.H<M>) =>
  h.span
    .attrs({ "data-slot": "trace-icon", "aria-hidden": "true" })
    .forward(mergeClass(traceIconClass));

const Title = <M>(h: Html.H<M>) =>
  h.span.attr("data-slot", "trace-title").forward(mergeClass(traceTitleClass));

const Description = <M>(h: Html.H<M>) =>
  h.span.attr("data-slot", "trace-description").forward(mergeClass(traceDescriptionClass));

const Chevron = <M>(h: Html.H<M>) =>
  Icon(h)
    .class(
      "transition-transform motion-reduce:transition-none group-aria-expanded/trace-collapsible-trigger:rotate-90",
    )
    .children(
      h.svg
        .attrs({
          viewBox: "0 0 24 24",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "2",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        })
        .children(h.path.attr("d", "m9 18 6-6-6-6")),
    );

/** The parts a kit `Collapsible` hands its `view` closure. */
export type TraceCollapsibleParts = Component.Headless.Parts<typeof KitCollapsible>;

/** The trigger of a custom collapsible layout: a styled button with the
 *  chevron after the caller's children. */
const CollapsibleTrigger = <M>(h: Html.H<M>, collapsible: TraceCollapsibleParts) =>
  collapsible
    .trigger(h.button.attr("data-slot", "trace-collapsible-trigger"))
    .forward(mergeClass(traceCollapsibleTriggerClass))
    .forward((trigger) => trigger.children(Chevron(h)));

/** The panel of a custom collapsible layout, or `undefined` once it has
 *  closed (unless the Collapsible keeps it mounted). Chain the content with
 *  `?.children(...)`; it lands inside the indented inner element. */
const CollapsibleContent = <M>(
  h: Html.H<M>,
  collapsible: TraceCollapsibleParts,
  options: Readonly<{ animated?: boolean }> = {},
) => {
  const panel = collapsible.panel(
    h.div
      .attr("data-slot", "trace-collapsible-content")
      .class(
        traceCollapsibleContentClass,
        options.animated === true && traceCollapsibleAnimatedClass,
      ),
  );
  return panel === undefined
    ? undefined
    : h.div
        .attr("data-slot", "trace-collapsible-content-inner")
        .forward(mergeClass(traceCollapsibleContentInnerClass))
        .forward((inner) => panel.children(inner));
};

export type TraceCollapsibleOptions<
  M,
  T extends View.Children<M>,
  C extends View.Children<M>,
> = Readonly<{
  /** Names this collapsible among its parent's; required when there are several. */
  key?: string;
  open: boolean;
  /** The message for the open state the user asked for. Store it and pass it back as `open`. */
  onToggle: (open: boolean) => M;
  disabled?: boolean;
  /** Keep the closed panel in the page, hidden and inert, so nested state survives. */
  keepMounted?: boolean;
  /** Animate the panel's height as it opens and closes. */
  animated?: boolean;
  className?: string;
  triggerClass?: string;
  contentClass?: string;
  trigger: T;
  content: C;
}>;

/** Controlled disclosure on `effect/ui/kit`'s Collapsible: store `open` in the
 *  parent Model and handle `onToggle` in `update`. */
const TraceCollapsible = <M, T extends View.Children<M>, C extends View.Children<M>>(
  h: Html.H<M>,
  options: TraceCollapsibleOptions<M, T, C>,
) =>
  KitCollapsible(h, {
    ...(options.key === undefined ? {} : { key: options.key }),
    props: {
      open: options.open,
      ...(options.disabled === undefined ? {} : { disabled: options.disabled }),
      ...(options.keepMounted === undefined ? {} : { keepMounted: options.keepMounted }),
    },
    onEmit: {
      Toggled: ({ open }) => options.onToggle(open),
      Settled: () => undefined,
    },
    view: (collapsible) =>
      collapsible
        .root(h.div.attr("data-slot", "trace-collapsible"))
        .class(cn(traceCollapsibleClass, options.className))
        .children(
          CollapsibleTrigger(h, collapsible).class(options.triggerClass).children(options.trigger),
          CollapsibleContent(h, collapsible, options.animated === true ? { animated: true } : {})
            ?.class(options.contentClass)
            .children(options.content),
        ),
  });

/** Effect UI port of shadcn/ui's Base UI Trace (base-nova styling).
 * https://ui.shadcn.com/docs/components/base/trace */
export const Trace = Object.assign(TraceRoot, {
  Line,
  Icon,
  Title,
  Description,
  Collapsible: TraceCollapsible,
  CollapsibleTrigger,
  CollapsibleContent,
});
