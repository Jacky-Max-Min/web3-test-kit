import { defineConfig } from "orval";
import { env } from "./src/config/env";

const openApiTarget = `${env.API_BASE_URL.replace(/\/+$/, "")}/docs`;

export default defineConfig({
  trade: {
    input: {
      target: openApiTarget
    },
    output: {
      target: "./src/api/generated/index.ts",
      schemas: "./src/api/generated/model",
      client: "axios",
      mode: "tags-split",
      clean: true,
      override: {
        mutator: {
          path: "./src/api/orvalMutator.ts",
          name: "orvalRequest"
        }
      }
    }
  }
});
