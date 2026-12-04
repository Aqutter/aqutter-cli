<!-- REMINDER: Relative Paths Only! No file:///c:/... -->
# Plan: 2612041808 - init-auto-install-client
- Created: 2026-12-04
- Branch: feature/2612041808-init-auto-install-client
- Issue: Aqutter/aqutter-cli#52
- Milestone: N/A（未指定）
- Base Branch: main
- Status: In Progress
- Completed: [Wait for Finish]

## Goals
1. 讓 `aqutter init` 在專案根目錄存在 `package.json` 且尚未安裝 `@aqutter/aqutter` 時，自動偵測套件管理器並安裝 `@aqutter/aqutter`（`github:Aqutter/aqutter-js#<ref>`）。
2. 維持 `aqutter init` 的重跑安全（已安裝則略過）並提供 `--no-install` 旗標可略過安裝，同步更新 CLI help 與 `dist/aqutter.mjs`。

## Acceptance / 驗收條件
- **G1 `init` 自動安裝 `@aqutter/aqutter` 與邊界行為**
  - 基準：不適用（既有 `init` 無安裝邏輯）
  - 驗收方式：`pnpm test`（含新增 `test/init.test.ts` 驗證：缺 `@aqutter/aqutter` 時觸發安裝、已存在於 `dependencies`/`devDependencies` 時略過、無 `package.json` 時略過、`--no-install` 時略過）
  - 門檻：所有測試套件 100% 通過，0 跳過
  - 禁止的捷徑：不得修改、刪除或跳過既有測試；不得 mock 掉待測判斷邏輯本身
  - 實測：[Phase 4 回填]
- **G2 型別檢查與 `dist/` 打包同步**
  - 基準：`pnpm typecheck` exit 0、`pnpm test` 12 files / 225 tests passed、`pnpm build` exit 0（2026-12-04 實測）
  - 驗收方式：`pnpm typecheck && pnpm test && pnpm build`
  - 門檻：三項指令退出碼皆為 0，且 `dist/aqutter.mjs` 與 `src/` 同步提交
  - 禁止的捷徑：不得以 `any` 或 `@ts-ignore` 壓過型別錯誤；不得略過 `pnpm build`
  - 實測：[Phase 4 回填]

## Architecture
- 本計畫所有程式碼撰寫與修改均嚴格遵守 `kn-project-code-style`（Universal Rules + TypeScript 規範：`const` 箭頭函式、Guard Clauses、型別收窄、註解獨立置於上一行、LF 換行）。
- 在 `src/commands/init.ts` 新增獨立輔助函式（例如 `hasClientDependency`、`installClientPackage`）：
  1. 讀取專案根目錄 `package.json`；若檔案不存在或 `dependencies`／`devDependencies` 已含 `@aqutter/aqutter`，直接略過（重跑安全）。
  2. 若帶 `--no-install` 旗標，略過安裝並印出提示。
  3. 取得要安裝的規格（由 Q1 決議決定取 manifest 的 `clientSpec` 或版本 tag），以既有的 `detectPackageManager` + `addArgs`（`src/web.ts:72,102`）呼叫套件管理器執行安裝（`spawnSync`，Windows 帶 `shell: IS_WIN`）。
  4. 為利於單元測試，`installClientPackage`（或選項物件）可注入 runner，不實際連網即可驗證各種邊界情境。
- 同步更新 `src/main.ts` 的 `init` 指令說明與 `src/commands/init.ts` 頂部用法註解，並執行 `pnpm build` 更新 `dist/aqutter.mjs`。

## Cross-Repo Scope
無（單一 repo：`aqutter-cli`）。

## Contract / 介面契約
無（單一 repo、單一層 CLI 指令行為）。

## Impact Files
- `src/commands/init.ts:86` (`runInit`) — 新增 `--no-install` 解析、呼叫 manifest 取得 client spec，並在初始化流程末段自動安裝 `@aqutter/aqutter`。
- `src/main.ts:9` (`HELP`) — 補充 `init` 指令說明（提及自動安裝 `@aqutter/aqutter` 與 `--no-install`）。
- `test/init.test.ts` (new) — 補齊 `init` 自動安裝 `@aqutter/aqutter` 決策與邊界（已安裝、無 `package.json`、`--no-install`、安裝呼叫參數）的單元測試。
- `dist/aqutter.mjs` (`bundle output`) — 依專案鐵則，修改 `src/` 後以 `pnpm build` 重新打包並同步提交。

## Open Questions / 待確認事項
> 尚未確認、會影響實作方向的行為或決策。**全部釐清前不得進入 Phase 3。**

### Q1. `aqutter init` 自動安裝 `@aqutter/aqutter` 時要使用哪一種規格？ — 影響範圍：`src/commands/init.ts`
- [x] 選項 A：採用 release manifest 的 `client.spec`（`github:Aqutter/aqutter-js#<40-hex sha>`）　(建議，理由：與 `manifest/releases.json`、`aqutter upgrade` 一致，鎖死精確 commit 不會隨 tag 移動而漂移，`aqutter doctor` 亦驗證通過)
- [ ] 選項 B：採用版本 tag（`github:Aqutter/aqutter-js#<version>`，例如 `#0.0.0`）　(理由：與 `init` 寫入 `pubspec.yaml` 的 `shellRef` 風格一致，但開發階段 tag 會隨 `main` 移動)
- **決議**：選項 A（使用 manifest 的 `client.spec`）　狀態：✅ 已確認

## Manual Follow-ups / 人工收尾事項
無。

## Key Decisions
- **[Milestone / Base Branch]** Phase 0 步驟 0a 詢問後使用者選擇「不指定」，`- Milestone: N/A`、`- Base Branch: main`（整合主幹，初期開發合法常態）。
- **[Q1]** 自動安裝 `@aqutter/aqutter` 採用 release manifest 的 `client.spec`（`github:Aqutter/aqutter-js#<commit sha>`） — 理由：鎖死精確 commit 不漂移，與 `aqutter upgrade`／`aqutter doctor` 一致。
- **[完成後]** commit + 開 PR（自動歸檔＋wiki，Rule 12 非互動鏈） — 來源：Phase 2 核准閘。

## Git Completion Policy
- PR 一律以 `--base main` 顯式指定 base，不依賴 `gh` 的預設值 (Rule 23)。
- Issue 綁定時，**每個 commit 訊息**與 PR body 都必須含 `Closes #${N}`（`${N}` 取自上方 `- Issue:`，**不是** `2612041808`）。歸檔完成後於該 issue 張貼由 archive 蒸餾的結案留言 (Rule 20)。
- Issue 的關閉發生在**合併後清理**（使用者回報已合併、內容驗證通過），不在歸檔當下 (Rule 21 步驟 6)；commit 關鍵字為保險絲，涵蓋未回報合併的情形。
- commit 一律自動（Rule 17）。完成後選項將於 Phase 2 核准閘決議並記入 `## Key Decisions`。
- PR/archive order: Archive automatically triggered on PR request

## References
- `src/web.ts:72,102` (`detectPackageManager`, `addArgs`)
- `src/commands/doctor.ts:59-68` (`expectedProfile` / `clientSpec`)
- `src/commands/plugin.ts:47-53` (`runPm`)
