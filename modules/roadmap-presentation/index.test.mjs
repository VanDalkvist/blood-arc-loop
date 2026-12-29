import { test } from "node:test";
import assert from "node:assert/strict";
import { englishRoadmap } from "./index.mjs";

test("localizes dynamic reached counts and decision labels without altering links", () => {
  assert.equal(englishRoadmap("**12 \u0438\u0437 16 \u0430\u0440\u043e\u043a \u0434\u043e\u0441\u0442\u0438\u0433\u043d\u0443\u0442\u043e**"), "**12 of 16 arcs reached**");
  assert.equal(englishRoadmap("[\u0420\u0435\u0448\u0435\u043d\u0438\u0435 3](x)"), "[Decision 3](x)");
});

test("rejects unknown non-English source prose or presentation labels", () => {
  assert.throws(() => englishRoadmap("\u044f"), /non-English prose/);
});
