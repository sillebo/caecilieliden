export type Point = { x: number; y: number };

// The site's cursor is an arrow hanging down and right of the actual pointer
// position, so this is the middle of the drawing rather than its tip.
const CURSOR = { x: 8, y: 13 };

// Reports where the cursor is in the window each time it moves, or null once
// it is gone. Window-wide, because the buttons that keep away from the cursor
// have to know about it before it reaches them. Returns the way to stop.
export function watchCursor(report: (at: Point | null) => void) {
  const follow = (event: PointerEvent) => {
    const offset = event.pointerType === "mouse" ? CURSOR : { x: 0, y: 0 };
    report({ x: event.clientX + offset.x, y: event.clientY + offset.y });
  };
  // A lifted finger is gone; a mouse button coming up is not.
  const lift = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") report(null);
  };
  const leave = () => report(null);

  window.addEventListener("pointermove", follow);
  window.addEventListener("pointerdown", follow);
  window.addEventListener("pointerup", lift);
  window.addEventListener("pointercancel", lift);
  document.addEventListener("mouseleave", leave);
  return () => {
    window.removeEventListener("pointermove", follow);
    window.removeEventListener("pointerdown", follow);
    window.removeEventListener("pointerup", lift);
    window.removeEventListener("pointercancel", lift);
    document.removeEventListener("mouseleave", leave);
  };
}
