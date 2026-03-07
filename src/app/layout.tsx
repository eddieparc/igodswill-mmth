import type { Metadata, Viewport } from "next";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "오더오더",
    template: "%s | 오더오더",
  },
  description: "같이 주문하자! 링크 하나로 단체 주문을 쉽고 빠르게.",
  openGraph: {
    type: "website",
    siteName: "오더오더",
    title: "오더오더",
    description: "같이 주문하자! 링크 하나로 단체 주문을 쉽고 빠르게.",
    locale: "ko_KR",
  },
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
