# tcm_frontend

中医脾胃专病辅助诊疗 · 医生端。Vue 3 + Vite + Element Plus + Pinia + vis-network。

## 开发

```bash
npm install
npm run dev      # http://localhost:5173，/api 与 /healthz 代理到 :8000
```

后端需另起（见 `tcm_backend/inference/docs/api.md` 的启动段），必须设置
`TCM_API_JWT_SECRET`（至少 16 字符）。首次联调可用 `/auth/register` 建一个账号：

```bash
curl -X POST localhost:8000/api/v1/auth/register \
  -H 'content-type: application/json' \
  -d '{"username":"doctor_demo","password":"pass12345","display_name":"演示医生"}'
```

## 构建与单端口演示

```bash
npm run build    # 产物在 dist/
```

后端用同一个目录托管即可（一个进程、一个端口）：

```bash
export TCM_API_WEB_DIR=D:/workspace/src/tcm_frontend/dist
uvicorn tcm_api.app:create_app --factory --port 8000 --workers 1
# 打开 http://localhost:8000 ，登录后进工作台
```

未设置 `TCM_API_WEB_DIR` 时后端不托管页面，`/api/*` 仍正常。

## 测试

```bash
npm run test -- --run
```

只覆盖纯逻辑：SSE 帧解析、轮次状态机、病历模板绑定（`renderBindHtml` 用 jsdom）。
UI 与端到端靠手工验收清单（见下）。

## 目录

```
src/
├── api/        http（拦截器/Bearer/401 跳登录）auth sessions patients catalog graph
├── stores/     auth sessions run catalog
├── lib/        sse run-events emr-template pulse/（气黄脉诊 SDK 与 engine）
├── router/     /login  /  /graph  /health  /review
├── layouts/    AppShell（左导航 + 主区）
├── views/      LoginView WorkspaceView GraphPage HealthPage ReviewPage
└── components/ shell（导航/会话列表/新建）chat（对话/气泡/轨迹/输入）
                panel（阶段条/证据/辨证/方剂/病历/轨迹）
                inputs（原子选择器/脉象仪）graph（画布）
```

## 一期范围

登录、会话工作台（对话 + 推理面板 + 证据编辑）、病历（Agent 生成 / 编辑 / 下载）、
知识图谱预览。健康管理与疗效回溯为二期占位页。

## 手工验收清单

| # | 动作 | 期望 |
|---|---|---|
| 1 | 未登录访问 `/` | 跳登录页 |
| 2 | 登录 | 进工作台，左侧四个入口可切 |
| 3 | 新建患者并建会话 | 列表出现一行，状态"待录入" |
| 4 | 输入"胃脘痞满，遇冷加重" | 逐字输出，工具折叠条出现在气泡下，证据页签增加原子 |
| 5 | 加一个舌象、一个脉象原子 | 证据按轴分组，来源显示"医生" |
| 6 | 等出方 | 辨证/方剂页签有证型与主方 |
| 7 | 说"生成病历" | 病历页签出现预览，表头有姓名/年龄 |
| 8 | 改医嘱并保存，下载 Word/Markdown | 文件可打开，为保存后版本 |
| 9 | 刷新页面 | 会话恢复，病历仍在（列表带"病历"标记） |
| 10 | 生成中刷新 | 显示"正在生成…"并继续追加，不轮询 |
| 11 | 从证据页签跳图谱 | 显示该会话的证型邻域 |
| 12 | 切到健康/回溯 | 显示第二期说明页 |

## 已知限制

- 方剂页签只展示方名/证型/备选/警示：快照未带组成与用法，完整处方在病历页签。
- 脉象仪需本机运行脉诊服务（`ws://127.0.0.1:5885`）；初赛用手动选脉象原子。
- 舌象图片上传与识别未接入（`tcm_tongue` 尚未进 API），当前手动选舌象原子。
- 打包未做 chunk 拆分（Element Plus 全量引入），首屏 JS 约 1.1MB，演示可接受。
