"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

const PILL_SELECTOR = "a.site-nav-pill";

type NavPillHighlighterProps = {
  className?: string;
  children: ReactNode;
};

export default function NavPillHighlighter({
  className,
  children,
}: NavPillHighlighterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);
  const hoveredRef = useRef<HTMLElement | null>(null);
  const focusedRef = useRef<HTMLElement | null>(null);
  const showFrameRef = useRef<number | null>(null);

  const cancelPendingShow = useCallback(() => {
    if (showFrameRef.current !== null) {
      cancelAnimationFrame(showFrameRef.current);
      showFrameRef.current = null;
    }
  }, []);

  const update = useCallback(() => {
    const container = containerRef.current;
    const highlight = highlightRef.current;
    if (!container || !highlight) return;

    // The highlight is only shown for an actual hover/focus target. The
    // active pill keeps its own styling, and leaving fades the highlight out.
    const target = focusedRef.current?.isConnected
      ? focusedRef.current
      : hoveredRef.current?.isConnected
        ? hoveredRef.current
        : null;

    cancelPendingShow();
    if (!target) {
      highlight.dataset.visible = "false";
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    highlight.style.setProperty(
      "--nav-highlight-x",
      `${rect.left - containerRect.left}px`,
    );
    highlight.style.setProperty(
      "--nav-highlight-y",
      `${rect.top - containerRect.top}px`,
    );
    highlight.style.setProperty("--nav-highlight-width", `${rect.width}px`);
    highlight.style.setProperty("--nav-highlight-height", `${rect.height}px`);

    if (highlight.dataset.visible === "true") return;

    // Place the highlight while it is invisible, then reveal it next frame so
    // the first hover fades in at the pill instead of sliding from the left.
    showFrameRef.current = requestAnimationFrame(() => {
      showFrameRef.current = null;
      if (highlightRef.current) highlightRef.current.dataset.visible = "true";
    });
  }, [cancelPendingShow]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const handleResize = () => {
      if (highlightRef.current?.dataset.visible === "true") update();
    };
    const observer = new ResizeObserver(handleResize);
    observer.observe(container);
    window.addEventListener("resize", handleResize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
      cancelPendingShow();
    };
  }, [cancelPendingShow, update]);

  function handlePointerOver(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    const target = event.target as Element | null;
    const pill = target?.closest<HTMLElement>(PILL_SELECTOR) ?? null;
    // Pointer movement inside the flex gap keeps the previous target; the
    // highlight stays put until another pill is entered or the pointer leaves.
    if (!pill) return;
    if (pill === hoveredRef.current) return;
    hoveredRef.current = pill;
    update();
  }

  function handlePointerLeave(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    hoveredRef.current = null;
    update();
  }

  function handleFocus(event: FocusEvent<HTMLDivElement>) {
    const target = event.target as Element | null;
    const pill = target?.closest<HTMLElement>(PILL_SELECTOR) ?? null;
    focusedRef.current =
      pill && pill.matches(":focus-visible") ? pill : null;
    update();
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    const container = containerRef.current;
    if (!container) return;
    const next = event.relatedTarget as Node | null;
    if (next && container.contains(next)) return;
    focusedRef.current = null;
    update();
  }

  return (
    <div
      ref={containerRef}
      className={className}
      onPointerOver={handlePointerOver}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <span
        ref={highlightRef}
        aria-hidden="true"
        className="site-nav-highlight"
      />
      {children}
    </div>
  );
}
