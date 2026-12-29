import test from "node:test";
import assert from "node:assert/strict";
import { toolCategories, toolRegistry } from "../src/data/tools.ts";

test("registry contains fifteen unique, categorized tools with canonical routes", () => {
  assert.equal(toolRegistry.length, 15);
  assert.equal(new Set(toolRegistry.map((tool) => tool.id)).size, 15);
  assert.equal(new Set(toolRegistry.map((tool) => tool.href)).size, 15);

  for (const tool of toolRegistry) {
    assert.ok(toolCategories.includes(tool.category));
    assert.match(tool.href, /^\/[a-z0-9-]+\/$/);
  }
});

test("every registered tool has valid contextual related-tool references", () => {
  const ids = new Set(toolRegistry.map((tool) => tool.id));

  for (const tool of toolRegistry) {
    assert.ok(tool.related.length > 0, `${tool.id} has no related tools`);
    assert.ok(!tool.related.includes(tool.id), `${tool.id} links to itself`);
    for (const relatedId of tool.related) {
      assert.ok(ids.has(relatedId), `${tool.id} references unknown ${relatedId}`);
    }
  }
});
