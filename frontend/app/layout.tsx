import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DMX Token Dashboard",
  description: "Interact with the DMX Token on Ethereum"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
