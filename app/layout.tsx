import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import { Fx } from "@/components/Fx";
import "./globals.css";

const sans = Bricolage_Grotesque({ variable: "--f-sans", subsets: ["latin"] });
const serif = Instrument_Serif({ variable: "--f-serif", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });
const mono = JetBrains_Mono({ variable: "--f-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Shahzaib Ahmad, full-stack developer and AI engineer",
  description: "I turn complex operations into software people rely on. Take the typing test on my 3D keyboard and leave your fingerprint.",
};
export const viewport: Viewport = { themeColor: "#f5f5f6" };
const early = `document.documentElement.dataset.js="";try{var s=JSON.parse(localStorage.getItem("sa")||"{}");if(s.v===2&&(s.auto?matchMedia("(prefers-color-scheme: dark)").matches:s.theme==="dark"))document.documentElement.dataset.theme="dark"}catch(e){}if(location.pathname==="/"&&!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.intro="wait";setTimeout(function(){var d=document.documentElement.dataset;if(d.intro==="wait")d.intro="go"},4500);setTimeout(function(){document.documentElement.dataset.intro="go"},14000)}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={`${sans.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: early }} /></head>
      <body>{children}<Fx /></body>
    </html>
  );
}
