import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "AI Job Hunt Copilot",
  description: "Track applications, emails, deadlines, and resume match scores in one place.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-neutral-50 text-neutral-900">
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full">{children}</main>
        </div>
      </body>
    </html>
  );
}
