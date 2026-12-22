import { cookies } from "next/headers";
import {
  ADMIN_LOCALE_COOKIE,
  DEFAULT_ADMIN_LOCALE,
  DEFAULT_PUBLIC_LOCALE,
  PUBLIC_LOCALE_COOKIE,
  isAdminLocale,
  isPublicLocale,
  type AdminLocale,
  type PublicLocale,
} from "./config";

export async function getPublicLocale(): Promise<PublicLocale> {
  const store = await cookies();
  const raw = store.get(PUBLIC_LOCALE_COOKIE)?.value;
  return isPublicLocale(raw) ? raw : DEFAULT_PUBLIC_LOCALE;
}

export async function getAdminLocale(): Promise<AdminLocale> {
  const store = await cookies();
  const raw = store.get(ADMIN_LOCALE_COOKIE)?.value;
  return isAdminLocale(raw) ? raw : DEFAULT_ADMIN_LOCALE;
}
