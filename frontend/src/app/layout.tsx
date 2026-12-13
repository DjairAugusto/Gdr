import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Governance Hub",
  description: "Governanca de dados que finalmente faz sentido.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}