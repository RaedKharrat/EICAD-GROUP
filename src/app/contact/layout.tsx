import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact | EICAD Group",
  description:
    "Tell EICAD Group about your project. Studios in Tunis and Montréal; we reply within one working day.",
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
