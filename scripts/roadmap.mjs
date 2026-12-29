import { main } from "../modules/roadmap-presentation/index.mjs";
await main({ project: new URL("../", import.meta.url), argv: process.argv.slice(2) });
