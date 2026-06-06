# OpenAPI Specs

把各微服务的 Swagger/OpenAPI 文件放在这里，例如：

- `trade.yaml`
- `wallet.yaml`
- `user.yaml`

`orval.config.ts` 默认提供了 `trade.yaml` 示例配置。新增微服务时，为每个服务增加独立的 Orval entry，并输出到 `src/generated/<service>`。
