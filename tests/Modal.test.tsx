import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { useRef } from "react";
import { Modal, useModal } from "../src";

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  document.body.style.overflow = "";
  document.body.style.paddingRight = "";
  vi.restoreAllMocks();
});

function BasicModal(props: Partial<Parameters<typeof Modal>[0]> = {}) {
  return (
    <Modal isOpen onClose={vi.fn()} aria-labelledby="title" aria-describedby="desc" {...props}>
      <h2 id="title">Confirm changes</h2>
      <p id="desc">This action updates the draft.</p>
      <button>Cancel</button>
      <button>Save</button>
    </Modal>
  );
}

describe("Modal", () => {
  it("renders when open and omits content when closed", () => {
    const { rerender } = render(<BasicModal isOpen={false} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(<BasicModal isOpen />);
    expect(screen.getByRole("dialog", { name: "Confirm changes" })).toBeInTheDocument();
  });

  it("wires aria-modal, aria-labelledby, and aria-describedby", () => {
    render(<BasicModal />);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAttribute("aria-labelledby", "title");
    expect(dialog).toHaveAttribute("aria-describedby", "desc");
  });

  it("calls onClose when Escape is pressed by default", () => {
    const onClose = vi.fn();
    render(<BasicModal onClose={onClose} />);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not close on Escape when closeOnEscape is false", () => {
    const onClose = vi.fn();
    render(<BasicModal onClose={onClose} closeOnEscape={false} />);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
  });

  it("calls onClose when the backdrop is clicked", () => {
    const onClose = vi.fn();
    render(<BasicModal onClose={onClose} />);

    fireEvent.mouseDown(screen.getByRole("dialog").parentElement!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not close when closeOnBackdropClick is false", () => {
    const onClose = vi.fn();
    render(<BasicModal onClose={onClose} closeOnBackdropClick={false} />);

    fireEvent.mouseDown(screen.getByRole("dialog").parentElement!);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("focuses initialFocusRef and traps Tab at the last element", () => {
    function Example() {
      const initialFocusRef = useRef<HTMLButtonElement>(null);
      return (
        <Modal isOpen onClose={vi.fn()} initialFocusRef={initialFocusRef} aria-label="Example">
          <button>First</button>
          <button ref={initialFocusRef}>Second</button>
        </Modal>
      );
    }

    render(<Example />);

    const first = screen.getByRole("button", { name: "First" });
    const second = screen.getByRole("button", { name: "Second" });
    expect(second).toHaveFocus();

    fireEvent.keyDown(document, { key: "Tab" });
    expect(first).toHaveFocus();
  });

  it("traps Shift+Tab at the first focusable element", async () => {
    const user = userEvent.setup();
    render(<BasicModal aria-label="Example" aria-labelledby={undefined} aria-describedby={undefined} />);

    const cancel = screen.getByRole("button", { name: "Cancel" });
    const save = screen.getByRole("button", { name: "Save" });
    await user.click(cancel);

    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(save).toHaveFocus();
  });

  it("returns focus to triggerRef after close", () => {
    function Example({ isOpen }: { isOpen: boolean }) {
      const triggerRef = useRef<HTMLButtonElement>(null);
      return (
        <>
          <button ref={triggerRef}>Open</button>
          <Modal isOpen={isOpen} onClose={vi.fn()} triggerRef={triggerRef} aria-label="Example">
            <button>Inside</button>
          </Modal>
        </>
      );
    }

    const { rerender } = render(<Example isOpen />);
    rerender(<Example isOpen={false} />);

    expect(screen.getByRole("button", { name: "Open" })).toHaveFocus();
  });

  it("locks body scroll while open and restores it on close", () => {
    const { rerender } = render(<BasicModal />);
    expect(document.body.style.overflow).toBe("hidden");

    rerender(<BasicModal isOpen={false} />);
    expect(document.body.style.overflow).toBe("");
  });

  it("hides body siblings from assistive technology while open", () => {
    const appRoot = document.createElement("div");
    appRoot.id = "root";
    document.body.appendChild(appRoot);

    const { unmount } = render(<BasicModal />, { container: appRoot });
    expect(appRoot).toHaveAttribute("aria-hidden", "true");

    unmount();
    expect(appRoot).not.toHaveAttribute("aria-hidden");
  });

  it("supports render props children", () => {
    render(
      <Modal isOpen onClose={vi.fn()} aria-label="Render props">
        {({ close }) => <button onClick={close}>Close from child</button>}
      </Modal>
    );

    expect(screen.getByRole("button", { name: "Close from child" })).toBeInTheDocument();
  });

  it("has no axe-core violations for a labelled open dialog", async () => {
    render(<BasicModal />);

    const results = await axe.run(document.body);
    expect(results.violations).toEqual([]);
  });
});

describe("useModal", () => {
  it("opens, closes, and toggles modal state", async () => {
    const user = userEvent.setup();

    function Example() {
      const modal = useModal();
      return (
        <>
          <button onClick={modal.open}>Open</button>
          <button onClick={modal.toggle}>Toggle</button>
          <Modal isOpen={modal.isOpen} onClose={modal.close} aria-label="Hook modal">
            <button onClick={modal.close}>Close</button>
          </Modal>
        </>
      );
    }

    render(<Example />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByRole("dialog", { name: "Hook modal" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Toggle" }));
    expect(screen.getByRole("dialog", { name: "Hook modal" })).toBeInTheDocument();
  });
});
