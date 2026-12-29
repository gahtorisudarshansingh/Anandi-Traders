import type { Metadata } from "next"
import "./globals.css"
import "./panels.css"
import "./gallery.css"
export const metadata: Metadata = {
  title: "Anandi Traders | Stationery Hub in Haldwani",
  description: "Shop school books, notebooks, pens, art materials and office supplies at Anandi Traders, Unchapul, Haldwani. Retail and wholesale enquiries welcome.",
  icons: { icon: "/favicon.svg" },
  openGraph: { title:"Anandi Traders · Stationery Hub", description:"Stationery, school supplies and wholesale orders in Haldwani.", images: ["/images/hero.webp"] },
}
export default function RootLayout({children}:{children: React.ReactNode}) {
  return <html lang="en-IN"><body>{children}</body></html>
}
