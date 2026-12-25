"use client";

import { useTransition } from "react";
import { X } from "lucide-react";
import { Select } from "@/components/ui/Input";
import { Price } from "@/components/ui/Price";
import { useToast } from "@/components/ui/Toast";
import { removeFromCartAction, updateCartLicenseAction } from "@/app/actions/cart";
import { formatMoney } from "@/lib/format";

export type CartLicenseOption = { licenseId: string; name: string; price: number };

export function CartItemRow({
  itemId,
  name,
  slug,
  image,
  price,
  originalPrice,
  licenseName,
  licenses,
  selectedLicenseId,
  available,
}: {
  itemId: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  originalPrice: number | null;
  licenseName: string | null;
  licenses: CartLicenseOption[];
  selectedLicenseId: string | null;
  available: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  return (
    <div className="flex gap-3.5 py-4 sm:gap-5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image}
        alt={name}
        width={96}
        height={72}
        className="h-20 w-[88px] shrink-0 rounded-xl border border-ink/8 object-cover sm:h-24 sm:w-24"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[14px] font-medium leading-snug">
              <a href={`/product/${slug}`} className="hover:text-ink/70">
                {name}
              </a>
            </p>
            {!available ? (
              <p className="mt-1 text-[11px] font-medium text-[#b42318]">No longer available</p>
            ) : (
              <p className="mt-0.5 text-[11px] text-ink/45">Instant download · lifetime updates</p>
            )}
          </div>
          <Price price={price} originalPrice={originalPrice} size="sm" />
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
          {licenses.length > 1 && available ? (
            <Select
              aria-label={`License for ${name}`}
              value={selectedLicenseId ?? ""}
              onChange={(event) => {
                const licenseId = event.target.value;
                startTransition(async () => {
                  const result = await updateCartLicenseAction(itemId, licenseId);
                  toast.push({
                    title: result.ok ? "License updated" : "Could not update license",
                    description: result.message,
                    variant: result.ok ? "success" : "error",
                  });
                });
              }}
              className="h-9 w-auto min-w-[150px] text-xs"
            >
              {licenses.map((option) => (
                <option key={option.licenseId} value={option.licenseId}>
                  {option.name} · {formatMoney(option.price)}
                </option>
              ))}
            </Select>
          ) : (
            <span className="text-[11px] text-ink/45">{licenseName ?? "Personal license"}</span>
          )}

          <button
            type="button"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await removeFromCartAction(itemId);
                toast.push({
                  title: result.ok ? "Removed from cart" : "Could not remove item",
                  description: result.message,
                  variant: result.ok ? "success" : "error",
                });
              })
            }
            className="inline-flex items-center gap-1 text-[11px] font-medium text-ink/45 transition-colors hover:text-[#b42318] disabled:opacity-50"
          >
            <X className="h-3 w-3" /> Remove
          </button>
        </div>
      </div>
    </div>
  );
}
