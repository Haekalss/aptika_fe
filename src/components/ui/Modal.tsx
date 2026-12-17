import * as React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useDialog } from "./useDialog";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = "md",
}: ModalProps) {
  const dialogRef = useDialog(isOpen, onClose);
  const titleId = React.useId();
  const [rendered, setRendered] = React.useState(isOpen);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      let innerFrame = 0;
      const outerFrame = window.requestAnimationFrame(() => {
        setRendered(true);
        innerFrame = window.requestAnimationFrame(() => {
          setVisible(true);
        });
      });
      return () => {
        window.cancelAnimationFrame(outerFrame);
        if (innerFrame) window.cancelAnimationFrame(innerFrame);
      };
    }

    const outFrame = window.requestAnimationFrame(() => {
      setVisible(false);
    });
    const timer = window.setTimeout(() => {
      setRendered(false);
    }, 240);

    return () => {
      window.cancelAnimationFrame(outFrame);
      window.clearTimeout(timer);
    };
  }, [isOpen]);

  if ((!rendered && !isOpen) || typeof document === "undefined") return null;

  const sizeClasses = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  return createPortal(
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center p-4 transition-opacity duration-200 ${
        visible ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-slate-900/45 backdrop-blur-sm transition-opacity duration-200 ease-out ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />

      {/* Modal Box */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`
          relative w-full ${sizeClasses[size]} bg-white dark:bg-[#0d1d36] rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800
          overflow-hidden flex flex-col max-h-[90vh] z-10
          transition-[opacity,transform] duration-240 ease-[cubic-bezier(0.22,1,0.36,1)]
          ${visible ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-[0.96] translate-y-2"}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <h3 id={titleId} className="text-base font-bold text-slate-900 dark:text-slate-100">
            {title || "Konfirmasi"}
          </h3>
          <button
            type="button"
            aria-label="Tutup dialog"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 min-h-0 px-6 py-5 overflow-y-auto text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="flex items-center justify-end gap-3 px-6 py-4 bg-slate-50 dark:bg-[#081326] border-t border-slate-100 dark:border-slate-800 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
export { Modal };
