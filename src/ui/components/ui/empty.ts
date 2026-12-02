import type { Html } from "effect/ui/html";

import { cn, mergeClass } from "@/lib/utils";

export const emptyClass =
  "gap-4 rounded-xl border-dashed p-6 flex w-full min-w-0 flex-1 flex-col items-center justify-center text-center text-balance";

export const emptyHeaderClass = "gap-2 flex max-w-sm flex-col items-center";

export const emptyMediaVariantKeys = ["default", "icon"] as const;
export type EmptyMediaVariant = (typeof emptyMediaVariantKeys)[number];

export const emptyMediaClass =
  "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0";

export const emptyMediaVariants: Record<EmptyMediaVariant, string> = {
  default: "bg-transparent",
  icon: "bg-muted text-foreground flex size-8 shrink-0 items-center justify-center rounded-lg [&_svg:not([class*='size-'])]:size-4",
};

export const emptyTitleClass = "text-sm font-medium tracking-tight font-heading";

export const emptyDescriptionClass =
  "text-sm/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary";

export const emptyContentClass =
  "gap-2.5 text-sm flex w-full max-w-sm min-w-0 flex-col items-center text-balance";

const part = <M>(h: Html.H<M>, slot: string, base: string) =>
  h.div.attr("data-slot", slot).forward(mergeClass(base));

const EmptyRoot = <M>(h: Html.H<M>) => part(h, "empty", emptyClass);

const Header = <M>(h: Html.H<M>) => part(h, "empty-header", emptyHeaderClass);

const Media = <M>(h: Html.H<M>, options: Readonly<{ variant?: EmptyMediaVariant }> = {}) =>
  h.div
    .attrs({ "data-slot": "empty-icon", "data-variant": options.variant ?? "default" })
    .forward(mergeClass(cn(emptyMediaClass, emptyMediaVariants[options.variant ?? "default"])));

const Title = <M>(h: Html.H<M>) => part(h, "empty-title", emptyTitleClass);

const Description = <M>(h: Html.H<M>) => part(h, "empty-description", emptyDescriptionClass);

const Content = <M>(h: Html.H<M>) => part(h, "empty-content", emptyContentClass);

/** Styled empty state with `Empty.Header`, `Empty.Media`, `Empty.Title`,
 *  `Empty.Description` and `Empty.Content` parts. Mirrors the shadcn v4
 *  `empty.tsx`. Each part returns its builder: chain `.children(...)`. */
export const Empty = Object.assign(EmptyRoot, { Header, Media, Title, Description, Content });
