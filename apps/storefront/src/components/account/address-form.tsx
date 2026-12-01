"use client";

import type { CustomerAddress } from "@darshni/commerce/server";
import Link from "next/link";
import { useActionState } from "react";
import { saveAddress, type AddressFormState } from "@/lib/account-actions";
import { INDIAN_STATES } from "@/lib/india";

const input =
  "mt-1 h-11 w-full border border-line bg-surface px-3 text-sm text-ink aria-[invalid=true]:border-brand";
const label = "block text-xs text-ink-muted";

function Field({
  name,
  text,
  state,
  defaultValue,
  autoComplete,
  required = true,
  ...rest
}: {
  name: string;
  text: string;
  state: AddressFormState | null;
  defaultValue: string | null | undefined;
  autoComplete: string;
  required?: boolean;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "defaultValue" | "name">) {
  const error = state?.errors[name];
  return (
    <label className={label}>
      {text}
      {required ? null : <span className="text-ink-muted"> (optional)</span>}
      <input
        name={name}
        defaultValue={defaultValue ?? ""}
        autoComplete={autoComplete}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className={input}
        {...rest}
      />
      {error ? (
        <span id={`${name}-error`} className="mt-1 block text-xs text-brand">
          {error}
        </span>
      ) : null}
    </label>
  );
}

/** Indian address form (works without JavaScript). Shopify validates again on save. */
export function AddressForm({
  address,
  isDefault,
}: {
  address?: CustomerAddress | undefined;
  isDefault: boolean;
}) {
  const [state, action, pending] = useActionState(saveAddress, null);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2" noValidate>
      {address ? <input type="hidden" name="id" value={address.id} /> : null}
      {state?.message ? (
        <p role="alert" className="text-sm text-brand sm:col-span-2">
          {state.message}
        </p>
      ) : null}
      <Field
        name="firstName"
        text="First name"
        state={state}
        defaultValue={address?.firstName}
        autoComplete="given-name"
      />
      <Field
        name="lastName"
        text="Last name"
        state={state}
        defaultValue={address?.lastName}
        autoComplete="family-name"
      />
      <div className="sm:col-span-2">
        <Field
          name="address1"
          text="Address"
          state={state}
          defaultValue={address?.address1}
          autoComplete="address-line1"
        />
      </div>
      <div className="sm:col-span-2">
        <Field
          name="address2"
          text="Apartment, landmark"
          state={state}
          defaultValue={address?.address2}
          autoComplete="address-line2"
          required={false}
        />
      </div>
      <Field
        name="city"
        text="City"
        state={state}
        defaultValue={address?.city}
        autoComplete="address-level2"
      />
      <label className={label}>
        State
        <select
          name="zoneCode"
          defaultValue={address?.zoneCode ?? ""}
          required
          autoComplete="address-level1"
          aria-invalid={state?.errors.zoneCode ? true : undefined}
          className={input}
        >
          <option value="" disabled>
            Choose a state
          </option>
          {INDIAN_STATES.map((s) => (
            <option key={s.code} value={s.code}>
              {s.name}
            </option>
          ))}
        </select>
        {state?.errors.zoneCode ? (
          <span className="mt-1 block text-xs text-brand">{state.errors.zoneCode}</span>
        ) : null}
      </label>
      <Field
        name="zip"
        text="PIN code"
        state={state}
        defaultValue={address?.zip}
        autoComplete="postal-code"
        inputMode="numeric"
        maxLength={6}
      />
      <Field
        name="phoneNumber"
        text="Mobile number"
        state={state}
        defaultValue={address?.phoneNumber}
        autoComplete="tel"
        inputMode="tel"
        required={false}
      />
      <Field
        name="company"
        text="Company"
        state={state}
        defaultValue={address?.company}
        autoComplete="organization"
        required={false}
      />
      <p className="text-xs text-ink-muted sm:col-span-2">Country: India</p>
      <label className="flex items-center gap-2 text-sm sm:col-span-2">
        <input
          type="checkbox"
          name="default"
          defaultChecked={isDefault}
          className="size-4 accent-brand"
        />
        Use as my default address
      </label>
      <div className="flex items-center gap-4 sm:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className="h-11 bg-brand px-6 text-xs tracking-[0.2em] text-brand-contrast uppercase disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save address"}
        </button>
        <Link href="/account/addresses" className="text-xs underline underline-offset-4">
          Cancel
        </Link>
      </div>
    </form>
  );
}
