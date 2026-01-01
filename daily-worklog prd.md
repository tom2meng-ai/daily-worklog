# Daily Worklog PRD（精简版，Local-first 创业日志）

## 1. 定位
一个“创业 OS”：底座固定为闭环【需求-验证-MVP-流量-反馈-迭代】，上层支持“项目切换”（本月小红书/下月AI建站等）。

## 2. 技术栈
Vite + React + TypeScript + Tailwind + IndexedDB（Dexie），离线可用、本地存储、无需后端。

## 3. 目标（MVP）
- 极简模式 30 秒完成记录；标准模式 3–5 分钟完成。
- 数据本地保存（IndexedDB），断网可用。
- 一键生成周/月/季复盘 Markdown 并复制。
- 成就系统提供正反馈（可关闭）。
- 项目可切换：不同渠道/指标/交付物类型可配置，复盘框架不变。

## 4. 页面与路由
- /today：今日记录（日期+项目+模式切换、保存、Markdown预览可选）
- /logs：列表（搜索/过滤、进入编辑）
- /logs/:date：指定日期编辑
- /review：复盘（周/月/季/自定义范围；按项目或全项目）
- /achievements：成就墙（解锁+进度）
- /data：导入/导出/清空
- /settings：设置（默认模式、强制交付、成就开关、每日目标、当前项目）

## 5. 今日记录字段
极简（6行）：
1) 关键交付 keyDeliverable（必填） 2) 动态指标 metrics（按项目配置渲染）
3) 六阶段一句话（可选）4) 最大卡点 blockers 5) 专注分 focusScore(0-10)
6) 明日关键交付 tomorrow.keyDeliverable
标准模式额外：
- Top3（含阶段标签）、交付物 deliverables、实验 experiments、用户信号 signals
- 时间 focus（深度/浅/分心）、能量 energyScore(0-10)、标签 tags

## 6. 项目系统（Project）
目的：换项目不改代码结构，只换配置。
Project 包含：
- channels[{id,name}]
- metricsSchema: 每个channel的指标定义（key/label/type/aggregate=sum|avg|max）
- deliverableTypes[{id,label}]
- dailyGoals{deliverableMin,experimentMin,deepMin}
DailyEntry 增加 projectId；metrics 采用动态结构：
metrics[channelId][metricKey] = number|string

## 7. 复盘（Review）输出
范围：周/月/季/自定义；项目：当前/全部。
汇总：
- 指标：按 schema 聚合（sum/avg/max）+ 日均（可选对比上期）
- 交付物：按 typeId 统计
- 实验榜单：按 metricValue / revenue / dms 等排序（缺省用最高指标日）
- 卡点Top：blockers 词频 Top3/Top5
- 用户信号Top：signals 词频/手动挑选
输出：Markdown 周报（固定7问）一键复制。

## 8. 成就系统（可关闭）
事件驱动：ENTRY_SAVED / DELIVERABLE_ADDED / EXPERIMENT_ADDED / REVIEW_GENERATED。
成就分 scope：global（通用）与 project:<id>（项目）。
MVP徽章建议：
- 连续记录 3/7/14/30；连续7天有关键交付
- 当天交付≥1（累计10/50）；当天实验≥1（累计10/30）；一周实验≥5
- 完成本周周报（连续4周）；深度≥60/120/180
反馈：保存后 Toast + 成就墙进度条。

## 9. 数据管理
- 导出：JSON（全量：projects/entries/achievements/settings）、CSV（按日关键指标）、Markdown（周/月/季）
- 导入：JSON（合并或覆盖）
- 清空本地数据（二次确认）

## 10. 数据模型（要点）
- Entry 唯一键：projectId + date（或 id=projectId:date）
- 为查询/统计扁平化 idx_*：idx_deepMin/idx_focusScore/idx_revenue（按项目映射）

## 11. 验收标准（MVP）
- 能创建/编辑/删除某日记录；刷新页面数据不丢（IndexedDB）
- /review 本周可生成Markdown并复制；/data可导入导出恢复
- 切换项目后：指标字段/交付物类型变化；复盘可按项目筛选
- 成就满足条件弹Toast；/achievements可查看解锁与进度
