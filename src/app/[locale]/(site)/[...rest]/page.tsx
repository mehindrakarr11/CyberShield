import { notFound } from "next/navigation";

// Any address that matches no page lands here and shows the friendly 404 (not-found.tsx),
// inside the normal header and footer, in the visitor's language.
export default function CatchAll() {
  notFound();
}
