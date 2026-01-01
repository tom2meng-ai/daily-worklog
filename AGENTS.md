# AGENTS.md（Daliy Worklog 项目指令模板）

## 项目概述
你在维护一个 Local-first Web App：Daliy Worklog（创业日志作战系统）。
目标：极简/标准日志 + 项目切换（配置化渠道/指标）+ 复盘 Markdown + 成就系统。
技术栈：Vite + React + TypeScript + Tailwind + IndexedDB（Dexie）。
原则：小步提交、可运行增量、每次改动可验证、优先可用性而非完美。

## 开发工作流（必须遵守）
1) 先输出 Plan（步骤+涉及文件+风险点+验收方式），再写代码。
2) 每次只做一个最小任务（例如“完成 Today 保存到 Dexie”），避免大爆改。
3) 代码完成后必须运行：
   - npm install（首次）
   - npm run dev（本地验证）
   - npm run build（如存在）
   - npm run lint（如存在）
4) 输出内容必须包含：
   - 变更文件列表
   - 如何手动验证（点击路径/输入示例）
   - 如有数据迁移，说明兼容策略

## 安全与限制
- 禁止使用任何“yolo/绕过审批/无沙盒”模式。
- 不得删除用户数据：任何清库/重置必须加 UI 二次确认 + 导出提示。
- 不允许引入不必要的大型依赖；新增依赖需说明必要性与替代方案。
- 不允许提交 secrets、token、个人信息。

## 目录结构（建议）
- src/pages/*：路由页面
- src/components/*：UI 组件（按 today/logs/review/achievements/data/settings 分组）
- src/db/*：Dexie 初始化、表结构、迁移
- src/repo/*：Repository 接口与实现（UI 不直接碰 Dexie）
- src/services/*：复盘聚合、成就引擎（纯函数优先）
- src/types/*：TS 类型定义
- src/utils/*：工具函数（日期、聚合、导出等）

## 核心约定（必须）
### 1) 项目配置化
- Project 表定义 channels / metricsSchema / deliverableTypes / dailyGoals
- DailyEntry 必含 projectId 与 date
- metrics 为动态结构：metrics[channelId][metricKey]

### 2) 本地存储
- 使用 Dexie（IndexedDB）
- Entry 唯一键为 [projectId+date]（或 id=projectId:date）
- 常用统计字段扁平化 idx_*（如 idx_deepMin, idx_focusScore, idx_revenue）

### 3) 复盘输出
- Review 通过项目 metricsSchema 聚合（sum/avg/max）
- 生成 Markdown 文本（周/月/季）并支持一键复制

### 4) 成就系统
- 事件驱动：ENTRY_SAVED / DELIVERABLE_ADDED / EXPERIMENT_ADDED / REVIEW_GENERATED
- 支持 scope：global 与 project:<id>
- 保存后满足条件用 Toast 提示（可在设置中关闭）

## UI/UX 基线
- 极简模式：6行表单，30秒可保存
- 标准模式：可折叠区块（交付物/实验/信号/时间）
- 所有数字字段允许为空；保存时做温和校验（关键交付必填可开关）
- 错误提示明确（例如 Dexie 打开失败、导入 JSON 格式错误）

## 任务示例（你可以照此拆解）
- T1：初始化 Vite+React+TS+Tailwind；基础路由与 AppShell
- T2：Dexie DB + Projects/Entries 表；Settings 默认值
- T3：/today 极简表单保存/读取（按 projectId+date）
- T4：/logs 列表 + 搜索/过滤（先做关键词搜索与范围）
- T5：/review 周报聚合 + Markdown 复制
- T6：导入导出 JSON/CSV；清空数据二次确认
- T7：成就事件与 8–12 个徽章（Toast + 成就墙）

## 输出格式偏好
- 先 Plan（bullet list）
- 再给 patch/代码
- 最后给验证步骤（step-by-step）

## LogOps 约定补充（以本节为准，若与上文冲突）

### 页面与路由（MVP）
- AppShell（顶部/侧边导航），导航：Today / Logs / Review / Achievements / Data / Settings
- 路由：
  - /today：今日记录（日期选择、项目选择、模式切换：极简/标准、保存）
  - /logs：日志列表（按日期倒序，能点进去编辑）
  - /logs/:date：指定日期编辑
  - /review：复盘中心（周范围聚合，生成 Markdown，一键复制）
  - /achievements：成就墙（最小展示：已解锁 + 进度）
  - /data：导入/导出 JSON（全量备份/恢复）+ 清空（二次确认）
  - /settings：设置（默认模式、强制关键交付、成就开关、当前项目）

### 今日记录表单（极简模式必须实现，6 行）
1) keyDeliverable（必填，是否强制由 settings 控制）
2) 动态指标 metrics（根据当前项目 metricsSchema 自动渲染输入框；数字/文本）
3) 六阶段一句话（需求/验证/MVP/流量/反馈/迭代，可选文本区）
4) blockers（可选）
5) focusScore 0-10（可选）
6) tomorrow.keyDeliverable（可选）

标准模式（占位/折叠区块即可）：Top3、deliverables、experiments、signals、focus 时间、energyScore、tags

### 项目系统（最小版本）
- 建立 Projects 表，内置两个默认项目配置：
  - A) 小红书虚拟产品（proj_xhs）：channels xhs/biz；xhs 指标 impressions/likes/saves/comments/follows/dms；biz 指标 orders/revenue/aov
  - B) AI 上线网站（proj_web）：channels web/seo/biz；web 指标 deploys/pv/uv/signup/activation；seo 指标 impressions/clicks/ctr/position；biz 指标 revenue
- UI 必须支持 ProjectPicker，切换项目后 Today 表单 metrics 随之变化
- DailyEntry 必须带 projectId 与 date

### 数据模型（TypeScript）
- 定义 Project / DailyEntry / Stage / AchievementEvent / AchievementProgress / AchievementUnlocked / AppSettings 类型
- DailyEntry.metrics 为动态对象：metrics[channelId][metricKey]
- 保存 DailyEntry 时写 idx_* 扁平字段（至少 idx_deepMin, idx_focusScore, idx_revenue；revenue 从 metrics 中按项目映射提取，没有则 0）

### Dexie/IndexedDB（最小）
- 创建 src/db/logopsDb.ts（或类似），提供迁移友好结构（version 1 足够）
- tables:
  - projects
  - entries（复合索引 [projectId+date]）
  - achievement_events
  - achievement_progress（复合 [id+scope]）
  - achievement_unlocked（复合 [id+scope]）
  - settings（单条）
  - meta（可选）

### Repository 层（必须实现）
UI 不能直接调用 Dexie：
- ProjectRepository：list/get/upsert/delete
- EntryRepository：getByDate/upsert/delete/listRange/listRecent/search（search 先实现 q + 日期范围 + hasExperiment + projectId）
- SettingsRepository：get/set
- AchievementRepository：addEvent/listUnlocked/getProgress/upsertProgress/unlock

### 复盘（最小实现）
- /review 默认本周 + 当前项目
- 从 entries 取本周数据
- 按项目 metricsSchema 聚合（sum/avg/max）输出 SummaryCards（先文本/数字即可）
- 生成周报 Markdown（固定 7 问骨架），一键复制到剪贴板
- 生成 REVIEW_GENERATED 事件（用于成就）

### 成就系统（最小实现）
- 成就开关 settings.achievementsEnabled
- 保存 entry 时发 ENTRY_SAVED 事件
- 最少 6 个徽章：连续记录 3/7；当天有交付（keyDeliverable 非空）首次；当天实验 1 首次（标准模式占位可先不解锁）；周报生成首次
- Toast 提示（最简实现）+ /achievements 展示已解锁与进度

### 导入导出（最小实现）
- /data 导出 JSON（projects/entries/settings/achievement_* 全量）
- 导入 JSON（覆盖即可，但要确认提示）
- 清空数据（二次确认 + 建议先导出）

### 工程约束
- 可运行：npm install + npm run dev
- 代码组织清晰：src/pages, src/components, src/db, src/repo, src/services, src/types
- 任何新增依赖要解释原因；默认用原生能力（Clipboard API 等）
- 输出必须包含：如何启动、如何验证每个页面的步骤、关键文件列表

### 工程约束（补充，优先级更高）
1) 必须可运行：npm install && npm run dev；如有 build/lint/test 也要通过并在输出中说明执行结果。
2) 小步迭代：每次只实现一个最小里程碑，避免大范围重构；提交/输出要能按页面逐项验收。
3) 目录与职责清晰：src/pages, src/components, src/db, src/repo, src/services, src/types, src/utils；UI 不允许直接调用 Dexie，必须走 repo。
4) 依赖最小化：除 Dexie、React Router 外尽量不新增依赖；如必须新增，先说明为什么必要/替代方案，并控制体积。
5) 安全：禁止 yolo/绕过审批；任何清空/覆盖导入必须二次确认，并建议先导出备份。
6) 数据兼容：IndexedDB schema 需要 version 1；如后续可能迁移，预留 meta/version 字段；导入 JSON 时做基本校验（字段缺失要容错）。
7) 类型优先：TypeScript 类型完整；避免 any；对本地存储读写做 runtime 容错（undefined/null）。
8) 输出要求：每次输出必须包含 (a) Plan（步骤+文件清单+风险点+验收方式）(b) 变更文件列表 (c) 启动方式 (d) 每个页面的手动验证步骤。
