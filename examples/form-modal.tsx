import { useRef } from "react";
import { Modal, useModal } from "../src";

export function FormModalExample() {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const modal = useModal();

  return (
    <>
      <button ref={triggerRef} onClick={modal.open}>
        Add reviewer
      </button>

      <Modal
        isOpen={modal.isOpen}
        onClose={modal.close}
        triggerRef={triggerRef}
        initialFocusRef={firstFieldRef}
        aria-labelledby="reviewer-title"
      >
        <form className="dialog-panel" onSubmit={(event) => event.preventDefault()}>
          <h2 id="reviewer-title">Add reviewer</h2>
          <label>
            Email
            <input ref={firstFieldRef} type="email" required />
          </label>
          <button type="button" onClick={modal.close}>
            Cancel
          </button>
          <button type="submit">Invite</button>
        </form>
      </Modal>
    </>
  );
}
