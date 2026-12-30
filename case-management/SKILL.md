---
name: case-management
description: Manage legal cases across the Li Law Obsidian vault, Feishu Bitable, and Todoist when adding, updating, completing, archiving, or reviewing a case.
display_name: "案件管理（Obsidian·飞书·Todoist）"
---

# Case management

Use this skill for the user's legal-case workflow. Read [the case schema](references/case-schema.md) before modifying case data.

## Structure

- Feishu Bitable is the operational register: one row per case.
- Obsidian has one **classification case note** per case under `【2】-归类（Arrange）`; related working notes live in `【1】-采集（Grasp）` and link back to it.
- Todoist has one project per existing case, named `<序> <委托人>`; it owns task status and task timestamps.

Use the existing Feishu `序` convention: A=2023, B=2024, C=2025, D=2026, followed by the annual creation sequence. Do not introduce a second identifier. Keep this number in Feishu (and the Todoist project name when matched), never in Obsidian filenames or properties.

## Add or adapt a case

1. Preserve the current Feishu row and its number.
2. Create or update the classification note using the approved template and shared fields. Leave unknown values blank.
3. Add links between the classification note and its collected notes; do not move collected notes unless asked.
4. Match an existing Todoist project by the case number and client. Rename or update it only after verifying it is the correct project; do not create one unless expressly requested.
5. Record Todoist task creation, completion, due dates, and status in the Obsidian task timeline.
6. Keep Feishu `Obsidian笔记` and `Todoist项目` links current where available.

## Safety and synchronization

Never silently overwrite a newer conflicting value. Do not delete records, notes, projects, tasks, or attachments as a side effect of status changes; archive first.

For cloud UI writes or persistent API access, obtain the required confirmation at the moment it is needed. Do not promise automatic background sync unless active API/webhook access has been connected and verified. Until then, run a user-invoked reconciliation that compares the three locations and applies approved changes.

## Case guide

Maintain `视图/2 案件导览` as a clean dashboard driven by case properties: active cases, upcoming deadlines, monthly intake counts, closed cases, and links to classification notes. Avoid manually maintained duplicated lists.
