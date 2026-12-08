---
title: "AI数据鲸的成长笔记"
description: "10年以上后端开发经验，近6年深耕 AI 平台建设与数据处理。开放工作机会交流：bosiam@163.com"
---

# AI数据鲸的成长笔记

> **开放工作机会交流**：如有合适的岗位或技术交流机会，欢迎邮件联系 [bosiam@163.com](mailto:bosiam@163.com)（首页仅展示以下两个核心开源项目，持续更新中）。

## 个人简介

- **【定位】** 10年以上后端开发经验（近6年深耕 AI 平台建设和数据处理），拥有完整算法工程基础设施搭建经历，从 0 到 1 建设特征平台、AB 实验平台，深度参与推荐引擎和机器学习平台（MLOps）、Agent 智能体平台建设，擅长端到端交付，各平台均已在多个业务线规模化落地。
- **【技术栈】** Go / Java / Python；Flink、Spark、K8s、HBase、Kafka、Redis、ClickHouse、Hive。
- **【GitHub 项目】**
  - [github.com/bosiam/open-ab-agent](https://github.com/bosiam/open-ab-agent)（AB Agent，建设中）
  - [github.com/bosiam/open-data-agent](https://github.com/bosiam/open-data-agent)（Data Agent，建设中）

---

## 核心项目

### 1. Open AB Agent — A/B 实验设计与诊断智能体
**项目地址**：[github.com/bosiam/open-ab-agent](https://github.com/bosiam/open-ab-agent) ｜ **角色**：架构设计与核心开发（建设中）

- **架构与接入设计**：采用“LangGraph 外层编排 + 纯 Python 统计/规则内核”分层架构，将状态流转、缺数中断恢复（`interrupt` + `Checkpointer`）与底层计算解耦；按能力拆分元数据、指标字典、实验数据、图表输出（平台中立 `ChartSpec`）4 类 SPI 接口，支持用户手动上传及后续对接自研实验平台（`open-ab-platform`）、独立指标系统或 Data Agent。
- **确定性状态机与统计路由**：梳理意图识别、实验设计、统计学计算、问题诊断 4 个确定性状态机，所有关键节点强制加入缺失数据检查与反馈恢复机制；完成“实验拓扑 × 指标类型 × 样本量 × 分布”统计公式路由规格（覆盖 Z/Wilson/Fisher、Welch's t/Bootstrap/Hurdle、Delta Method 比率指标与相对 CI、CUPED、多重检验校正、多因素交互、序贯检验及 Cluster/Switchback），避免常见统计误用（如小样本正态近似、均值检验误切非参数检验）。
- **实验诊断与 LLM 边界控制**：结合业界重叠实验、SRM 诊断等实践，整理分层诊断流程及运行中冒烟、已完成报表对账、A/A 平台校验 3 类子模式，覆盖灰度放量分段 SRM、硬/软护栏区分、低触发率稀释与跨层交互等典型问题；明确 LLM 仅用于槽位抽取与报告润色，计算与判定完全由确定性代码执行，并设计数字一致性校验与模板回退机制。
- **多轮会话与测试方案**：设计工作态、对话滑动窗口与可选跨会话摘要三层记忆结构，支持多轮追问与上下文继承；围绕 IAA 游戏广告变现与留存场景，编写自动化测试方案与 56 条核心用例（覆盖统计公式对照、状态机路径、缺数门禁与幂等对称性），作为后续代码开发与 CI 回归基准。

---

### 2. Open Data Agent — 企业级大数据 AI Agent 平台
**项目地址**：[github.com/bosiam/open-data-agent](https://github.com/bosiam/open-data-agent) ｜ **角色**：架构师 & 核心开发（建设中）

- **总体架构**：设计控制面（`oda-hub`）与执行面（Skills → SPI）双平面模块化单体（4 包解耦，无厂商绑定），支持单进程极简启动与分布式拆分无缝切换，统一纳管 OLTP/OLAP 数据源、异构数据接入与 BI 交付。
- **确定性编排与治理**：基于 LangGraph `StateGraph` 实现 A/B/C 三路径自适应交付与单一 Release Bundle 异步审批（`interrupt`/`Command` 支持进程重启恢复），落地职责分离（SoD）、双角色 Tool RBAC、全系统禁止物理删除与 OLTP 主库防直查护栏。
- **上下文工程与多方言 SQL**：设计物理镜像/业务覆盖双表隔离、意图驱动按需元数据召回与 3 级检索演进（零向量库起跑平滑升级 `pgvector`）；基于 `sqlglot` 实现多方言 AST 校验/转译、跨引擎降级与报错自愈。
- **AI-Native 工程化与质量体系**：落地会话/Checkpoint/滑动窗口摘要持久化与 OTel/Langfuse 每步脱敏追踪；践行 Harness Engineering（`AGENTS.md` + `features.json` 跨会话单切片交付），以 AST 包边界与禁删校验 + Bandit 安全/复杂度 Lint + 严格 `mypy` + L1–L4 测试金字塔（30 项零 Token CI 门禁 + 真实多模型端到端 Eval 100% 通过）实现高可靠自治交付。
