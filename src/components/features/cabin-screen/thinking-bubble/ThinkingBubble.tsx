"use client";

// ThinkingBubble: a HeroUI Tooltip restyled as a thought cloud, for what the car is reacting to
// (a red light, a pedestrian). One cloud with a puff on the side facing the anchor, no arrow.
// Anchor it with a Tooltip.Trigger child, or with `triggerRef` for something drawn on the map.
// Motion (grow out of the car, glyph cross-fade) is in globals.css under `.thinking-bubble`; see
// docs/decisions/thinking-bubble-motion.md.
import { Tooltip, type TooltipContentProps, type TooltipRootProps } from "@heroui/react";
import type { ReactNode } from "react";

const cx = (...classes: (string | false | undefined)[]) => classes.filter(Boolean).join(" ");

/* ---------- Root ---------- */

export type ThinkingBubbleProps = TooltipRootProps;

/** Open state: uncontrolled by default; pass `isOpen` + `onOpenChange` (or `defaultOpen`). */
function Root({ delay = 0, closeDelay = 0, ...props }: ThinkingBubbleProps) {
  return <Tooltip delay={delay} closeDelay={closeDelay} {...props} />;
}

/* ---------- Content ---------- */

export type ThinkingBubbleContentProps = Omit<TooltipContentProps, "showArrow" | "className"> & {
  className?: string;
};

// The cloud is a big circle with a smaller puff fused to its lower-left, the side facing the
// anchor. Both are drawn twice: first with the shadow, then a plain fill on top. The fills cover
// the shadow where the circles overlap, so the cloud reads as one shape with one shadow. The cloud
// is half see-through so the map shows behind it; the glyph on top stays opaque. The big circle
// is just wider than the size-32 glyph, so the white rim around it stays thin.
const CLOUD = "pointer-events-none absolute top-0 right-0 size-36 rounded-full bg-overlay";
const PUFF = "pointer-events-none absolute top-25 left-1 size-13 rounded-full bg-overlay";

/**
 * The cloud. Defaults put it above and to the right of the anchor, with the puff just past it.
 * Its children are the "thought", centered in the big circle: one glyph, read at a glance. To
 * switch between glyphs while open, wrap each in a `ThinkingBubble.Glyph`.
 *
 * The puff sits right over the anchor's x, so point the anchor at the corner it should hang on.
 */
function Content({
  children,
  className,
  placement = "top start",
  offset = 20,
  ...props
}: ThinkingBubbleContentProps) {
  return (
    <Tooltip.Content
      placement={placement}
      offset={offset}
      className={cx(
        "thinking-bubble relative size-38 max-w-none rounded-none bg-transparent p-0 text-overlay-foreground shadow-none select-none",
        className,
      )}
      {...props}
    >
      {/* One layer, so the 50% applies to the cloud as a whole: the overlap doesn't show darker
          and the shadows stay hidden under the fills. */}
      <span aria-hidden className="pointer-events-none absolute inset-0 opacity-50">
        <span className={cx(CLOUD, "shadow-float")} />
        <span className={cx(PUFF, "shadow-float")} />
        <span className={CLOUD} />
        <span className={PUFF} />
      </span>
      <div className="absolute top-0 right-0 grid size-36 place-items-center">{children}</div>
    </Tooltip.Content>
  );
}

/* ---------- Glyph ---------- */

export type ThinkingBubbleGlyphProps = {
  /** The glyph on show. Exactly one Glyph in a Content should be shown at a time. */
  shown: boolean;
  children: ReactNode;
};

/**
 * One glyph the cloud can show. Render every glyph it might switch between and mark the current
 * one `shown`: they share one cell, so a switch cross-fades instead of cutting. All stay mounted,
 * so the swap animates in both directions.
 */
function Glyph({ shown, children }: ThinkingBubbleGlyphProps) {
  return (
    <span
      className="thinking-bubble__glyph"
      data-shown={shown || undefined}
      aria-hidden={!shown || undefined}
    >
      {children}
    </span>
  );
}

export const ThinkingBubble = { Root, Trigger: Tooltip.Trigger, Content, Glyph };
