import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "messages");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));

if (!files.includes("en.json")) {
  console.error("❌ messages/en.json is missing — it is the source of truth.");
  process.exit(1);
}

const en = JSON.parse(fs.readFileSync(path.join(dir, "en.json"), "utf8"));

function collectKeys(obj: unknown, prefix = ""): string[] {
  const keys: string[] = [];
  if (obj && typeof obj === "object" && !Array.isArray(obj)) {
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      const full = prefix ? `${prefix}.${key}` : key;
      if (value && typeof value === "object" && !Array.isArray(value)) {
        keys.push(...collectKeys(value, full));
      } else {
        keys.push(full);
      }
    }
  }
  return keys;
}

const expected = collectKeys(en).sort();
let exitCode = 0;

for (const file of files) {
  if (file === "en.json") continue;
  const locale = file.replace(".json", "");
  const actualObj = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
  const actual = collectKeys(actualObj).sort();

  const missing = expected.filter((k) => !actual.includes(k));
  const extra = actual.filter((k) => !expected.includes(k));

  if (missing.length || extra.length) {
    exitCode = 1;
    console.error(`❌ ${locale}: i18n key mismatch`);
    for (const k of missing) console.error(`   missing: ${k}`);
    for (const k of extra) console.error(`   extra:   ${k}`);
  } else {
    console.log(`✅ ${locale}: keys match en (${actual.length} keys)`);
  }
}

if (exitCode === 0) {
  console.log(`\n✅ All ${files.length - 1} locale(s) match en (${expected.length} keys).`);
} else {
  console.error("\n❌ Run `bun run check:i18n` again after fixing the mismatches above.");
  process.exit(1);
}
