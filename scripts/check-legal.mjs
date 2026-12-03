// Stoppar bygget om avtalstexterna innehåller en platshållare: en "todo"-markering eller text
// inom hakparentes i brödtexten. Körs före varje bygge (se "build" i package.json).
import { readFileSync } from "node:fs";

const file = "src/content/legal.ts";
const src = readFileSync(file, "utf8");
const problems = [];
src.split("\n").forEach((line, i) => {
  // Bara raderna med brödtext (html: "..." eller html: `...`).
  const m = line.match(/html:\s*(["`])(.*)\1\s*\}?,?\s*$/);
  if (!m) return;
  const html = m[2];
  if (/class=\\?"todo\\?"/.test(html)) problems.push(`${file}:${i + 1} har en todo-markering`);
  const text = html.replace(/\$\{[^}]*\}/g, "").replace(/<[^>]*>/g, "");
  const bracket = text.match(/\[[^\]]*\]/);
  if (bracket) problems.push(`${file}:${i + 1} har en platshållare: ${bracket[0]}`);
});
if (problems.length) {
  console.error("Avtalstexterna har platshållare kvar:\n" + problems.map((p) => "  " + p).join("\n"));
  process.exit(1);
}
console.log("Avtalstexterna: inga platshållare.");
