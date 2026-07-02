import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "HAXE Python Labs — Learn • Practice • Build • Master Python",
  description: "The most comprehensive online Python learning platform. Interactive labs, 5000+ problems, real code execution, certificates, and more.",
  keywords: ["Python", "Learn Python", "Python Labs", "Coding", "Programming"],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-surface text-white antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
