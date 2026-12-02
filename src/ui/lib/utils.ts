import { cn } from "cn";

export { cn };

/**
 * A `forward` hook that puts `base` under the classes the caller chains:
 * `h.span.forward(mergeClass("badge"))`.
 *
 * `.class(...)` on an Effect UI builder replaces the earlier value, so a styled
 * view function would lose its own classes to the caller's. This merges them
 * with `cn` when the element is built, after the caller's chain, so
 * `Button(h).class("w-full")` keeps the button's look and Tailwind conflicts
 * resolve in the caller's favour.
 */
export const mergeClass =
  (base: string) =>
  <N extends { readonly elementAttrs: Readonly<Record<string, string>>; class(token: string): N }>(
    node: N,
  ): N =>
    node.class(cn(base, node.elementAttrs["class"]));
