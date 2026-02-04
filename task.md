# Pomodoro Web App — task.md

## Summary
建立一個單頁式番茄鐘網頁，支援自訂倒數時間與自訂工作清單（含分類）。主視覺以焦糖橘、森林綠、湖水藍為主色；Header 文字為「ethan 的個人番茄鐘」並具有燙金邊緣效果；Hero 標語為「懂時間，時間才會懂你」，需做雙色字處理。資料採用 LocalStorage 保存。

## Deliverables
- `index.html`
- `styles.css`
- `app.js`
- `task.md` (this file)

## Visual & Brand Direction
- 主色：焦糖橘、森林綠、湖水藍
- 背景：柔和漸層或幾何色塊
- Header：展示字體 + 燙金邊緣效果
- Hero：文字「懂時間，時間才會懂你」雙色設計

## Features
- 番茄鐘倒數（預設 25/5，支援自訂）
- 工作清單（標題 + 分類）
- 分類篩選/切換
- LocalStorage 保存設定與清單

## Data Model
Key: `pomodoro_state`
- `workMinutes: number`
- `breakMinutes: number`
- `mode: "work" | "break"`
- `timeLeft: number`

Key: `pomodoro_tasks`
- Array of
  - `id: string`
  - `title: string`
  - `category: string`
  - `completed: boolean`

## Acceptance Criteria
- Hero + Timer 首屏可見
- Header 有燙金效果標題
- Hero 文字雙色且具設計感
- 倒數可開始/暫停/重置
- 任務可新增/完成/刪除/分類篩選
- 刷新頁面後資料仍保留

## Testing Checklist
- 倒數流程：開始/暫停/重置/模式切換
- 自訂輸入：正確更新時間
- 任務 CRUD：新增/完成/刪除
- 分類篩選：依分類正確顯示
- LocalStorage：刷新後保留
