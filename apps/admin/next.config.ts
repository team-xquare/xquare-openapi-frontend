import path from "node:path";
import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

const nextConfig: NextConfig = {
  // Docker 이미지에 필요한 파일만 담은 .next/standalone을 만듦
  output: "standalone",
  // 모노레포 루트까지 추적해야 packages/api와 루트 node_modules가 standalone에 들어감
  outputFileTracingRoot: path.join(__dirname, "../../"),
  /* config options here */
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // packages/api는 TypeScript 소스 그대로라 앱 빌드에서 같이 변환
  transpilePackages: ["@xquare/api"],
};

export default function config(phase: string): NextConfig {
  // 배포용 이미지(Dockerfile이 STRICT_BUILD=1을 켬)에서 서버 주소가 빠지면 스테이징 주소가
  // 조용히 번들에 들어가 운영 데이터가 스테이징 DB로 가므로 빌드를 멈춤
  if (
    phase === PHASE_PRODUCTION_BUILD &&
    process.env.STRICT_BUILD === "1" &&
    !process.env.NEXT_PUBLIC_API_BASE_URL?.trim()
  ) {
    throw new Error(
      "NEXT_PUBLIC_API_BASE_URL이 없습니다. 배포용 빌드에는 백엔드 서버 주소가 꼭 필요해요. --build-arg NEXT_PUBLIC_API_BASE_URL=<백엔드 주소>를 넣고 다시 빌드해 주세요.",
    );
  }

  // 403 화면의 "Open API 문서로" 주소는 빌드할 때 들어가므로,
  // 값 없이 빌드해서 배포 화면이 로컬 주소를 가리키지 않도록 빌드를 멈춤
  if (
    phase === PHASE_PRODUCTION_BUILD &&
    !process.env.NEXT_PUBLIC_OPEN_API_DOCS_URL
  ) {
    throw new Error(
      "NEXT_PUBLIC_OPEN_API_DOCS_URL이 없습니다. 403 화면의 'Open API 문서로' 링크가 가리킬 user 앱 주소를 넣고 빌드해 주세요.",
    );
  }

  return nextConfig;
}
