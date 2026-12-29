import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

// The installed Arc Loop owns the semantic projection and the grouping/order.
// Source presentation labels are escaped literals, not repository-authored prose.
// Localize presentation labels only; do not reconstruct any status or evidence.
export function englishRoadmap(markdown) {
  const labels = [
    ["# Arc Loop / \u0414\u043e\u0440\u043e\u0436\u043d\u0430\u044f \u043a\u0430\u0440\u0442\u0430", "# Arc Loop / Roadmap"],
    ["\u0427\u0442\u043e \u0443\u0436\u0435 \u0443\u043c\u0435\u0435\u0442 Arc Loop \u0438 \u043a\u0430\u043a\u0443\u044e \u0447\u0430\u0441\u0442\u044c \u0440\u0430\u0431\u043e\u0442\u044b \u0435\u0449\u0451 \u043f\u0440\u0435\u0434\u0441\u0442\u043e\u0438\u0442 \u0441\u0434\u0435\u043b\u0430\u0442\u044c.", "What Arc Loop can already do and what work remains."],
    ["\u0412 \u0440\u0430\u0431\u043e\u0442\u0435 \u0438\u043b\u0438 \u043e\u0442\u043a\u0440\u044b\u0442\u043e", "In progress or open"],
    ["\u0417\u0430\u043f\u043b\u0430\u043d\u0438\u0440\u043e\u0432\u0430\u043d\u043e", "Planned"],
    ["\u041d\u0435 \u0434\u043e\u0441\u0442\u0438\u0433\u043d\u0443\u0442\u043e", "Not reached"],
    ["\u0414\u043e\u0441\u0442\u0438\u0433\u043d\u0443\u0442\u043e", "Reached"],
    ["\u0415\u0441\u0442\u044c \u043d\u0430\u0447\u0430\u0442\u044b\u0439 \u0432\u043e\u043f\u0440\u043e\u0441 \u0438\u043b\u0438 \u043e\u0442\u043a\u0440\u044b\u0442\u0430\u044f \u043e\u0446\u0435\u043d\u043a\u0430.", "A question has been planned or an assessment remains open."],
    ["[\u0410\u0440\u043a\u0430 ", "[Arc "],
    ["[\u0420\u0435\u0448\u0435\u043d\u0438\u0435 ", "[Decision "],
    ["\u041e\u0446\u0435\u043d\u043a\u0438 \u043f\u043e\u043a\u0430 \u043d\u0435\u0442", "Not yet assessed"],
    ["\u041e\u0442\u043a\u0440\u044b\u0442\u0430 · ", "Open · "],
    ["\u041e\u0431\u0435\u0449\u0430\u043d\u0438\u0435 \u0437\u0430\u043f\u0438\u0441\u0430\u043d\u043e, \u0440\u0430\u0431\u043e\u0442\u0430 \u0435\u0449\u0451 \u043d\u0435 \u043d\u0430\u0447\u0430\u0442\u0430.", "The intended outcome is recorded; work has not started."],
    ["\u041f\u043e\u0441\u043b\u0435\u0434\u043d\u044f\u044f \u043e\u0446\u0435\u043d\u043a\u0430 \u043e\u0442\u0440\u0438\u0446\u0430\u0442\u0435\u043b\u044c\u043d\u0430\u044f. \u041f\u0440\u0435\u0436\u043d\u0438\u0435 \u0440\u0435\u0448\u0435\u043d\u0438\u044f \u0441\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u044b \u0432 \u0438\u0441\u0442\u043e\u0440\u0438\u0438.", "The latest assessment was negative. Earlier decisions remain in the history."],
    ["\u041f\u043e\u043a\u0430 \u043d\u0435\u0442.", "None yet."],
    ["\u041e\u0446\u0435\u043d\u043a\u0430 \u043f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0430\u0435\u0442 \u0440\u0435\u0437\u0443\u043b\u044c\u0442\u0430\u0442 \u0441\u0430\u043c\u043e\u0439 \u0430\u0440\u043a\u0438. \u041f\u043e \u0441\u0441\u044b\u043b\u043a\u0430\u043c — \u0438\u0441\u0445\u043e\u0434\u043d\u043e\u0435 \u043e\u0431\u0435\u0449\u0430\u043d\u0438\u0435 \u0438 \u043e\u0441\u043d\u043e\u0432\u0430\u043d\u0438\u044f \u0440\u0435\u0448\u0435\u043d\u0438\u044f.", "An assessment confirms the Arc's own outcome. Follow the links to its original promise and the evidence supporting the decision."],
    ["\u0418\u0441\u0442\u043e\u0447\u043d\u0438\u043a: `.arc-loop/arcs/`. \u041d\u043e\u043c\u0435\u0440\u0430 \u043e\u0442\u0440\u0430\u0436\u0430\u044e\u0442 \u043f\u043e\u0440\u044f\u0434\u043e\u043a \u0437\u0430\u043f\u0438\u0441\u0438 \u0430\u0440\u043e\u043a, \u0431\u0435\u0437 \u0441\u0440\u043e\u043a\u043e\u0432 \u0438 \u043f\u0440\u0438\u043e\u0440\u0438\u0442\u0435\u0442\u0430. \u0414\u043e\u0441\u0442\u0438\u0436\u0435\u043d\u0438\u0435 \u0430\u0440\u043a\u0438 \u0441\u0430\u043c\u043e \u043f\u043e \u0441\u0435\u0431\u0435 \u043d\u0435 \u043f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0430\u0435\u0442 \u0442\u0435\u043a\u0443\u0449\u0438\u0439 Vision.", "Source: `.arc-loop/arcs/`. Numbers reflect the order in which arcs were recorded, not deadlines or priority. Reaching an Arc does not itself confirm the current Vision."],
    ["\u041e\u0431\u043d\u043e\u0432\u043b\u0435\u043d\u0438\u0435 \u043a\u0430\u0440\u0442\u044b: `npm run roadmap` · \u041f\u0440\u043e\u0432\u0435\u0440\u043a\u0430 \u0430\u043a\u0442\u0443\u0430\u043b\u044c\u043d\u043e\u0441\u0442\u0438: `npm run roadmap -- --check`.", "Generated from the native Arc Loop roadmap projection, with English presentation labels. Regenerate: `node scripts/roadmap.mjs` · Check: `node scripts/roadmap.mjs --check`."]
  ];
  let output = markdown.replace(/\*\*(\d+) \u0438\u0437 (\d+) \u0430\u0440\u043e\u043a \u0434\u043e\u0441\u0442\u0438\u0433\u043d\u0443\u0442\u043e\*\*/u, "**$1 of $2 arcs reached**");
  for (const [source, target] of labels) output = output.replaceAll(source, target);
  if (/\p{Script=Cyrillic}/u.test(output)) {
    throw new Error("Roadmap contains non-English prose. Review the native presentation labels or source Arc text.");
  }
  return output;
}

export async function main({ project, argv }) {
  if (argv.length > 1 || (argv.length === 1 && argv[0] !== "--check")) {
    throw new Error("Usage: node scripts/roadmap.mjs [--check]");
  }
  // Existing shared Arc Loop setup installs the instrument here. Its internal
  // roadmap projection is used as a repository-maintenance tool, not a product SDK.
  const referenceDir = new URL(".agent-tools/node_modules/arc-loop/", project);
  const { readRoadmap, renderRoadmap } = await import(new URL("dist/modules/roadmap/index.js", referenceDir));
  const content = englishRoadmap(renderRoadmap(readRoadmap(fileURLToPath(project))));
  const target = new URL("ROADMAP.md", project);
  if (argv[0] === "--check") {
    if (await readFile(target, "utf8") !== content) throw new Error("ROADMAP.md is stale; run node scripts/roadmap.mjs.");
    console.log("ROADMAP.md is current.");
  } else {
    await writeFile(target, content, "utf8");
    console.log("ROADMAP.md updated.");
  }
}
