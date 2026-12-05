# Agent 协作仓库模板

给"自己不太写代码、主要靠 AI agent（Codex、Claude Code 等）干活"的个人开发者用的仓库模板。

它把一个仓库里该有的协作规矩、代码审查、发布和回滚先定好，写成 agent 读得懂、会照做的文件。套上之后，写代码、测试、开 PR、等审查、合并、上线都交给 agent 端到端完成，**你只在需要做决定的时候出场**。

这套规矩是从作者两个长期用 agent 维护的业余项目里提炼出来的，每一条背后都有真踩过的坑。

## 适合谁

- 有想法、能说清楚要什么，但不熟悉工程流程的人。
- 已经在用 agent 写代码，但经常遇到：agent 每次都来问"要不要开 PR"；没人审就合了，线上出问题；改着改着结构乱了；上次踩过的坑这次又踩；不小心把 key 提交进仓库。
- 一个人的项目，或者几个人的小项目。

**不太适合**：多人团队、有正式审批流程的公司项目。这套规矩是按"Owner 一个人拍板、agent 干活"设计的。

## 套上之后

**agent 负责**：
- 照 `AGENTS.md` 里的规矩工作：只在"缺你的意图"和"不可逆的操作"这两种情况来问你，问法只有"A 还是 B"和"这个不可逆，确认吗"。其余技术决定自己做。
- 每个改动走 PR。合并前必须等 CI 绿、等自动代码审查看完**当前这一版**；审查迟迟不出结果就自己做一遍独立审查。合并前再核对一次有没有别人刚合进去的改动。
- 合并后自动上线（如果你有服务器），新版本起不来就自动退回上一版，出事推送到你手机。
- 改骨架时写一篇决策记录（ADR），踩了坑记进踩坑记录，下一个 agent 会先读。
- CI 里自动扫描有没有把密钥提交进来。

**你负责**：
- 说清楚要什么，在 agent 问你"A 还是 B"时选一个。
- 套用时在 GitHub 设置里点几下（见 [`docs/github-settings.md`](docs/github-settings.md)），一次就好。
- 看 agent 的汇报。

这套模板减少的是你需要懂的工程细节，不是你要做的决定。功能做什么、给谁用、能不能花钱，还是你说了算。

## 里面有什么

| 文件 | 层级 | 做什么 |
|---|---|---|
| [`AGENTS.md`](AGENTS.md) | 核心 | agent 的工作规范：项目约束、何时问你、架构红线、PR 与验证、成本。尖括号处换成你项目的内容 |
| [`CLAUDE.md`](CLAUDE.md) | 核心 | 只有一行 `@AGENTS.md`，让 Claude Code 和 Codex 读同一份规范 |
| [`.agents/skills/pr-closeout/`](.agents/skills/pr-closeout/SKILL.md) | 核心 | PR 收口流程：什么时候能合、合前查什么。`.claude/skills/` 下是给 Claude Code 的入口，正文只有一份 |
| [`.github/workflows/ci.yml`](.github/workflows/ci.yml) | 核心 | CI：密钥扫描 + 和本地同一条检查命令；默认只读权限；附可选的"合并即发布"步骤 |
| [`.github/pull_request_template.md`](.github/pull_request_template.md) | 核心 | PR 描述模板：改前改后、怎么验证的、动没动骨架 |
| [`docs/adr/`](docs/adr/README.md) | 核心 | 架构决策记录，只为骨架改动写，推翻不删旧文 |
| [`docs/pitfalls.md`](docs/pitfalls.md) | 核心 | 踩坑记录，续编号 |
| [`.gitleaks.toml`](.gitleaks.toml) | 推荐 | 密钥扫描规则，只放过 `<占位符>` |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | 推荐 | 架构的唯一权威说明：分层、依赖方向、数据归谁 |
| [`scripts/check-deps.mjs`](scripts/check-deps.mjs) | 推荐 | 依赖方向检查，把"下层不准引用上层"变成 CI 会红的检查。分层项目才需要 |
| [`deploy/README.md`](deploy/README.md) | 推荐 | 发布与回滚的 6 条契约和运维页骨架。有服务器才需要 |
| [`docs/github-settings.md`](docs/github-settings.md) | 核心 | 你需要在 GitHub 上手动点的设置 |
| [`.github/ISSUE_TEMPLATE/`](.github/ISSUE_TEMPLATE) | 可选 | "出问题了""想法"两个 Issue 模板 |
| [`docs/requirements/`](docs/requirements/README.md) | 可选 | 待你拍板的事写成文件，换了会话也接得上 |
| [`optional/`](optional/README.md) | 可选 | dependabot、CODEOWNERS，用到再拷出来 |

## 怎么套用

**新项目**：在本仓库页面点 **Use this template** 新建仓库。

**已有项目**：把上面的文件拷进你的仓库（已有同名文件的，让 agent 合并）。

然后把下面这段话发给你的 agent：

```text
这个仓库套用了 Agent 协作模板。请：
1. 读完代码，把 AGENTS.md、ARCHITECTURE.md、docs/adr/0001-tech-stack.md 里所有尖括号 <...> 换成这个项目的真实情况；
   不确定的根本约束和产品决定，列出来问我，不要自己编。
2. 把 ci.yml 里的检查命令换成本项目的（本地和 CI 要跑同一条），确认它在本地能跑通。
3. 分层项目就在 scripts/check-deps.mjs 里填上 RULES 并加进检查命令；不分层就删掉它。
4. 没有服务器就删掉 deploy/ 和 ci.yml 里的 release 段；有的话按 deploy/README.md 的 6 条契约实现。
5. 开一个 PR，按 .agents/skills/pr-closeout 收口。
```

最后照 [`docs/github-settings.md`](docs/github-settings.md) 在 GitHub 上点一遍设置。

## 刻意没放进来的

- **强制先开草稿 PR、按改动挑着跑测试**：这是为了省私有仓库的 CI 分钟数设计的，流程会变绕。模板改用"纯文档改动不跑 CI"。
- **自动审查只当参考、不等结果就合**：作者踩过坑，有 PR 在审查出结果前合并，漏掉了几个严重问题。所以这里必须等当前版本审完。
- **CODEOWNERS 强制审查**：一个人的仓库里会卡死 agent 自己合并，放在 `optional/` 里。
- **把交接文档、调研笔记堆进 `docs/`**：时间一长分不清哪份还有效。一次性的东西写在 PR 和 Issue 里。
- **知识召回索引、多 agent 编排循环**：ADR 到几十篇、同时跑很多 agent 时才值得。

## License

[MIT](LICENSE)
