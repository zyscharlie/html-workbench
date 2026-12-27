# 未覆盖任务的组合原语与扩展模态

不是每个任务都需要新 profile。先用操作原语：classify（分类）、score（评分）、compare（比较）、rank（排序）、select（选择区间/集合）、edit（修改副本）、verify（核验）、link（关联）、transform（确定性处理）、configure（参数配置）、explore（筛选/探索）。每项定义输入、结果类型、校验、状态变更、撤销、定位、键盘与验收。数据原语：短/长文本、结构化记录、图像、音频、视频、树、图、空间/时间序列。可多选，统一 ID、跨模态锚点、操作上下文。

| 扩展模态 | 组件与行为（按需） | 数据与验收 |
|---|---|---|
| 表格/记录 | 列类型、筛选、排序、分页、单元格编辑、批量粘贴预览、列锁定 | record_id+field，校验类型/空值，过滤后修改正确 ID；原值与改值分离 |
| 树/分类体系 | 折叠、搜索、路径、重命名、重排、父级选择 | node_id,parent_id；禁止环/孤儿，删除子树明确影响；移动不改变 ID |
| 图/关系 | 节点/边列表+画布、缩放、连接、属性编辑、搜索与布局 | node_id,edge_id,source_id,target_id,type；校验引用、方向、多重边/自环规则；布局坐标独立于语义 |
| 视频 | 播放、时间轴、逐帧/时间定位、片段、可选区域轨迹 | asset_id,start_ms,end_ms,frame_index（帧率已知才使用），VFR 用实际时间戳；验证回放与区间 |
| 混合文档 | 章节/页码、文字选区、图片区域、音视频同步 | document_id,page_id,revision,span/region/time；避免 OCR 位置与原文混淆 |
| 时间序列/空间 | 缩放、游标、范围刷选、图层、坐标轴 | 单位/时区/坐标参考系/精度；缺失不插值，变换往返校验 |

组合示例：数据清洗 = transform+verify+edit × structured；术语库 = edit+verify × structured+text；实体关系 = select+link+classify × text+graph；实验配置 = configure+verify × structured，参数与执行分离；多模态 ASR = compare+score+edit × audio+text，共享 segment_id；知识网络 = link+edit+explore × graph/tree。

新任务最小骨架：稳定导航、工作区（呈现许可输入）、原子操作、状态反馈、校验、恢复/导出、空/错误状态。只读 explore 不强制编辑；表格不强制三栏；图工具不因模态表缺失而假装文本工具。视频/图等扩展仅提供契约与组件指导，不声称已实现完整专业编辑器；先实现当前要求、用实际数据验证。复杂实时、多用户、后端和外部模型执行超出离线默认边界。
