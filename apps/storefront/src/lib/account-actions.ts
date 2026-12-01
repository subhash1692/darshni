"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAccount } from "./auth/account";
import { INDIAN_STATES, PIN_CODE } from "./india";

/** Address Server Actions (ADR-0011). Origin-checked by Next.js; validated here and again by Shopify. */

export interface AddressFormState {
  errors: Record<string, string>;
  message?: string;
}

const text = (max: number) => z.string().trim().max(max);
const schema = z.object({
  firstName: text(60).min(1, "Enter a first name"),
  lastName: text(60).min(1, "Enter a last name"),
  company: text(100).optional(),
  address1: text(200).min(1, "Enter an address"),
  address2: text(200).optional(),
  city: text(80).min(1, "Enter a city"),
  zoneCode: z.enum(INDIAN_STATES.map((s) => s.code) as [string, ...string[]], {
    message: "Choose a state",
  }),
  zip: z.string().trim().regex(PIN_CODE, "Enter a 6-digit PIN code"),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^(\+91)?[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number")
    .optional()
    .or(z.literal("")),
});

function parse(form: FormData) {
  const raw = Object.fromEntries(
    [
      "firstName",
      "lastName",
      "company",
      "address1",
      "address2",
      "city",
      "zoneCode",
      "zip",
      "phoneNumber",
    ].map((k) => [k, String(form.get(k) ?? "")]),
  );
  return schema.safeParse(raw);
}

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

export async function saveAddress(
  _prev: AddressFormState | null,
  form: FormData,
): Promise<AddressFormState> {
  const parsed = parse(form);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const { phoneNumber, company, address2, ...rest } = parsed.data;
  const address = {
    ...rest,
    company: company || undefined,
    address2: address2 || undefined,
    territoryCode: "IN",
    phoneNumber: phoneNumber
      ? phoneNumber.startsWith("+")
        ? phoneNumber
        : `+91${phoneNumber}`
      : undefined,
  };
  const id = String(form.get("id") ?? "");
  const makeDefault = form.get("default") === "on";
  const api = await requireAccount("/account/addresses");
  const result = id
    ? await api.updateAddress(id, address, makeDefault)
    : await api.createAddress(address, makeDefault);
  if (!result.ok) {
    return {
      errors: {},
      message: result.errors.map((e) => e.message).join(" ") || "Couldn't save the address.",
    };
  }
  revalidatePath("/account/addresses");
  redirect("/account/addresses?saved=1");
}

export async function deleteAddress(form: FormData): Promise<void> {
  const id = z.string().min(1).max(200).parse(form.get("id"));
  await (await requireAccount("/account/addresses")).deleteAddress(id);
  revalidatePath("/account/addresses");
}

export async function makeDefaultAddress(form: FormData): Promise<void> {
  const id = z.string().min(1).max(200).parse(form.get("id"));
  const api = await requireAccount("/account/addresses");
  const customer = await api.getCustomer();
  const address = customer.addresses.find((a) => a.id === id);
  if (!address) return;
  await api.updateAddress(
    id,
    {
      firstName: address.firstName ?? "",
      lastName: address.lastName ?? "",
      address1: address.address1 ?? "",
      city: address.city ?? "",
      zoneCode: address.zoneCode ?? "",
      zip: address.zip ?? "",
      territoryCode: address.territoryCode ?? "IN",
      company: address.company ?? undefined,
      address2: address.address2 ?? undefined,
      phoneNumber: address.phoneNumber ?? undefined,
    },
    true,
  );
  revalidatePath("/account/addresses");
  revalidatePath("/account");
}
