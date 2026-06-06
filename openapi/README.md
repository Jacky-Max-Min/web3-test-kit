# OpenAPI Specs

Orval 默认从 `${API_BASE_URL}/docs` 拉取 Swagger/OpenAPI 规范，并输出到 `src/api/generated`。

`/docs` 必须直接返回 JSON 或 YAML 规范。如果服务把 Swagger UI 放在 `/docs`，请改为实际规范地址，例如 `/docs-json`。

新增微服务时，为每个服务增加独立的 Orval entry，并输出到 `src/api/generated/<service>`。
