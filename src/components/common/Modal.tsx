"use client";

import ReactDOM from "react-dom";
import { X } from "lucide-react";

interface ModalProps {
  formtype?: string;
  isVisible: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({
  formtype,
  isVisible,
  onClose,
  children,
}) => {
  if (!isVisible) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="fixed inset-0 bg-white backdrop-blur-lg bg-opacity-10"></div>
      <div className="bg-opacity-50 backdrop-filter backdrop-blur-lg shadow-lg w-4/5 z-10 relative">
        <div className="bg-white overflow-scroll no-scrollbar max-h-[90vh] rounded-xl">
          <div className="flex w-full items-center justify-between px-5 pt-5 pb-0">
            <span className="text-2xl text-primary uppercase font-bold font-serif">
              {formtype}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-primary transition-all hover:scale-105 hover:bg-primary/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="p-4">{children}</div>
        </div>
      </div>
    </div>,
    document.getElementById("modal-root") as HTMLElement
  );
};

export default Modal;
