# 版本清單

## Summary
版本清單（release manifest）由 Aqutter 的主 repo 發佈，記錄每個框架版本對應的殼、aqutter_core、client 與 Flutter 版本，以及能處理它的最低 CLI 版本。CLI 在初始化、建立 plugin、檢查與升級時讀它；開發與打包時不讀。網路不可用時依序退回本機快取與內建快照。

## 取得順序
| 順序 | 來源 | 條件 |
|---|---|---|
| 1 | 本機快取 | 24 小時內的快取直接使用 |
| 2 | 網路 | 快取不存在或過期；逾時 15 秒，內容通過驗證才寫入快取 |
| 3 | 過期的本機快取 | 網路失敗或內容不合格式，並顯示警告 |
| 4 | 內建快照 | 以上都不可用，並顯示警告 |

使用 --offline 時不連網：只用本機快取，再退回內建快照。

預設網址：

```text
https://raw.githubusercontent.com/Aqutter/aqutter/main/manifest/releases.json
```

可用環境變數 AQUTTER_MANIFEST_URL 或專案設定檔的 manifest 區塊改成別的 https 網址；環境變數優先，非 https 的值一律忽略。

來源：1. [manifest.ts](../../../src/manifest.ts#L238-L330)　2. [manifest.test.ts](../../../test/manifest.test.ts)

## 使用的指令
| 指令 | 取用的內容 |
|---|---|
| init | 新專案的殼 ref 與前端 client 安裝字串（同時指定殼 ref／本機殼路徑且略過安裝時不讀） |
| plugin create | 殼 ref 與 client 的 ref |
| doctor | Flutter 基準、sdk 約束、殼與 aqutter_core 的 commit、client 安裝字串、最低 CLI 版本 |
| upgrade | 同上，並可用 --to 指定框架版本，預設取 stable 頻道 |

來源：1. [init.ts](../../../src/commands/init.ts#L193-L196)　2. [plugin.ts](../../../src/commands/plugin.ts)　3. [doctor.ts](../../../src/commands/doctor.ts#L51-L66)　4. [upgrade.ts](../../../src/commands/upgrade.ts)

## 規則
| 規則 | 說明 |
|---|---|
| 版本只用 commit | 殼與 aqutter_core 的 ref 一律是完整的 commit 值，不接受 tag |
| doctor 接受框架 tag | 開發階段專案端可把殼 ref 與 client 依賴寫成框架版本 tag（如 0.0.0）；此時 doctor 視 client 為一致，且不拿殼的 lock 與清單的 commit 比對，因為 tag 會隨 main 移動 |
| 主機允許清單 | git 網址只接受 github.com 的 https 位置 |
| 格式過新 | 清單的格式版本比 CLI 支援的新時直接中止並請使用者升級，不退回其他來源 |
| 已撤回的版本 | status 為 yanked 的版本一律拒絕使用 |
| CLI 太舊 | CLI 比該版本要求的最低版本舊時拒絕並請使用者升級 |
| 不執行清單內容 | 清單只能影響版本字串、ref 與約束，CLI 不執行其中任何指令或下載的腳本 |
| 未知欄位 | 一律忽略，日後新增欄位不影響舊版 CLI |

來源：1. [manifest.ts](../../../src/manifest.ts#L85-L200)

---
[🏠 Wiki](../index.md)
