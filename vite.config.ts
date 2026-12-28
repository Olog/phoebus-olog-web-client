import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    base: env.VITE_APP_PUBLIC_PATH ?? "/",
    server: {
      port: 3000,
      open: true,
      proxy: {
        "/Olog": {
          target: env.OLOG_PROXY_TARGET || "http://localhost:8080",
          changeOrigin: true,
          secure: false
        }
      }
    },
    build: {
      outDir: "build",
      emptyOutDir: true
    },
    plugins: [
      svgr(),
      react({ babel: { plugins: ["babel-plugin-react-compiler"] } })
    ],
    resolve: {
      alias: {
        "@": "/src"
      }
    }
  };
});
