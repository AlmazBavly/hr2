import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Указываем пакеты для транспиляции
  transpilePackages: ['@radix-ui/react-radio-group'],
};

export default nextConfig;
