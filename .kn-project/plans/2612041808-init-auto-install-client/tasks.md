# Tasks for 2612041808

## Phase 1 — 實作 `init` 自動安裝 `@aqutter/aqutter`
- [x] 在 `src/commands/init.ts` 新增檢查 `package.json` 與自動安裝 `@aqutter/aqutter` 的邏輯，支援 `--no-install` 旗標
- [x] 更新 `src/main.ts` 的 `HELP` 說明文字

## Phase 2 — 測試與打包驗證
- [x] 新增 `test/init.test.ts` 覆蓋自動安裝、略過已安裝、無 `package.json`、`--no-install` 等情境
- [x] 執行 `pnpm typecheck && pnpm test && pnpm build` 並確認 `dist/aqutter.mjs` 同步更新
