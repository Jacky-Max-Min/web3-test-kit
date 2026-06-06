# web3-test-kit

通用 TypeScript 自动化测试框架，面向后端接口、OpenAPI SDK、EVM 链交互、智能合约、Event、数据库对账和微服务集成测试。

框架本身不承载业务逻辑。业务流程应写在 `tests/<business-module>` 目录下，例如 `tests/wallet`、`tests/trade`、`tests/staking`。

## Tech Stack

- TypeScript strict mode
- Vitest
- Axios
- Orval
- Viem
- Ethers v6
- Prisma ORM
- SQLite
- dotenv

## Directory Boundaries

- `src/api`: Axios 实例、请求封装、认证、拦截器，不放业务逻辑。
- `src/api/generated`: Orval 生成的 OpenAPI SDK，不允许手工修改。
- `src/chain`: Viem client、合约 helper、event helper、签名 helper，不放业务逻辑。
- `src/db`: Prisma Client、repository、测试过程数据。
- `src/fixtures`: 默认配置、测试钱包、mock 数据。
- `src/utils`: UUID、BigInt、Retry、Wait、Time 等通用工具。
- `reports`: 测试报告输出目录。
- `tests`: 按业务模块组织测试。

## Commands

建议使用 Node.js `>=22.18.0`。这是为了匹配当前 Orval/Vitest 安全修复版本的 engine 要求。

```bash
npm install
npm run db:generate
npm run db:deploy
npm run typecheck
npm test
npm run generate:openapi
```

## OpenAPI SDK

优先使用 `src/api/generated` 下由 Orval 生成的 SDK：

```ts
import { createOrder } from "@/api/generated/trade";
```

仅在 SDK 不满足测试需求时，才直接使用 `src/api` 中的 Axios client。

`orval.config.ts` 从 `${API_BASE_URL}/docs` 读取 OpenAPI 文档。该地址必须直接返回 JSON 或 YAML 规范，不能只返回 Swagger UI HTML。

## Test Run Tracking

数据库只保留 `test_runs` 表。使用 `track` 自动记录执行状态，测试成功时标记 `passed`，异常时标记 `failed` 并继续抛出原异常：

```ts
const database = createDatabase();
const testRuns = new TestRunRepository(database);

await testRuns.track({ name: "create order" }, async (run) => {
  // 执行业务测试，run.id 可用于日志和报告关联。
});

await database.$disconnect();
```

## Concurrent Tests

固定总次数：

```ts
const result = await runConcurrentTest(
  async ({ iteration }) => {
    await apiClient.post("/orders", { clientOrderId: `load-${iteration}` });
  },
  { totalRuns: 1_000, concurrency: 20 },
  { minSuccessRate: 0.99, maxP95DurationMs: 500 }
);
```

固定总时间：

```ts
await runConcurrentTest(
  async () => apiClient.get("/health"),
  { durationMs: 60_000, concurrency: 10 },
  { maxFailures: 0, minRequestsPerSecond: 50 }
);
```

结果包含总数、成功数、失败数、成功率、吞吐量以及 p50/p95/p99 延迟。固定时间模式到期后停止派发新任务，并等待已开始的任务完成。错误样本默认最多保存 100 条，可通过 `maxRecordedErrors` 调整，避免高失败量测试占用过多内存。

## Blockchain Rules

- Viem 负责链访问：`readContract`、`writeContract`、`simulateContract`、`waitForTransactionReceipt`。
- Ethers 负责 ABI 工具：`Interface`、`parseLog`、`encodeFunctionData`、`decodeFunctionResult`、EIP-712。
- 所有链上数值在 TypeScript 中使用 `bigint`，入库前转为 `string`。

## Reconciliation Rules

数据对账优先使用 `clientOrderId`、`txHash` 等稳定业务键。避免把 `timestamp`、`amount`、数组顺序作为唯一匹配条件。
