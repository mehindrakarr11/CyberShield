// Error and 404 pages run in the browser and cannot load the server-only dictionaries,
// so they import just the few texts they need (named imports keep the bundle small).
import { errors as en } from "../../../messages/en.json";
import { errors as kn } from "../../../messages/kn.json";
import { errors as hi } from "../../../messages/hi.json";
import { common as enCommon, nav as enNav } from "../../../messages/en.json";
import { common as knCommon, nav as knNav } from "../../../messages/kn.json";
import { common as hiCommon, nav as hiNav } from "../../../messages/hi.json";
import type { Locale } from "./config";

export const statusMessages = {
  en: { ...en, tryAgain: enCommon.tryAgain, loading: enCommon.loading, home: enNav.home },
  kn: { ...kn, tryAgain: knCommon.tryAgain, loading: knCommon.loading, home: knNav.home },
  hi: { ...hi, tryAgain: hiCommon.tryAgain, loading: hiCommon.loading, home: hiNav.home },
} satisfies Record<Locale, unknown>;
