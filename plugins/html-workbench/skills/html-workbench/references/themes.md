# 预设主题

每套主题给出一组语义 token。生成时先复制 token 到 `:root`，正文只引用变量，不写裸色值。

## 目录

- [选择原则](#选择原则)
- [1. 麦肯锡](#1-麦肯锡)
- [2. Arctic Frost](#2-arctic-frost)
- [3. Ocean Depths](#3-ocean-depths)
- [4. Sunset Boulevard](#4-sunset-boulevard)
- [5. Forest Canopy](#5-forest-canopy)
- [6. Modern Minimalist](#6-modern-minimalist)
- [7. Golden Hour](#7-golden-hour)
- [8. Desert Rose](#8-desert-rose)
- [9. Botanical Garden](#9-botanical-garden)
- [10. Midnight Galaxy](#10-midnight-galaxy)

## 选择原则

- 内部汇报、企业品牌：麦肯锡，红黑强调，信息密度高。
- 审计、合规、严谨评审：Arctic Frost，冷色、低饱和、边界清楚。
- 技术、数据、冷静分析：Ocean Depths。
- 对外传播、品牌、市场：Sunset Boulevard 或 Desert Rose。
- 复盘、总结、温暖叙事：Golden Hour。
- 教育、知识、手册：Botanical Garden。
- 高管汇报、深色大屏：Midnight Galaxy。
- 可持续、生态、长期研究：Forest Canopy。
- 内部评审、极简汇报：Modern Minimalist。

## 1. 麦肯锡

```css
:root{
  --bg:#ffffff; --panel:#f4f5f7; --ink:#111418; --muted:#5c6470; --line:#d9dde3;
  --accent:#c8102e; --accent-soft:#fbe9ec; --head:#0b1f3a;
  --green:#1f7a4d; --amber:#b7791f; --bar:#c8102e;
  --font-display:"Noto Serif SC","Source Han Serif SC",serif;
  --font-body:"Noto Sans SC","Source Han Sans SC",sans-serif;
}
```

适合咨询式结论先行、红黑强调、卡片布局。

## 2. Arctic Frost

```css
:root{
  --bg:#f7fafc; --panel:#ffffff; --ink:#16222e; --muted:#5b6b7a; --line:#d6e0e8;
  --accent:#2b6f8f; --accent-soft:#e3f0f6; --head:#0f2a3a;
  --green:#2f7d5a; --amber:#9a6b1f; --bar:#2b6f8f;
  --font-display:"IBM Plex Sans","Noto Sans SC",sans-serif;
  --font-body:"IBM Plex Sans","Noto Sans SC",sans-serif;
}
```

适合审计、合规、严谨评审。

## 3. Ocean Depths

```css
:root{
  --bg:#f5f8fb; --panel:#ffffff; --ink:#12212f; --muted:#56697a; --line:#d3dfe9;
  --accent:#1f5f8b; --accent-soft:#e1eef7; --head:#0a2236;
  --green:#207a5a; --amber:#a36a12; --bar:#1f5f8b;
  --font-display:"Source Sans 3","Noto Sans SC",sans-serif;
  --font-body:"Source Sans 3","Noto Sans SC",sans-serif;
}
```

适合技术、数据、冷静分析。

## 4. Sunset Boulevard

```css
:root{
  --bg:#fffaf6; --panel:#ffffff; --ink:#2a1a14; --muted:#7a5c50; --line:#ecd9cf;
  --accent:#c2542f; --accent-soft:#fbe7dd; --head:#5a2414;
  --green:#3f7a4a; --amber:#b7791f; --bar:#c2542f;
  --font-display:"Fraunces","Noto Serif SC",serif;
  --font-body:"Inter","Noto Sans SC",sans-serif;
}
```

适合品牌、市场、对外传播。

## 5. Forest Canopy

```css
:root{
  --bg:#f6faf5; --panel:#ffffff; --ink:#18251a; --muted:#5a6b5c; --line:#d5e2d4;
  --accent:#2f6b3f; --accent-soft:#e4f1e6; --head:#173a22;
  --green:#2f6b3f; --amber:#9a6b1f; --bar:#2f6b3f;
  --font-display:"Lora","Noto Serif SC",serif;
  --font-body:"Inter","Noto Sans SC",sans-serif;
}
```

适合可持续、生态、长期研究。

## 6. Modern Minimalist

```css
:root{
  --bg:#ffffff; --panel:#fafafa; --ink:#111111; --muted:#6b6b6b; --line:#e5e5e5;
  --accent:#111111; --accent-soft:#f0f0f0; --head:#000000;
  --green:#2f7d5a; --amber:#9a6b1f; --bar:#111111;
  --font-display:"Inter","Noto Sans SC",sans-serif;
  --font-body:"Inter","Noto Sans SC",sans-serif;
}
```

适合内部评审、极简汇报。

## 7. Golden Hour

```css
:root{
  --bg:#fffbf2; --panel:#ffffff; --ink:#2a2114; --muted:#7a6a50; --line:#ecdfc8;
  --accent:#9a6b1f; --accent-soft:#f7ecd8; --head:#4a3512;
  --green:#3f7a4a; --amber:#b7791f; --bar:#9a6b1f;
  --font-display:"Newsreader","Noto Serif SC",serif;
  --font-body:"Inter","Noto Sans SC",sans-serif;
}
```

适合复盘、总结、温暖叙事。

## 8. Desert Rose

```css
:root{
  --bg:#fdf8f8; --panel:#ffffff; --ink:#2a1c22; --muted:#7a5c66; --line:#ecd8dd;
  --accent:#a84a63; --accent-soft:#f9e6ea; --head:#4a1f2c;
  --green:#3f7a4a; --amber:#9a6b1f; --bar:#a84a63;
  --font-display:"Cormorant Garamond","Noto Serif SC",serif;
  --font-body:"Inter","Noto Sans SC",sans-serif;
}
```

适合文化、内容、创意。

## 9. Botanical Garden

```css
:root{
  --bg:#f8faf7; --panel:#ffffff; --ink:#1c261c; --muted:#5f6b5f; --line:#dbe4d8;
  --accent:#4a6b3f; --accent-soft:#eaf1e5; --head:#243a1f;
  --green:#4a6b3f; --amber:#9a6b1f; --bar:#4a6b3f;
  --font-display:"Spectral","Noto Serif SC",serif;
  --font-body:"Inter","Noto Sans SC",sans-serif;
}
```

适合教育、知识、手册。

## 10. Midnight Galaxy

```css
:root{
  --bg:#0f1420; --panel:#171e2c; --ink:#e8edf5; --muted:#9aa7ba; --line:#2a3446;
  --accent:#7aa2d6; --accent-soft:#1e2a3d; --head:#ffffff;
  --green:#5fbf8f; --amber:#d6a75a; --bar:#7aa2d6;
  --font-display:"Space Grotesk","Noto Sans SC",sans-serif;
  --font-body:"Inter","Noto Sans SC",sans-serif;
}
```

适合高管汇报、深色大屏。打印时切回浅色 token，避免耗墨与对比丢失。
