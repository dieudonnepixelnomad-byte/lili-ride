import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lili-Ride — Mobilité au Cameroun",
  description: "Covoiturage entre particuliers, transport de colis et location de véhicules. Disponible à Douala, Yaoundé et Bafoussam.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
