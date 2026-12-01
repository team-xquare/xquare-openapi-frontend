import path from "node:path";
import type { NextConfig } from "next";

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

export default nextConfig;
