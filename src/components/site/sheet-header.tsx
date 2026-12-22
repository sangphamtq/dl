"use client";

import Image from "next/image";
import { Dialog as DialogPrimitive } from "radix-ui";
import { MapPin, XIcon } from "@/components/icons";
import { DialogTitle } from "@/components/ui/dialog";

// Header of a SHEET popup (review form, visitor list, plan trip): place photo, small label, name, close.
export function SheetHeader({
  image,
  label,
  title,
}: {
  image?: string | null;
  label: React.ReactNode;
  title: string;
}) {
  return (
    <>
      <div className="flex items-center gap-3.5 px-5 pb-4 pt-5 sm:px-6">
        <div className="relative size-12 shrink-0 overflow-hidden rounded-[10px] bg-muted">
          {image ? (
            <Image src={image} alt="" fill sizes="48px" className="object-cover" />
          ) : (
            <span className="flex size-full items-center justify-center text-muted-foreground">
              <MapPin className="size-5" aria-hidden />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">{label}</p>
          <DialogTitle className="mt-0.5 truncate font-[family-name:var(--font-display)] text-xl font-semibold leading-tight tracking-tight">
            {title}
          </DialogTitle>
        </div>
        <DialogPrimitive.Close
          aria-label="Đóng"
          className="grid size-9 shrink-0 place-items-center self-start rounded-[10px] bg-foreground/[0.05] text-foreground/70 transition-colors hover:bg-foreground/[0.1] hover:text-foreground"
        >
          <XIcon className="size-[1.125rem]" />
        </DialogPrimitive.Close>
      </div>
      <div aria-hidden className="h-px bg-border" />
    </>
  );
}
