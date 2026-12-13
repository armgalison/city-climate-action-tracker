import { type ReactNode, useEffect, useId, useRef } from 'react';

type ModalProps = { title: string; onClose: () => void; children: ReactNode };

/** Open for as long as it is rendered. The native dialog traps and restores focus. */
export function Modal({ title, onClose, children }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      // Escape: let React unmount the dialog instead of the browser closing it.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-full max-w-xl rounded-lg p-6 text-ink shadow-xl backdrop:bg-black/40"
    >
      <h2 id={titleId} className="mb-4 text-lg font-semibold">
        {title}
      </h2>
      {children}
    </dialog>
  );
}
