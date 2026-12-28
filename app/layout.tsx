import type { Metadata } from "next";
import "./globals.css";
import "./scenario.css";

export const metadata: Metadata = {
  title: "CloudWise — Cloud cost & architecture advisor",
  description: "Compare cloud service models, monthly costs and elastic capacity using the fictional ABES Cloud rate card.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
