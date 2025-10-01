import { useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";

interface ModalProps {
  id: string;
  open: boolean;
  cancelable?: boolean;
  children: React.ReactNode;
  onClose?: () => void;
}

export default function Modal({
  id,
  open,
  children,
  cancelable = true,
  onClose,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      if (cancelable) dialog.showModal();
      else dialog.show();
    } else if (!open && dialog.open) {
      dialog.close();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, [open, cancelable]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose?.();
    };

    dialog.addEventListener("close", handleClose);
    return () => {
      dialog.removeEventListener("close", handleClose);
    };
  }, [onClose]);

  if (!open) return null;

  return createPortal(
    <dialog ref={dialogRef} id={id} className="d-modal">
      {children}
    </dialog>,
    document.body,
  );
}
