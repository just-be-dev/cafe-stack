import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import { Input as KitInput } from "effect/ui/kit";

import { mergeClass } from "@/lib/utils";

export const inputClass =
  "dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 disabled:bg-input/50 dark:disabled:bg-input/80 h-8 rounded-lg border bg-transparent px-2.5 py-1 text-base transition-colors file:h-6 file:text-sm file:font-medium focus-visible:ring-3 aria-invalid:ring-3 md:text-sm aria-disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:opacity-50 data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-disabled:bg-input/50 data-disabled:bg-input/50 dark:aria-disabled:bg-input/80 dark:data-disabled:bg-input/80 w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

/** The label precedes the control, so a native `peer-disabled` variant can
 *  never match; disabled state flows from the wrapper (`group/field` plus
 *  `data-disabled`). */
export const fieldLabelClass =
  "gap-2 text-sm leading-none font-medium group-data-[disabled]:opacity-50 flex items-center select-none group-data-[disabled]/field:pointer-events-none group-data-[disabled]/field:cursor-not-allowed group-data-[disabled]/field:opacity-50";

export const fieldDescriptionClass = "text-sm text-muted-foreground";

export const fieldWrapperClass = "group/field flex flex-col gap-1.5 w-full";

/** The id a field's description has, and its control's `aria-describedby` names. */
export const fieldDescriptionId = (id: string) => `${id}-description`;

export type FieldOptions = Readonly<{
  /** The control's id, which the label points at. */
  id: string;
  label: string;
  /** Rendered under the control and linked to it with `aria-describedby`. */
  description?: string;
  /** The caller renders the description itself, under `fieldDescriptionId(id)`. */
  hasExternalDescription?: boolean;
  invalid?: boolean;
  disabled?: boolean;
}>;

/** The attributes a labelled control gets from its field options. */
export const fieldControlAttrs = (options: FieldOptions) => ({
  id: options.id,
  "data-slot": "input",
  "aria-invalid": options.invalid === true ? ("true" as const) : undefined,
  "aria-describedby":
    options.description !== undefined || options.hasExternalDescription === true
      ? fieldDescriptionId(options.id)
      : undefined,
});

/** Wraps a control in the field's label and description. */
export const FieldFrame = <M, C extends View.Children<M>[number]>(
  h: Html.H<M>,
  options: FieldOptions,
  control: C,
) =>
  h.div
    .class(fieldWrapperClass)
    .attr("data-disabled", options.disabled === true ? "" : undefined)
    .children(
      h.label
        .attrs({ for: options.id, "data-slot": "label" })
        .class(fieldLabelClass)
        .children(options.label),
      control,
      options.description !== undefined &&
        h.span
          .attr("id", fieldDescriptionId(options.id))
          .class(fieldDescriptionClass)
          .children(options.description),
    );

export type InputOptions<M> = FieldOptions &
  Readonly<{
    value: string;
    /** The message an edit sends, from the value the user left in the field. */
    onUpdate?: (value: string) => M;
  }>;

/**
 * Styled, labelled text input on `effect/ui/kit`'s Input. The value lives in
 * the caller's Model. Attributes chained on the result land on the `<input>`:
 * `Input(h, { id, label, value, onUpdate }).attr("name", "name")`.
 */
export const Input = <M>(h: Html.H<M>, options: InputOptions<M>) => {
  const { onUpdate } = options;
  return KitInput(h, {
    props: { value: options.value, disabled: options.disabled === true },
    ...(onUpdate === undefined ? {} : { onUpdate: ({ value }) => onUpdate(value) }),
  })
    .attrs(fieldControlAttrs(options))
    .forward(mergeClass(inputClass))
    .forward((input) => FieldFrame(h, options, input));
};
