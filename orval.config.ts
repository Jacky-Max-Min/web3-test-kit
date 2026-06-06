import { defineConfig } from "orval";

export default defineConfig({
  trade: {
    input: {
      target: "./openapi/trade.yaml"
    },
    output: {
      target: "./src/generated/index.ts",
      schemas: "./src/generated/model",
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
