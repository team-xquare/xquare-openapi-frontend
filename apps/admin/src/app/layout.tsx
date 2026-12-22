import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import "./globals.css";
import EmotionRegistry from "./EmotionRegistry";
import AppLayout from "./AppLayout";
import { SIDEBAR_COLLAPSE_SCRIPT } from "../lib/sidebar-collapse";
import { THEME_SCRIPT } from "../lib/theme";
import { TITLE_TEMPLATE } from "../lib/title";

const pretendard = localFont({
  src: [
    { path: "./fonts/Pretendard-Regular.woff2", weight: "400" },
    { path: "./fonts/Pretendard-SemiBold.woff2", weight: "600" },
    { path: "./fonts/Pretendard-Bold.woff2", weight: "700" },
  ],
  display: "swap",
  variable: "--font-pretendard",
});

export const metadata: Metadata = {
  title: {
    default: "XQUARE DSM Open API 관리자",
    template: TITLE_TEMPLATE,
  },
  description: "Xquare School-Information Admin",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // 테마 스크립트가 html에 data-theme을 먼저 넣으므로 그 차이는 경고하지 않음
    <html lang="ko" className={pretendard.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* 사이드바를 접어 뒀으면 첫 화면부터 접힌 모양으로 그림 */}
        <script dangerouslySetInnerHTML={{ __html: SIDEBAR_COLLAPSE_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <EmotionRegistry>
          <AppLayout>{children}</AppLayout>
        </EmotionRegistry>
      </body>
    </html>
  );
}
