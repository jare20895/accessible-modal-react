import type { ReactNode, RefObject } from "react";

export interface ModalRenderProps {
  close: () => void;
}

export type ModalChildren = ReactNode | ((props: ModalRenderProps) => ReactNode);

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ModalChildren;
  triggerRef?: RefObject<HTMLElement>;
  initialFocusRef?: RefObject<HTMLElement>;
  closeOnEscape?: boolean;
  closeOnBackdropClick?: boolean;
  onOpen?: () => void;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}

export interface UseModalResult {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
}
