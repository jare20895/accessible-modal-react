import { useEffect, useMemo, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { createPortal } from "react-dom";
import { useAriaHidden } from "./hooks/useAriaHidden";
import { useEscapeKey } from "./hooks/useEscapeKey";
import { useFocusTrap } from "./hooks/useFocusTrap";
import { useScrollLock } from "./hooks/useScrollLock";
import type { ModalProps } from "./types";

export function Modal({
  isOpen,
  onClose,
  children,
  triggerRef,
  initialFocusRef,
  closeOnEscape = true,
  closeOnBackdropClick = true,
  onOpen,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy
}: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<Element | null>(null);
  const [portalElement, setPortalElement] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    previousActiveElement.current = document.activeElement;
    onOpen?.();
  }, [isOpen, onOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const element = document.createElement("div");
    element.setAttribute("data-accessible-modal-root", "");
    document.body.appendChild(element);
    setPortalElement(element);

    return () => {
      element.remove();
      setPortalElement(null);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) return;
    const target = triggerRef?.current ?? previousActiveElement.current;
    if (target instanceof HTMLElement) {
      target.focus();
    }
  }, [isOpen, triggerRef]);

  useEscapeKey(isOpen && closeOnEscape, onClose);
  useScrollLock(isOpen);
  useAriaHidden(isOpen, portalElement);
  useFocusTrap({ enabled: isOpen && portalElement !== null, containerRef: dialogRef, initialFocusRef });

  const renderedChildren = useMemo(() => {
    return typeof children === "function" ? children({ close: onClose }) : children;
  }, [children, onClose]);

  if (!isOpen || !portalElement) return null;

  return createPortal(
    <div data-modal-backdrop="" onMouseDown={handleBackdropMouseDown}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        {renderedChildren}
      </div>
    </div>,
    portalElement
  );

  function handleBackdropMouseDown(event: MouseEvent<HTMLDivElement>): void {
    if (!closeOnBackdropClick || event.target !== event.currentTarget) return;
    onClose();
  }
}
