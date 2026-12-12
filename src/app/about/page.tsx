import type { Metadata } from "next";
import AboutClient from "./AboutClient";

export const metadata: Metadata = {
  title: "Studio | EICAD Group",
  description:
    "Meet EICAD Group: architects, interior designers and site managers in Tunis and Montréal who design and build as one team.",
};

export default function AboutPage() {
  return <AboutClient />;
}
