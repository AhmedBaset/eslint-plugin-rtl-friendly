export const twLogicalClasses = [
  { physical: "ml-", /*        */ logical: "ms-" },
  { physical: "mr-", /*        */ logical: "me-" },
  { physical: "pl-", /*        */ logical: "ps-" },
  { physical: "pr-", /*        */ logical: "pe-" },
  { physical: "left-", /*      */ logical: "start-", if: isNotAbsoluteCenterd },
  { physical: "right-", /*     */ logical: "end-", if: isNotAbsoluteCenterd },
  { physical: "text-left", /*  */ logical: "text-start" },
  { physical: "text-right", /* */ logical: "text-end" },
  { physical: "border-l-", /*  */ logical: "border-s-" },
  { physical: "border-r-", /*  */ logical: "border-e-" },
  { physical: "rounded-l-", /* */ logical: "rounded-s-" },
  { physical: "rounded-r-", /* */ logical: "rounded-e-" },
  { physical: "rounded-tl-", /**/ logical: "rounded-ss-" },
  { physical: "rounded-tr-", /**/ logical: "rounded-se-" },
  { physical: "rounded-bl-", /**/ logical: "rounded-es-" },
  { physical: "rounded-br-", /**/ logical: "rounded-ee-" },
  { physical: "scroll-ml-", /* */ logical: "scroll-ms-" },
  { physical: "scroll-mr-", /* */ logical: "scroll-me-" },
  { physical: "scroll-pl-", /* */ logical: "scroll-ps-" },
  { physical: "scroll-pr-", /* */ logical: "scroll-pe-" },
  // Utilities that are valid without a value (e.g. `border-l` = 1px, `rounded-l` = default radius).
  // They must match the whole class so `border-lime-500` or `border-red-500` are not reported.
  { physical: "border-l", /*   */ logical: "border-s", exact: true },
  { physical: "border-r", /*   */ logical: "border-e", exact: true },
  { physical: "rounded-l", /*  */ logical: "rounded-s", exact: true },
  { physical: "rounded-r", /*  */ logical: "rounded-e", exact: true },
  { physical: "rounded-tl", /* */ logical: "rounded-ss", exact: true },
  { physical: "rounded-tr", /* */ logical: "rounded-se", exact: true },
  { physical: "rounded-bl", /* */ logical: "rounded-es", exact: true },
  { physical: "rounded-br", /* */ logical: "rounded-ee", exact: true },
] satisfies {
  physical: string;
  logical: string;
  if?: (className: string) => boolean;
  exact?: boolean;
}[];

export function tailwindClassCases(cls: string, exact = false) {
  if (exact) {
    // Optional variants, the Tailwind v3 `!` prefix or the Tailwind v4 `!` suffix.
    return [new RegExp(`^(.+:)?!?${cls}!?$`)];
  }

  return [
    new RegExp(`^${cls}.*`),
    new RegExp(`^!${cls}.*`),
    new RegExp(`^-${cls}.*`),
    new RegExp(`^.+:${cls}.*`),
    new RegExp(`^.+:-${cls}.*`),
    new RegExp(`^.+:!${cls}.*`),
    new RegExp(`^.+:!-${cls}.*`),
  ];
}

function getAllCases(
  className: string,
  allowPhysicalInsetWithAbsolute: boolean
) {
  return twLogicalClasses.flatMap((cls) => {
    const shouldValidate = allowPhysicalInsetWithAbsolute
      ? cls.if?.(className) ?? true
      : true;
    if (!shouldValidate) return [];

    const { physical, logical } = cls;
    const exact = "exact" in cls && cls.exact === true;
    return tailwindClassCases(physical, exact).map((regex) => {
      return {
        regex,
        physical,
        logical,
        exact,
      };
    });
  });
}

export function parseForPhysicalClasses(
  className: string,
  allowPhysicalInsetWithAbsolute: boolean
) {
  const allCases = getAllCases(className, allowPhysicalInsetWithAbsolute);

  const classes = className.split(" ");

  return classes.map((cls) => {
    const isInvalid = allCases.some(({ regex }) => regex.test(cls));
    const valid = allCases.reduce(
      (acc, { physical, logical, exact, regex }) => {
        // Exact utilities are only replaced when the whole class matches,
        // so `border-r` never rewrites part of `border-red-500`.
        if (exact && !regex.test(acc)) return acc;
        return acc.replace(physical, logical);
      },
      cls
    );

    return {
      isInvalid,
      original: cls,
      valid: isInvalid ? valid : cls,
    };
  });

  // return allCases.map(({ physical, logical, regex }) => {
  //   const isInvalid = regex.test(cls);
  //   return {
  //     isInvalid,
  //     invalid: cls,
  //     valid: isInvalid ? cls.replace(physical, logical) : cls,
  //     physical,
  //     logical,
  //   };
  // });
  // });
}

function isNotAbsoluteCenterd(className: string) {
  return !["absolute", "fixed", "sticky"].some((c) => {
    // We match absolute-CENTERED not every absolute position
    // We encourage the usage of logical properties with positioning except for valid
    // cases like center with fixed/absolute
    return className.includes(c) && className.includes("translate-x");
  });
}
