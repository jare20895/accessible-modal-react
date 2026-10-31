import { useRef } from "react";
import { Modal, useModal } from "../src";

export function BasicExample() {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const modal = useModal();

  return (
    <>
      <button ref={triggerRef} onClick={modal.open}>
        Open dialog
      </button>

      <Modal
        isOpen={modal.isOpen}
        onClose={modal.close}
        triggerRef={triggerRef}
        aria-labelledby="modal-title"
        aria-describedby="modal-description"
      >
        {({ close }) => (
          <div className="dialog-panel">
            <h2 id="modal-title">Confirm publication</h2>
            <p id="modal-description">Publish this draft to the public documentation site.</p>
            <button onClick={close}>Cancel</button>
            <button onClick={close}>Publish</button>
          </div>
        )}
      </Modal>
    </>
  );
}
