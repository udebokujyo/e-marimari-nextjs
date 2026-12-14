import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 読み上げページのアドレスを /reading から /listening に変えたので、古いアドレスから転送する
  async redirects() {
    return [{ source: "/reading", destination: "/listening", permanent: true }];
  },
};

export default nextConfig;
