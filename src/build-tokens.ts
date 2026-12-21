import StyleDictionary from "style-dictionary";
import { register, expandTypesMap } from "@tokens-studio/sd-transforms";

register(StyleDictionary);

/**
 * px → rem for UI sizes (font sizes, spacing, radii, etc.).
 *
 * Skips:
 *   - hero.*        SVG coordinates; must stay px or the sun drifts
 *   - radius.pill   999px is a "fully round" sentinel, not a real size
 *
 * Only touches values that END in "px", so em/%, unitless line heights,
 * and anything sd-transforms already converted pass through untouched.
 */
StyleDictionary.registerTransform({
  name: "size/pxToRem-ui",
  type: "value",
  transitive: true, // run after references resolve, so aliases convert too
  filter: (token) =>
    ["dimension", "fontSize"].includes(token.$type ?? token.type ?? "") &&
    token.path[0] !== "hero" &&
    token.path.join(".") !== "radius.pill",
  transform: (token, config) => {
    const value = token.$value ?? token.value;
    if (typeof value !== "string" || !value.endsWith("px")) return value;

    const px = parseFloat(value);
    const base = config.basePxFontSize ?? 16; // set on the platform
    return px === 0 ? "0" : `${px / base}rem`;
  },
});

// Dark outputs ship only their overrides; core and light live in the light file.
// Fonts stay in tokens.css.
//
// Themes follow the OS by default. No script is needed.
const themes = [
  // Default (light) values plus core tokens.
  { name: "light", selector: ":root", overridesOnly: false },
  {
    // Forced dark: for a future manual toggle that sets data-theme="dark".
    name: "dark",
    selector: ':root[data-theme="dark"]',
    overridesOnly: true,
  },
  {
    // Dark when the OS prefers dark, unless data-theme="light" forces light.
    // imports.css loads this behind a prefers-color-scheme media query.
    name: "system-dark",
    selector: ':root:not([data-theme="light"])',
    overridesOnly: true,
  },
];

for (const { name, selector, overridesOnly } of themes) {
  const sd = new StyleDictionary({
    usesDtcg: true,
    source: [
      "src/tokens/core.json",
      `src/tokens/${overridesOnly ? "dark" : "light"}.json`,
    ],
    preprocessors: ["tokens-studio"],
    expand: { typesMap: expandTypesMap },
    // Dark overrides reference light primitives on purpose; the light file is
    // always loaded first, so the filtered-reference warning is expected here.
    log: { warnings: overridesOnly ? "disabled" : "warn" },
    platforms: {
      css: {
        transformGroup: "tokens-studio",
        transforms: ["name/kebab", "size/pxToRem-ui"],
        basePxFontSize: 16,
        buildPath: "src/styles/",
        files: [
          {
            destination: `tokens-${name}.css`,
            format: "css/variables",
            filter: overridesOnly
              ? (t) => t.filePath.endsWith("dark.json")
              : undefined,
            options: { selector, outputReferences: true },
          },
        ],
      },
    },
  });
  await sd.buildAllPlatforms();
  console.log(`✔︎ src/styles/tokens-${name}.css`);
}
