---
"eslint-plugin-rtl-friendly": patch
---

Fix the autofix for template literals with expressions. It used to drop the `${` and `}` around expressions (`` `pl-2 ${x}` `` became `` `ps-2 `x}` ``), which broke the code.
