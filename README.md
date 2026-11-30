# tcm_frontend

中医脾胃专病辅助诊疗 · 医生端。Vue 3 + Vite + Element Plus + Pinia + vis-network。

## 快速开始

```bash
npm install
npm run dev      # http://localhost:5173，/api 与 /healthz 代理到 :8765（本地客户端）
```

后端需另起（见 [推理后端 API 文档](https://github.com/a-littlebit/tcm_inference_backend/blob/main/docs/api.md) 的启动段），必须设置 `TCM_API_JWT_SECRET`（至少 16 字符）。首次联调可用 `/auth/register` 建账号：

```bash
curl -X POST localhost:8000/api/v1/auth/register \
  -H 'content-type: application/json' \
  -d '{"username":"doctor_demo","password":"pass12345","display_name":"演示医生"}'
```

走本地舌象时，`/api`、`/healthz` 由 vite 代理到 `tcm_backend/client` 的 8765，不是 8000——否则走不到本地舌象接口。

## 构建与单端口演示

```bash
npm run build    # 产物在 dist/
```

后端用同一个目录托管即可（一个进程、一个端口）：

```bash
# 在 tcm 工作区根目录执行；若从 tcm_backend/inference 根目录执行，路径用 ../../tcm_frontend/dist
export TCM_API_WEB_DIR=tcm_frontend/dist
uvicorn tcm_api.app:create_app --factory --port 8000 --workers 1
# 打开 http://localhost:8000 ，登录后进工作台
```

未设置 `TCM_API_WEB_DIR` 时后端不托管页面，`/api/*` 仍正常。

## 测试

```bash
npm run test -- --run
```

只覆盖纯逻辑：SSE 帧解析、轮次状态机、病历模板绑定（`renderBindHtml` 用 jsdom）、趋势折线坐标换算、体质建议文案映射、回溯 store。UI 与端到端靠手工验收清单。

## 目录结构

```
src/
├── api/        http auth sessions patients catalog graph scales constitution review tongue
├── stores/     auth sessions run catalog patients review constitution capabilities
├── lib/        sse run-events emr-template pulse/（脉诊 SDK）review/chart（折线坐标）
│               constitution/advice（建议文案）tongue/summary catalog/search
├── router/     /login  /  /patients/:id  /patients/:id/visit/:sid  /graph  /review
├── layouts/    AppShell（左导航三项 + 主区）
├── views/      LoginView PatientListPage PatientDetailPage WorkspaceView
│               GraphPage ReviewEntry ReviewDashboard
└── components/ shell（导航/会话列表）patient（患者卡片）chat（对话/气泡/轨迹/输入）
                panel（阶段条/证据/辨证/方剂/病历/轨迹）review（时间轴/趋势/脉象/建议）
                scale（量表）constitution（体质跳题）inputs（原子/脉象仪）graph（画布）
```

## 一期 / 二期范围

一期：登录、会话工作台（对话 + 推理面板 + 证据编辑）、病历（Agent 生成 / 编辑 / 下载）、知识图谱预览。

二期：主入口改为「患者列表 → 患者详情」，四个页签——时间轴（证型/主方/量表分/脉象名/舌象增删 + 三段趋势）、体质自检、量表、脉象。44 题量表只发答案、分数后端算；体质自检是后端无状态跳题树；调方建议按 `modifications.when_atoms` 命中证据给随症加减，跨次只做四象限判断。一期 `WorkspaceView` 降级为「本次就诊」子页，必须带 `patient_id`。

## 手工验收清单

| # | 动作 | 期望 |
|---|---|---|
| 1 | 未登录访问 `/` | 跳登录页 |
| 2 | 登录 | 进患者列表，左侧三个入口可切 |
| 3 | 新建患者并建会话 | 列表出现一行，状态"待录入" |
| 4 | 输入"胃脘痞满，遇冷加重" | 逐字输出，工具折叠条在气泡下，证据页签增加原子 |
| 5 | 加舌象、脉象原子 | 证据按轴分组，来源显示"医生" |
| 6 | 等出方 | 辨证/方剂页签有证型与主方 |
| 7 | 说"生成病历" | 病历页签出现预览，表头有姓名/年龄 |
| 8 | 改医嘱并保存，下载 Word/Markdown | 文件可打开，为保存后版本 |
| 9 | 刷新页面 | 会话恢复，病历仍在（列表带"病历"标记） |
| 10 | 生成中刷新 | 显示"正在生成…"并继续追加，不轮询 |
| 11 | 从证据页签跳图谱 | 显示该会话的证型邻域 |
| 12 | 切到回溯 | 无 patient 参数时回患者列表选人 |
| 13 | 患者详情 → 新建就诊 → 对话 | 进「本次就诊」，顶部可返回患者 |
| 14 | 出方后点时间轴卡片「调方建议」 | 显示方剂组成/用法，命中加减规则带原子依据 |
| 15 | 填 44 题量表并提交 | 显示后端总分与五领域/九因子分，刷新仍是同一分数 |
| 16 | 体质自检跳题（A 否、C 是、F 是） | 判定中度·脾胃虚寒，按 advice_key 显示建议 |
| 17 | 回时间轴 | 卡片有量表分/脉象名/舌象标签；右侧三段趋势一致 |
| 18 | 再开一次就诊造第二条数据 | 时间轴有两段，舌象增删标签正确（首诊 removed 为空） |
| 19 | 冻结会话补记量表 | 提交成功，患者列表 `last_scale_total` 更新 |
| 20 | 用脉象仪获取报告 | 「脉象」页签出现结构化记录，详情可见寸关尺与报告 ID |
| 21 | 点左导航「回溯」 | 停留在回溯页列出患者；点卡片进 `/review/:id` |
| 22 | 时间轴卡片点「查看病历」 | 跳到该次就诊并直接选中「病历」页签 |
| 23 | 回溯分析页 | 只读：概览数字 + 三段大趋势图 + 就诊对比 + 体质记录，无新建/编辑按钮 |
| 24 | 回溯页点「打开患者档案」 | 跳到患者详情四页签，有编辑资料与新建就诊 |
| 25 | 自检走到补充题 | 题干是「最近是否有易醒 / 多梦 / 失眠？」等具体描述 |
| 26 | 自检结果页 | 食疗/理疗/禁忌三项是可点卡片，左侧 ▶ 点开旋转展开 |

## 已知限制

- 方剂组成/用法由 `GET /sessions/{id}/advice` 补齐；未出方显示「尚未出方」。
- 脉象仪需本机脉诊服务（`ws://127.0.0.1:5885`）；初赛手动选脉象原子。
- 舌象上传与识别未接入 API；对比退化为时间轴 `L1-T*` 原子增删标签，图片位置只留占位。
- 未做 chunk 拆分（Element Plus 全量引入），首屏 JS 约 1.1MB，演示可接受。
- 体质自检「重度失调」与「湿热蕴脾」按旧阈值不可达（总分上限 6），分支与文案保留。

## 文档导航与资产获取

- 文档清单：[docs/INDEX.md](docs/INDEX.md)
- 资产：本项目无网盘资产。
