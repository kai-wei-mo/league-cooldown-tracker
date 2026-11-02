import path from "node:path";
import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const pkg = JSON.parse(
  readFileSync(path.resolve(__dirname, "package.json"), "utf8"),
) as { version: string };

export default defineConfig(({ mode }) => {
  const appVersion =
    mode === "development"
      ? "dev"
      : process.env.APP_VERSION?.trim() || pkg.version;

  return {
    plugins: [react()],
    publicDir: path.resolve(__dirname, "../assets"),
    define: {
      __APP_VERSION__: JSON.stringify(appVersion),
    },
    server: {
      port: 5173,
    },
  };
});
