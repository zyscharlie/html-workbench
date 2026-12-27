# 多语言与定位完整性

- 原文、译文、转写保留原始 Unicode 字符串与换行；normalize 只用于明示的搜索/比较副本，不覆盖源文。保存 source_revision（或 hash）与字段 ID。
- 默认 JS 字符区间采用 UTF-16 code unit、零基、半开 [start,end)，导出 `offset_unit: "utf16_code_unit", end_exclusive: true`。若下游使用 code point/字节，明确转换并测试 emoji、代理对、组合音标、CRLF。选区端点不拆 grapheme；渲染后检查原始 substring 等于选中文本。跨 DOM 节点选择必须映射回原始字符串，不用视觉位置或 HTML 字符计数。
- 语言感知分词（Intl.Segmenter 可用时明确 locale 和 granularity，或经过验证的外部分词器）；不可用时不把 whitespace 分词标成通用词数。WER/CER、编辑距离、规范化与 tokenization 按研究口径明确。显示字符数需区分 code point、grapheme 与 UTF-16。
- HTML 设置 lang；混合语向段落使用 dir=auto，已知阿拉伯/希伯来文本 dir=rtl；候选、ID、数字用 bdi 或逻辑方向隔离；CSS 使用 inline-start/end。逻辑文本顺序不随 RTL 显示变化。
- 输入法：event.isComposing、compositionstart/end、keyCode 229 防护；文本编辑区保留原生方向键、空格、撤销与输入。仅在 compositionend 后提交文本校验，必要时保留草稿。
- 编辑导致 offset 失效时保留旧 revision，显式重新定位或标 stale；不能默默套用到新文本。标注可存 exact_text 与前后文辅助重锚，但最终以版本、坐标和人工/规则核验为准。
- 验收：中英混合、阿语+英文数字、泰语、日语、emoji/组合音标、双向选区、复制粘贴、IME、重载及跨语言导出往返。搜索允许规范化命中，但高亮回到原始坐标。
