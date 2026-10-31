import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ChemBond Engineering Services | Industrial water treatment, New Delhi",
  description:
    "Water treatment chemicals, engineering and plant O&M for Indian industry: cooling towers, boilers, RO membranes, effluent and zero liquid discharge. Authorised dealer for Aqua Tech (USA) and Wex Technologies (India).",
};

export const viewport: Viewport = {
  themeColor: "#f8f5f0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
