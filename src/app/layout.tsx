import type { Metadata } from "next";
import "./globals.css";
import "./platform.css";
import PublicHeader from "@/components/PublicHeader";
import PublicFooter from "@/components/PublicFooter";

export const metadata: Metadata = {
  title: {
    default: "HEMT | Health and Educational Management Trust",
    template: "%s | HEMT",
  },
  description:
    "Community-led education, health, and livelihood programmes by Health and Educational Management Trust.",
  openGraph: {
    title: "HEMT | Health and Educational Management Trust",
    description: "Creating dignified, lasting change with communities.",
    type: "website",
  },
  icons: {
    icon: "/hemt-logo.png",
    shortcut: "/hemt-logo.png",
    apple: "/hemt-logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <PublicHeader />
        {children}
        <PublicFooter />
      </body>
    </html>
  );
}
