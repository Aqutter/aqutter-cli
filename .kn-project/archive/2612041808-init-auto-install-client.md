# 2612041808 - init-auto-install-client

- Created: 2026-12-04 18:08 / Archived: 2026-12-04 18:15
- Issue: Aqutter/aqutter-cli#52
- Milestone: N/A / Base Branch: main

## Summary
讓 `aqutter init` 在專案含 `package.json` 且尚未安裝 `@aqutter/aqutter` 時，自動偵測套件管理器並安裝 release manifest 的 `client.spec`（支援 `--no-install` 略過安裝）。新增 `hasClientDependency` 與 `installClientPackage` 保持重跑安全，同步更新 CLI 說明、`test/init.test.ts` 與 `dist/aqutter.mjs`。

## Cross-Repo Scope
無（單一 repo：`aqutter-cli`）。

## Key Decisions
- **[Milestone / Base Branch]** 未指定 milestone，以 `main` 為 base 分支（初期開發合法常態）。
- **[Q1]** 自動安裝 `@aqutter/aqutter` 採用 release manifest 的 `client.spec`（`github:Aqutter/aqutter-js#<commit sha>`） — 鎖死精確 commit 不漂移，與 `aqutter upgrade`／`aqutter doctor` 一致。
- **[完成後]** commit + 開 PR（自動歸檔＋wiki，Rule 12 非互動鏈）。

## Acceptance Results
- G1 `init` 自動安裝與邊界行為：100% 通過、0 跳過／不適用 → `pnpm test` 13 files / 232 tests 通過、0 跳過，通過
- G2 型別檢查與 `dist/` 打包同步：三項退出碼 0 且 `dist/aqutter.mjs` 同步／基準 12 files / 225 tests → `pnpm typecheck`、`pnpm test`、`pnpm build` 全數退出碼 0 且 `dist/aqutter.mjs` 已同步，通過

## Deviations
None

## Impact Files
- `src/commands/init.ts:109-160,193-196,238-243` (`hasClientDependency`, `installClientPackage`, `runInit`) — 新增 `--no-install` 旗標與自動安裝 `@aqutter/aqutter` 流程。
- `src/main.ts:9` (`HELP`) — 更新 `init` 指令說明。
- `test/init.test.ts` (new) — 補齊自動安裝、已安裝略過、無 `package.json` 略過、`--no-install` 與套件管理器偵測測試。
- `dist/aqutter.mjs` — 重新打包並同步提交。

## Wiki Changes

| 頁面 | 日期 | 版本 | 變動 | Issue | PR |
|---|---|---|---|---|---|
| `platform/manifest.md` | 2026-12-04 | — | init 自動安裝 @aqutter/aqutter（依 manifest client.spec，支援 --no-install） | [#52](https://github.com/Aqutter/aqutter-cli/issues/52) | — |
