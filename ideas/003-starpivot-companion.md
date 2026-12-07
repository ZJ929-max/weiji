---
number: 3
slug: starpivot-companion
title: 伴星
en: StarPivot Companion
summary: 在鸿蒙与 Android 自动化之间搭一座只做翻译、不碰权限的桥。
status: growing
tags: [鸿蒙, 自动化, 兼容层]
created: 2026-12-07
updated: 2026-12-07
next: 用 StarPivot 的 /v1/ping 与 /v1/shell 打通最小骨架，并迁移一个真实示例。
risks: [Binder 语义无法完整模拟, 后台冻结导致服务不可用, 兼容被误读成等同]
source: 工作区 projects/companion 草稿
featured: false
---

## 一句话

让从 Android / Shizuku 迁到鸿蒙的自动化代码，以最小的改动先跑起来；所有执行仍然走 StarPivot，不引入第二套权限。

## 为什么值得做

迁移的人真正缺的往往不是新功能，而是旧代码的形状。

一个只检查“装没装 Shizuku”的应用、一段调用 `newProcess` 的脚本、一套已经写好的任务流程——它们不需要一套全新的世界观，只需要有人把 API 的形翻译过去。

兼容层的价值不是“假装什么都没变”，而是**把能翻译的翻译掉，把不能翻译的明确说出来**。后者比前者更重要。

## 它长什么样

- **星桥（SDK）**：Shizuku 形状的 ArkTS API，内部是 StarPivot HTTP 接口的薄封装。
- **存根（Android APK）**：占住包名与 Provider，让只做安装检查的应用放行；能翻译的调用转发给 StarPivot，不能翻译的返回 `E_UNSUPPORTED` 和手动指引。
- **伴星 App（鸿蒙 HAP）**：填地址/Token、连通性自检、存根状态、兼容矩阵与迁移示例。不持有第二套权限。
- **文档**：一张公开的兼容矩阵，比任何“完全兼容”的口号都可信。

## 硬边界

1. 不修改 StarPivot 的授权模型，不使用第二套密钥、作用域或审计。
2. 不复制、不重写执行引擎；所有执行经 StarPivot。
3. 不承诺 Shizuku Binder 的完整语义：`ShizukuBinderWrapper`、`transactRemote`、容器内系统服务代理都不支持。
4. 不碰 Dhizuku 的 Device Owner 语义。
5. “兼容”只到 L1（包名/Provider）+ L2（宿主桥子集），并公开不支持清单。

## 最小下一步

先做一个能证明链路存在的最小骨架：

- `/v1/ping` 能通；
- `/v1/shell` 能执行一条白名单命令；
- 一个真实示例应用从“检查服务”走到“执行一次任务”；
- 把失败分支也跑一遍，确认 `E_UNSUPPORTED` 的手动指引真的能看懂。

## 可能会死在哪

- **Binder 语义无法完整模拟。** 这不是工程问题，是边界问题；越早说清楚越好。
- **后台冻结。** 鸿蒙的后台策略会让“常驻服务”变成幻觉；调用方必须能处理 `E_SERVICE_DOWN`。
- **Token 安全。** 薄封装不持有权限，但 Token 仍然会出现在配置里；需要明确的存储与撤销方式。
- **兼容被误读成等同。** 一旦宣传成“无缝迁移”，所有不支持项都会变成事故。

## 相关

这条想法来自工作区里的 `projects/companion` 草稿。它不是 StarPivot 的分支，也不是替代品；它只解决“让迁移者的代码更容易照搬”这一件事。
