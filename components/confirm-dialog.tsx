"use client";

import { ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import Portal from "@/components/ui/portal";

export default function ConfirmDialog({
  title,
  description,
  confirmLabel = "Confirmar",
  onConfirm,
  children
}: {
  title: string;
  description?: string;
  confirmLabel?: string;
  onConfirm: () => void;
  children: (open: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {children(() => setOpen(true))}
      {open && (
        <Portal>
          <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 sm:p-6">
            <div className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-card p-6 shadow-card">
              <h3 className="text-lg font-semibold">{title}</h3>
              {description && (
                <p className="mt-2 text-sm text-muted-foreground">{description}</p>
              )}
              <div className="mt-6 flex justify-end gap-3">
                <Button variant="ghost" onClick={() => setOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    onConfirm();
                    setOpen(false);
                  }}
                >
                  {confirmLabel}
                </Button>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </>
  );
}
