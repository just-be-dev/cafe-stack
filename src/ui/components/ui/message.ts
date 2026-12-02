import type { Html } from "effect/ui/html";

import { mergeClass } from "@/lib/utils";

export type MessageAlign = "start" | "end";

export const messageGroupClass = "gap-2 flex min-w-0 flex-col";

export const messageClass =
  "text-sm gap-2 group/message relative flex w-full min-w-0 data-[align=end]:flex-row-reverse";

export const messageAvatarClass =
  "min-w-8 group-has-data-[slot=message-footer]/message:-translate-y-8 flex w-fit shrink-0 items-center justify-center self-end overflow-hidden rounded-full bg-muted";

export const messageContentClass =
  "gap-2.5 group-data-[align=end]/message:*:data-slot:self-end flex w-full min-w-0 flex-col wrap-break-word";

export const messageHeaderClass =
  "text-xs font-medium text-muted-foreground px-3 group-has-data-[variant=ghost]/message:px-0 flex max-w-full min-w-0 items-center";

export const messageFooterClass =
  "text-xs font-medium text-muted-foreground px-3 group-has-data-[variant=ghost]/message:px-0 flex max-w-full min-w-0 items-center group-data-[align=end]/message:justify-end";

const part = <M>(h: Html.H<M>, slot: string, base: string) =>
  h.div.attr("data-slot", slot).forward(mergeClass(base));

const MessageRoot = <M>(h: Html.H<M>, options: Readonly<{ align?: MessageAlign }> = {}) =>
  h.div
    .attrs({ "data-slot": "message", "data-align": options.align ?? "start" })
    .forward(mergeClass(messageClass));

const Group = <M>(h: Html.H<M>) => part(h, "message-group", messageGroupClass);

const Avatar = <M>(h: Html.H<M>) => part(h, "message-avatar", messageAvatarClass);

const Content = <M>(h: Html.H<M>) => part(h, "message-content", messageContentClass);

const Header = <M>(h: Html.H<M>) => part(h, "message-header", messageHeaderClass);

const Footer = <M>(h: Html.H<M>) => part(h, "message-footer", messageFooterClass);

/** Chat message layout with `Message.Group`, `Message.Avatar`,
 *  `Message.Content`, `Message.Header` and `Message.Footer` parts, composed
 *  with Bubble for its content. Each part returns its builder: chain
 *  `.children(...)` and any attributes. */
export const Message = Object.assign(MessageRoot, { Group, Avatar, Content, Header, Footer });
