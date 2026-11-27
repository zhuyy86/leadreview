# 朱奕宇

远程软件开发｜接口集成、自动化与测试

[邮箱](mailto:zhuyy8612@gmail.com) · [GitHub 作品集](https://github.com/zhuyy86/leadreview/blob/main/PROFILE.md) · 海口（UTC+8）· 每周 20 小时 · 可立即开始

承接数据导入、接口联调、回归测试与后台任务等软件模块。可按书面需求协作，交付代码、可复跑的检查和运行说明。

## 工作经历

**中国电信｜创新产品运营中心** · 2026.06 至今

- 参与 AI 和物联网应用交付支撑，复现设备输入、配置、识别输出及事件通知异常，通过调整条件和复测定位问题环节。
- 记录预期与实际行为、复现步骤和复测结果，供技术与运营团队排查和跟进。

## 工程作品

**Intake QA｜表单到 CRM 的集成测试** · [源码与验证](https://github.com/zhuyy86/leadreview/tree/main/intake-qa)
- 实现响应式表单及 Node.js 接收接口，用 Ajv 校验请求数据和模拟 CRM 回执。
- 本地通过 11 项 Playwright 检查，覆盖接口、桌面 Chromium 和移动端视口。模拟 CRM 已写入但回执丢失，验证重试复用原记录。

**RunLedger｜Webhook 投递与故障恢复** · [源码与测试](https://github.com/zhuyy86/leadreview/tree/main/runledger)
- 用 Node.js 和 SQLite 实现投递队列、任务租约与失败重试，提供操作台查看投递记录并回放失败任务。
- 本地提交 200 次，其中 100 次重复，最终产生 100 条投递和 100 条接收记录。独立测试验证工作进程退出和接收端故障后的恢复。

**OrderCheck｜订单导入校验** · [源码与测试](https://github.com/zhuyy86/ordercheck)
- 校验 CSV/XLSX 订单数据、隔离冲突记录，并生成可追溯到原始行的七工作表 Excel 报告。仓库记录 78 项测试和上游归属。

## 技能与教育

**技能** · JavaScript、Node.js、Python、SQL/SQLite、HTTP/JSON API、Playwright、JSON Schema、pandas、Excel 报表、Git

**教育** · 香港城市大学，电子资讯工程硕士（2026） · 中山大学，航空航天工程学士（2025）

**语言** · 中文母语 · 英语 CET-6 505 分 · 英文授课硕士项目
