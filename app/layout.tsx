import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chainpass",
  description: "Chainpass — a simple Algorand wallet & tipping frontend",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
