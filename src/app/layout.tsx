import type { Metadata, Viewport } from "next";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "매머드 같이주문",
  description: "매머드커피 효령로점 교회 단체주문 서비스",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="bg-zinc-100 font-sans antialiased">
        <div className="mx-auto min-h-dvh max-w-lg bg-zinc-50 shadow-[0_0_40px_rgba(0,0,0,0.06)]">
          <ToastProvider>{children}</ToastProvider>
        </div>
      </body>
    </html>
  );
}
