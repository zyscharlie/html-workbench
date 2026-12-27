---
name: html-workbench
description: Build or adapt a personal HTML workbench for repeated review, annotation, comparison, proofreading, data cleanup or batch QA. Use for offline tools, editable layouts, saved progress and local UI suggestions that preserve the required output. 适用于标注、校对、盲评、批量核对和可编辑的个人工作台。
---

# HTML Workbench

Build the smallest complete tool for the repeated task. Follow the user's language for the interface, help and deliverables. The detailed guides below are in Chinese. Apply them in the user's language.

- Confirm which fields, IDs, units, validations and export semantics must survive layout changes. Test identical inputs before and after a view change.
- Start with a working path through one item. Add shortcuts, undo, saving and recovery where they matter. Use the relevant task and media guides below.
- For personal offline work, offer the optional local launcher explained in [personal feedback](references/personal-feedback.md). Tell the user what is counted before they run it. Plain HTML works without tracking. Never start collection on a shared or controlled task. Never send suggestions to an external model without permission.
- Keep layout suggestions optional. The user decides which changes to make. Run only the checks that apply to the deliverable, and report any untested behavior.

## 工作台设计

工作台的目标是让一个人在高频重复的判断里少点、少找、少丢数据。页面是否好看是次要的，首任务能否立刻开始、单条判断能否一次点击完成、刷新后数据是否还在，才是核心。

## 个人工具优先

默认把本人的重复工作做成可直接打开的工具。找到“每条都要做的动作”和“为了做这件事经常要来回找的东西”。前者放在手边，后者按需并排、暂显或固定。让第一次使用与第 1,000 次操作都顺手。单文件可独立完成主任务，按需加个人编辑。无需先配置代理、分析或协作。保留原有数据和下游契约。

当任务属于清洗、核对、整理、比较、检查图片、探索表格或运行已有流程时，先按实际工作组合操作，不套用标注三栏。读 [组合原语](references/composition.md)，并优先做一个从输入到导出可验证的完整实例。没有使用价值的组件直接省去。

## 给创建代理的本机 UI 建议

本机个人工作台先读 [个人反馈](references/personal-feedback.md)。修改已有工具前，先在获准的本机环境用 `node <skill>/scripts/personal.cjs read <原文件.html>` 查看当前版本的建议。结合用户要求给出可选改进。没有建议也正常工作。不要自动改布局或把日志交给外部服务。

为新建的个人离线工具标记有意义的动作，在设置区预留隐藏的暂停与清除入口。生成 HTML 后运行 `node <skill>/scripts/personal.cjs prepare <文件.html>`。本机个人启动器默认按有效操作量投递一次建议，创建代理在线可用 open 或 wait 接收，离线则在下次处理同一工作台时读取。工具本身无需服务端、账户与常驻模型。直接打开 HTML 始终可独立使用，不采集。共享交付、受控实验、禁用记录或本机依赖缺失时只提供适用功能。不得为收集建议影响正常交付。

## 四层结构

1. **Baseline Contract**：所有工作台必须满足的工效底线。
2. **Task Profile**：按任务类型补充布局、判定与流程。
3. **Modality Card**：按数据形态补充组件、定位字段与性能方案。
4. **Reference Library**：结构范式、文案规则与风格种子。

任务 profile 与模态卡是两条正交的轴：同一个“标注”任务，处理短文本、长文本、图片或音频时，组件不同；同一份音频，做盲评、标注或流水线时，流程不同。两者都读，再搭骨架。

## 执行顺序与冲突裁决

先读 `references/requirements-resolution.md`。通用不变量 > 任务契约 > profile > 模态 > 条件基线 > 示例 > 风格。所有产物读 `references/data-security-packaging.md` 与 `references/verification.md`；多语言读 `references/multilingual-data.md`，视觉选择读 `references/design-families.md`。不要把所有组件机械叠加。

## 工作流程

1. 判断任务类型与原子操作，读对应 profile。
2. 判断一个或多个数据形态，读对应模态卡；按 `references/requirements-resolution.md` 和 `references/state-and-interaction.md` 编译任务契约。
3. 选布局与点击预算。多面板工作台默认提供个人视图编辑，按下节划定可改范围。
4. 定风格种子。
5. 搭骨架，以稳定 ID、状态模型和真实一条数据跑通输入→操作→校验→持久化→导出。
6. 补状态、键盘、导入导出。
7. 补反馈、进度、空状态与错误；人评先读 `references/experimental-integrity.md`，未知任务读 `references/composition.md`。
8. 补可访问性、响应式与性能。
9. 去 AI 味。
10. 本机个人模式按上节接入反馈，核对是否真的能投递，说明普通与个人入口的区别。
11. 按 `references/verification.md` 验收当前产物，运行可用浏览器测试；技能回归另行执行。

## 可编辑工作台

多面板、媒体或长期重复工作台，以及用户明确要求定制现有界面时，读 [references/editable-view.md](references/editable-view.md)。默认交付可切换的编辑模式、拖动与键盘移位、任务相关偏好、取消/撤销/重置、个人保存。用户需要时再提供视图分享。单控件或受实验限制的任务按可编辑范围裁剪。可内联 [assets/editable-view.js](assets/editable-view.js) 复用校验与变更逻辑。

发布者固定数据与动作契约，接收者编辑自己的视图。视图变更不触发任务写入，不改变下游输出。可选对话只提议已注册的能力，预览确认后应用。未配置模型或离线时保留手动操作。向模型提供允许的输出定义、当前视图和偏好取值，默认排除任务内容与凭据。遇到不支持的请求明确说明，不用其他设置替代。

## 基线契约（摘要）

完整清单见 `references/baseline.md`。

1. **首任务 ≤2 clicks**：打开后直接进入第一条，配置后置。
2. **原子判定 ≤1 click**：无额外保存确认；多维、选区与绘图按必要动作计数。
3. **自动保存与导入导出**：先探测持久化可用性，失败明确提示并提供可移植检查点；只读工具不强制编辑存储。
4. **进度可见**：已完成、总数、百分比；长任务可取消。
5. **键盘可用**：按上下文分配快捷键，支持 IME 与原生编辑，不抢占输入。
6. **反馈到位**：已记录、批量 toast、空状态、错误定位、长任务进度。
7. **表单可用**：每个输入有可见 label，内联校验，错误与字段关联。
8. **可访问性**：图标按钮有 `aria-label`，焦点可见，触控 ≥44px，对比度 ≥4.5:1。
9. **单文件优先**：CSS、JS 内联，数据/媒体按大小、隐私与浏览器能力选择交付；390px 无页面级溢出，明确窄屏能力。
10. **去 AI 味**：按钮文案具体，空状态给下一步，无编造指标与填充文案。

## 任务路由

| 任务 | 读哪个文件 | 主要补充 |
|---|---|---|
| 盲评、复核、打分 | `profiles/blind-review.md` | 单栏卡片、A/B 盲评、四个判定、点击即跳转 |
| 标注、校对 | `profiles/annotation.md` | 三栏、选区、错误类型、草稿、快捷键 |
| 评测仪表盘 | `profiles/eval-dashboard.md` | KPI、分布、明细下钻、筛选联动 |
| 生成流水线 | `profiles/pipeline.md` | 步骤条、单步工作区、批量进度、质检 |
| 其他任务 | `references/composition.md` + `references/baseline.md` | 组合操作原语与模态，按任务契约取骨架 |

## 模态路由

| 数据形态 | 读哪张卡 | 必备组件摘要 |
|---|---|---|
| 短文本 | `references/modalities.md` 短文本卡 | 原文译文并排、diff、多维打分、每维备注、字符数 |
| 长文本 | `references/modalities.md` 长文本卡 | 独立滚动、章节锚点、同步滚动、高亮评论标签书签、阅读位置 |
| 图片 | `references/modalities.md` 图片卡 | 缩放平移、坐标读数、矩形多边形点圆线、形状列表、区域标注 JSON |
| 音频 | `references/modalities.md` 音频卡 | 波形、传输控制、片段列表、同步转写、时间戳导出 |
| 结构化记录、树、图、视频、混合文档、空间/时间序列 | `references/composition.md` | 稳定 ID、定位、适用编辑及验收；可组合 |

模态卡只写该形态独有的组件；自动保存、导出外壳、空状态、390px 折叠等共用部分留在 baseline。

## 风格种子

同类工作台容易长得一样。生成前先定种子，避免布局、密度、控件与反馈千篇一律。

- 七个轴：主题、布局、密度、控件、反馈、动效、色彩角色。
- 种子来源：用户指定 `--seed`，否则用“日期 + 任务名”。
- 预设：`W01`–`W12`，见 `references/style-seed.md`；可运行 `scripts/style_seed.py --list`。
- 相关工作台默认维持交互位置、快捷键与视觉识别；独立项目或用户明确要求变体时才主动变化。
- 布局先锁定任务，种子在合适主题、密度、控件、反馈、动效与色彩角色内选择；已习得操作不随机变化。
- 种子与轴取值记录在本地视图。任务导出仅在既定契约要求时包含 `style_seed`。

## 结构范式路由

`references/examples.md` 提供六类骨架：单栏盲评、三栏标注、评测仪表盘、生成流水线、图片区域标注、音频时间轴。每类写清适用场景、结构骨架、组件组合、为什么有效、容易失效的地方。取骨架与交互关系，内容、数据、判定按新工作台重写。

## 评测与迭代

工作台的客观项比报告更多，适合做对照评测：

1. 仅在完整源码仓库维护技能时，从 `evals/evals.json` 取固定测试任务与附件，分别用“带 skill”和“不带 skill”生成；每次交付只测试当前产物。
2. 客观断言：首任务 ≤2 clicks（数据已载入时）、原子判定 ≤1 click、导出 1 click、刷新恢复、撤销可用、390px 无溢出、0 console error。
3. 主观项：判定是否顺手、状态是否清楚、错误是否好改。
4. 人工评审后只改反复出现的问题，避免为单个样例过拟合。
5. 在完整源码仓库新增或修改 description 后，用 evals/routing.json 的正负例检查触发率（技能维护时执行）。

## 交付前检查

- [ ] 任务 profile 与模态卡都已读，必备组件齐全。
- [ ] 适用时检查旧建议、测试本机投递与清除，普通 HTML 离线可独立完成任务。
- [ ] 已载入任务 ≤2 clicks，原子判定 ≤1 click，常用导出 1 click。
- [ ] 适用时自动保存、草稿恢复、撤销；未持久化时离开提醒。
- [ ] 进度、空状态、错误、toast 齐全。
- [ ] 键盘覆盖翻页、判定、搜索、导出。
- [ ] 适用的导出包含稳定 ID 与模态定位字段。
- [ ] 可编辑视图已测试保存、撤销、适用的视图交换和拒绝越界修改，视图变化没有业务写入或导出差异。
- [ ] 风格已记录；同类工作台保留习得的交互。
- [ ] 约定的交付方式、离线、390px、无 console error。
- [ ] 当前产物验收已执行；未执行项如实披露，不冒充人工评审。

完整检查项见 `references/baseline.md`。

## v2 强制执行入口

- 先读 `references/requirements-resolution.md` 与本技能 baseline；按用户输入和实际环境生成任务契约，再选择 profile、模态与风格。
- 本技能独立安装，所有运行参考均在本目录。
- 所有产物执行 `references/data-security-packaging.md`、`references/verification.md`。存在多语言文本时读 `references/multilingual-data.md`；选风格时读 `references/design-families.md`。
- 交付文件不能有无效控件、假数据、假进度、假保存或声称未执行的测试。必要缺失输入时提供带明确空状态的工具或部分报告，而非补造数据。
- `scripts/browser_check.py` 是可选运行的通用浏览器烟测，`scripts/validate_contract.py` 检查契约结构；它们不替代实际功能断言。`assets/core.js` 为可选的可复用实现，按需内联；不要为使用组件而引入无关 UI。
