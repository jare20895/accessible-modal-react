import { useEffect } from "react";

export function useAriaHidden(enabled: boolean, portalElement: HTMLElement | null): void {
  useEffect(() => {
    if (!enabled || !portalElement) return;

    const changed: Array<{ element: Element; previous: string | null }> = [];
    Array.from(document.body.children).forEach((element) => {
      if (element === portalElement) return;
      changed.push({ element, previous: element.getAttribute("aria-hidden") });
      element.setAttribute("aria-hidden", "true");
    });

    return () => {
      changed.forEach(({ element, previous }) => {
        if (previous === null) {
          element.removeAttribute("aria-hidden");
        } else {
          element.setAttribute("aria-hidden", previous);
        }
      });
    };
  }, [enabled, portalElement]);
}
