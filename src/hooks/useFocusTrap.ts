import { useEffect } from "react";
import type { RefObject } from "react";
import { getTabbableElements } from "../utils/tabbable";

interface FocusTrapOptions {
  enabled: boolean;
  containerRef: RefObject<HTMLElement>;
  initialFocusRef?: RefObject<HTMLElement>;
}

export function useFocusTrap({ enabled, containerRef, initialFocusRef }: FocusTrapOptions): void {
  useEffect(() => {
    if (!enabled) return;
    const container = containerRef.current;
    if (!container) return;

    const focusTarget = initialFocusRef?.current ?? getTabbableElements(container)[0] ?? container;
    focusTarget.focus();

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key !== "Tab") return;
      const currentContainer = containerRef.current;
      if (!currentContainer) return;
      const tabbable = getTabbableElements(currentContainer);

      if (tabbable.length === 0) {
        event.preventDefault();
        currentContainer.focus();
        return;
      }

      const first = tabbable[0];
      const last = tabbable[tabbable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [enabled, containerRef, initialFocusRef]);
}
