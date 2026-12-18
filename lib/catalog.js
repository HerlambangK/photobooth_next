import { readFileSync } from "node:fs";
import { parse } from "acorn";
import { normalize, validSettings } from "./settings.js";
import { z } from "zod";

// Extract complete drawing expressions, including nested callbacks, without executing browser code.
const source = readFileSync(process.cwd() + "/lib/frames.js", "utf8");
const tree = parse(source, { ecmaVersion: "latest", sourceType: "module" });
const array = tree.body.find(
  (n) => n.declaration?.declarations?.[0].id.name === "THEMES",
).declaration.declarations[0].init;
const entries = array.elements.map((node) => {
  const [id, name, cat] = node.arguments.map((arg) => arg.value);
  if (!id || !name) throw Error("Invalid theme");
  return {
    meta: { id, name, cat: node.callee.name === "serviceTheme" ? "ihc" : cat },
    code: source.slice(node.start, node.end),
  };
});
export const builtins = entries;
export const catalog = entries.map((e) => e.meta);
const ids = catalog.map((t) => t.id);
const defaultSocial = {
  tiktok: "@indonesiaheartcenter",
  instagram: "@indonesiaheartcenter",
  website: "indonesiaheartcenter.com",
};
export const defaults = {
  ...normalize(null, ids),
  frames: {},
  social: defaultSocial,
};
export function migrateSettings(settings) {
  const frames = settings.frames || {};
  const legacy = [settings.social, frames.ihc, ...Object.values(frames)];
  return {
    ...settings,
    social: Object.fromEntries(
      Object.entries(defaultSocial).map(([key, fallback]) => [
        key,
        settings.social?.tiktok !== undefined
          ? settings.social[key] ?? fallback
          : legacy.find((frame) => frame?.[key]?.trim())?.[key] ?? fallback,
      ]),
    ),
    frames: Object.fromEntries(
      Object.entries(frames).map(([id, { price }]) => [id, { price }]),
    ),
  };
}
const social = z
  .string()
  .trim()
  .max(40)
  .regex(/^[^\p{Cc}]*$/u);
const options = z.object({
  price: z
    .number()
    .int()
    .min(0)
    .max(10000000)
    .refine((n) => !n || n >= 1000),
  instagram: social.optional(),
  tiktok: social.optional(),
  youtube: social.optional(),
  website: social.optional(),
});
export const schemaFor = (ids) =>
  z
    .strictObject({
      flags: z.record(z.string(), z.boolean()),
      enabled: z.array(z.enum(ids)),
      home: z.array(z.enum(ids)),
      social: z
        .strictObject({
          instagram: social,
          tiktok: social.optional(),
          youtube: social.optional(),
          website: social,
        })
        .optional(),
      frames: z.partialRecord(z.enum(ids), options),
    })
    .refine(({ frames, social, ...settings }) => validSettings(settings))
    .transform(migrateSettings);
export const schema = schemaFor(ids);
export function frameModule(settings, paid, rows = catalog) {
  const parts = rows
    .map((meta) => ({
      meta,
      code:
        meta.cat === "imported"
          ? "customFrame(" + JSON.stringify(meta) + ")"
          : entries.find((e) => e.meta.id === meta.id)?.code,
    }))
    .filter((t) => t.code)
    .filter(({ meta }) => settings.enabled.includes(meta.id))
    .map(({ meta, code }) => {
      if (settings.frames[meta.id]?.price && !paid.includes(meta.id))
        return JSON.stringify({ ...meta, locked: true });
      return code;
    });
  return (
    "export const settings=" +
    JSON.stringify(settings) +
    ";\n" +
    source.slice(0, array.start) +
    "[\n" +
    parts.join(",\n") +
    "\n]" +
    source.slice(array.end)
  );
}
