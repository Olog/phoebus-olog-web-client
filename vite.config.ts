import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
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
    plugins: [svgr(), react()],
    resolve: {
      alias: {
        src: "/src",
        config: "/src/config",
        components: "/src/components",
        views: "/src/views",
        hooks: "/src/hooks",
        providers: "/src/providers",
        features: "/src/features",
        api: "/src/api",
        lib: "/src/lib",
        mocks: "/src/mocks",
        stories: "/src/stories",
        "test-utils": "/src/test-utils"
      }
    },
    test: {
      setupFiles: "./src/setupTests.ts",
      environment: "jsdom",
      coverage: {
        reporter: ["lcov", "text"]
      },
      outputFile: "coverage/sonar-report.xml"
    }
  };
});
