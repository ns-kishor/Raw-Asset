"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

export function DropdownMenu({
  trigger,
  children,
  align = "right",
  className,
  ariaLabel = "Menu",
}: {
  trigger: ReactNode;
  children: ReactNode;
  align?: "left" | "right";
  className?: string;
  ariaLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <div onClick={() => setOpen((value) => !value)} className="inline-flex">
        {trigger}
      </div>
      {open ? (
        <div
          role="menu"
          aria-label={ariaLabel}
          className={cn(
            "absolute z-50 mt-2 min-w-[220px] animate-fade-up rounded-2xl border border-ink/8 bg-white p-1.5 shadow-[0_24px_50px_-20px_rgba(10,10,10,0.28)]",
            align === "right" ? "right-0" : "left-0",
            className,
          )}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

export function DropdownItem({
  children,
  onClick,
  href,
  danger,
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  danger?: boolean;
}) {
  const classes = cn(
    "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-chalk",
    danger ? "text-[#b42318] hover:bg-[#fdf4f3]" : "text-ink/80",
  );
  if (href) {
    return (
      <Link href={href} role="menuitem" className={classes} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" role="menuitem" className={classes} onClick={onClick}>
      {children}
    </button>
  );
}
