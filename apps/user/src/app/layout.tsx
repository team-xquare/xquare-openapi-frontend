import type { Metadata } from "next";
import { Suspense } from "react";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import { Roboto_Mono } from "next/font/google";
import "./globals.css";
import AppLayout from "./AppLayout";
import EmotionRegistry from "./EmotionRegistry";
import { THEME_SCRIPT } from "@/lib/theme";

const pretendard = localFont({
  src: [
    { path: "./fonts/Pretendard-Regular.woff2", weight: "400" },
    { path: "./fonts/Pretendard-SemiBold.woff2", weight: "600" },
    { path: "./fonts/Pretendard-Bold.woff2", weight: "700" },
  ],
  display: "swap",
  variable: "--font-pretendard",
});

// 코드 블록용 고정폭 폰트
const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-roboto-mono",
});

export const metadata: Metadata = {
  title: "XQUARE Open api",
  description: "Xquare School-Information Access Module",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // 테마 스크립트가 html에 data-theme을 먼저 넣으므로 그 차이는 경고하지 않음
    <html
      lang="ko"
      className={`${pretendard.variable} ${robotoMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <EmotionRegistry>
          <Suspense fallback={null}>
            <AppLayout>{children}</AppLayout>
          </Suspense>
        </EmotionRegistry>
      </body>
    </html>
  );
}
