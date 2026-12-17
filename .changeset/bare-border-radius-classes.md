---
"eslint-plugin-rtl-friendly": patch
---

Report and fix bare physical border and radius utilities that have no value suffix: `border-l`, `border-r`, `rounded-l`, `rounded-r`, `rounded-tl`, `rounded-tr`, `rounded-bl` and `rounded-br`. They are fixed to `border-s`, `border-e`, `rounded-s`, `rounded-e`, `rounded-ss`, `rounded-se`, `rounded-es` and `rounded-ee`. Similar classes such as `border-lime-500` or `rounded-lg` are not affected.
