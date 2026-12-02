import type { Html } from "effect/ui/html";

import { mergeClass } from "@/lib/utils";
import { FieldFrame, fieldControlAttrs, type FieldOptions } from "./input.ts";

export const textareaClass =
  "border-input dark:bg-input/30 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 disabled:bg-input/50 dark:disabled:bg-input/80 rounded-lg border bg-transparent px-2.5 py-2 text-base transition-colors focus-visible:ring-3 aria-invalid:ring-3 md:text-sm aria-disabled:cursor-not-allowed aria-disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-disabled:bg-input/50 data-disabled:bg-input/50 dark:aria-disabled:bg-input/80 dark:data-disabled:bg-input/80 flex field-sizing-content min-h-16 w-full outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50";

export type TextareaOptions<M> = FieldOptions &
  Readonly<{
    value: string;
    /** The message an edit sends, from the text the user left in the field. */
    onUpdate?: (value: string) => M;
  }>;

/**
 * Styled, labelled textarea whose value lives in the caller's Model.
 * Attributes chained on the result land on the `<textarea>`:
 * `Textarea(h, { id, label, value, onUpdate }).attr("rows", "4")`.
 */
export const Textarea = <M>(h: Html.H<M>, options: TextareaOptions<M>) => {
  const { onUpdate } = options;
  const disabled = options.disabled === true;
  const textarea = h.textarea
    .value(options.value)
    .disabled(disabled)
    .attrs({ ...fieldControlAttrs(options), "data-slot": "textarea" })
    .attr("data-disabled", disabled ? "" : undefined);
  return (
    disabled || onUpdate === undefined
      ? textarea
      : textarea.on("input", ({ value }) => onUpdate(value))
  )
    .forward(mergeClass(textareaClass))
    .forward((control) => FieldFrame(h, options, control));
};
