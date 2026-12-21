'use client';

import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Loader2, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'forest';
  isLoading?: boolean;
  confirmDisabled?: boolean;
  children?: ReactNode;
  onConfirm: () => void | Promise<void>;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  isLoading = false,
  confirmDisabled = false,
  children,
  onConfirm,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, isLoading, onOpenChange]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          aria-describedby="confirm-dialog-desc"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#032b18]/65 backdrop-blur-sm"
            onClick={() => !isLoading && onOpenChange(false)}
          />

          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 w-full max-w-md rounded-[3px] border border-[#d6e5db] bg-white p-6 sm:p-7 shadow-2xl"
          >
            <button
              type="button"
              disabled={isLoading}
              aria-label="Close confirmation dialog"
              onClick={() => onOpenChange(false)}
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-xs text-ink-muted hover:bg-eco-mist hover:text-forest transition-colors cursor-pointer disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-start gap-3.5 pr-6">
              <span
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xs ${
                  variant === 'danger'
                    ? 'border border-red-200 bg-red-50 text-red-600'
                    : 'border border-eco-lime/60 bg-eco-light text-forest'
                }`}
              >
                <AlertTriangle className="h-5 w-5" />
              </span>

              <div className="min-w-0">
                <h2
                  id="confirm-dialog-title"
                  className="text-lg font-extrabold tracking-[-0.02em] text-forest"
                >
                  {title}
                </h2>
                <p
                  id="confirm-dialog-desc"
                  className="mt-1.5 text-sm leading-relaxed text-ink-muted"
                >
                  {description}
                </p>
              </div>
            </div>

            {children && <div className="mt-5">{children}</div>}

            <div className="mt-6 flex items-center justify-end gap-2.5 pt-4 border-t border-[#e8f0eb]">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => onOpenChange(false)}
                className="nw-btn-glass !min-h-[40px] !px-4 !py-2 !text-xs cursor-pointer disabled:opacity-50"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                disabled={isLoading || confirmDisabled}
                onClick={() => void onConfirm()}
                className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-[3.5px] px-4 py-2 text-xs font-extrabold transition-all cursor-pointer disabled:opacity-50 ${
                  variant === 'danger'
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-forest text-white hover:bg-forest-deep'
                }`}
              >
                {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{confirmLabel}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
