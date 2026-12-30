# Li Law case schema

## Identifier and naming

- **Visible case number (`序`):** the existing Feishu sequence is authoritative. `A` = 2023, `B` = 2024, `C` = 2025, `D` = 2026; the following number is the creation order within that year (for example `D22`). Preserve it exactly. Do not create a second permanent numbering scheme.
- **Obsidian classification note:** `<委托人>·<相对方>·<案由>.md`, stored under `【2】-归类（Arrange）`. The Feishu number is neither an Obsidian filename nor an Obsidian property.
- **Todoist project:** `<序> <委托人>`. Adapt only projects that already exist; do not create missing projects unless the user explicitly asks.
- **Related work notes:** remain in `【1】-采集（Grasp）`. Each related note links to its classification note, and the classification note lists or backlinks to the related notes.

## Shared fields

| Meaning | Obsidian property | Feishu field | Todoist |
| --- | --- | --- | --- |
| Case number | — | `序` | project-name prefix |
| Client | `委托人` | `委托人` | project name / description |
| Opposing party | `相对方` | `相对方` | description |
| Matter type | `案件类型` | `案件类型` | optional label |
| Cause | `案由` | `案由` | description |
| Phase | `代理阶段` | `代理阶段` / `进度` | project sections / labels |
| Intake date | `接案日期` | `接案日期` | description |
| Deadline | `截止日期` | `截止日期` | task due date |
| Closed | `结案` | `结案` | never infer from individual tasks |
| Feishu record | `飞书记录` | — | — |
| Todoist project | `Todoist项目` | `Todoist项目` | project URL/ID |
| Obsidian note | — | `Obsidian笔记` | project description |

## Classification-note frontmatter

```yaml
委托人:
相对方:
案件类型:
案由:
代理阶段:
接案日期:
截止日期:
结案: false
飞书记录:
Todoist项目:
tags:
  - 案件
```

## Todoist timeline

The classification note contains a `任务时间轴` table. For every Todoist task, retain the task text, status, created time, completion time (when available), due date, and project URL/ID. New events are appended rather than overwriting history. A completed task does not close the case.

## Sync rules

- Feishu owns the operational register; Obsidian owns classification notes, linked collected notes, the attachment index, and the task timeline; Todoist owns tasks and their completion state.
- Synchronize shared metadata and links only. Do not copy rich note bodies into Feishu or Todoist.
- Before cross-system writes, compare relevant fields and surface true conflicts instead of silently overwriting newer data.
- Do not automatically delete. Archive first and retain cross-system links.
- No connector is currently available for Todoist or Feishu. Do not describe real-time background synchronization as active until API/webhook access is connected and tested.
