# 需要你在 GitHub 上手动点的设置

这些 agent 一般改不了（要仓库管理员权限），套用模板后你自己点一次。

## 分支保护（Settings → Branches → 给 main 加规则）

- 合并前必须走 PR（Require a pull request before merging）。**不要**勾"需要批准"（Require approvals）：一个人的仓库里，你没法批准自己账号开的 PR，会把 agent 收口卡死。
- 必须通过检查（Require status checks to pass）：选 `test` 和 `secrets` 两项。
- 合并前分支要和 main 同步（Require branches to be up to date before merging）：堵住"两个 PR 各自绿、合在一起红"。
- 禁止强推、禁止删除 main。

私有仓库开分支保护需要 GitHub Pro；免费账号只有公开仓库能开。

## Actions 权限（Settings → Actions → General）

- Workflow permissions 选只读（Read repository contents）。模板里需要写权限的那一步（发布 Release）在 yml 里单独申请。

## 密钥（Settings → Secrets and variables → Actions）

- 模板本身**一个都不需要**：发布用 Actions 自带的 token。
- 部署和推送用的 key 放在服务器上的配置文件里（权限 600），不进仓库、不进 GitHub、不发到聊天里。
- 只有 CI 本身要调用外部服务时，才在这里加。

## 密钥推送保护（Settings → Code security）

- 公开仓库免费：打开 Secret scanning 和 Push protection，推送里带真密钥会被直接拦下。私有仓库这项要付费，靠 CI 里的 gitleaks 兜底。

## 自动代码审查

- pr-closeout 的合并门要等自动审查看完当前提交。用 Codex 的话，在 Codex 的设置里给这个仓库打开代码审查；用别的审查工具也行。都没有时，agent 会改用本地独立审查，并在汇报里写明。

## 合并设置（Settings → General → Pull Requests）

- 打开"合并后自动删分支"（Automatically delete head branches）。
- 保留 merge commit 方式（pr-closeout 默认用它）。
