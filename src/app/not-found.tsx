import type { Metadata } from "next";
import NotFoundView from "@/components/layout/NotFoundView";

export const metadata: Metadata = {
  title: "Not found — Vishwas K",
};

export default function NotFound() {
  return <NotFoundView />;
}
