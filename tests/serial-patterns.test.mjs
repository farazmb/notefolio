import test from "node:test";
import assert from "node:assert/strict";
import { analyzeSerialPatterns } from "../src/lib/serial-patterns.ts";

test("classifies common patterns consistently without calling a solid a radar", () => {
  assert.deepEqual(analyzeSerialPatterns("777777"), ["solid"]);
  assert.deepEqual(analyzeSerialPatterns("123321"), ["radar"]);
  assert.deepEqual(analyzeSerialPatterns("121212"), ["repeater", "super-repeater", "two-digit"]);
  assert.deepEqual(analyzeSerialPatterns("101010"), ["repeater", "super-repeater", "two-digit", "binary"]);
});

test("preserves leading zero semantics for low serials", () => {
  assert.ok(analyzeSerialPatterns("000001").includes("low"));
  assert.ok(!analyzeSerialPatterns("000000").includes("low"));
  assert.ok(!analyzeSerialPatterns("000001").includes("radar"));
});

test("recognizes wrapping ladders and rejects malformed or unsupported lengths", () => {
  assert.ok(analyzeSerialPatterns("901234").includes("ascending"));
  assert.ok(analyzeSerialPatterns("987654").includes("descending"));
  assert.deepEqual(analyzeSerialPatterns("123"), []);
  assert.deepEqual(analyzeSerialPatterns("1234567890123"), []);
  assert.deepEqual(analyzeSerialPatterns("12AB56"), []);
});

test("supports four- and five-digit serial patterns", () => {
  assert.ok(analyzeSerialPatterns("1234").includes("ascending"));
  assert.ok(analyzeSerialPatterns("12345").includes("ascending"));
});

test("validates calendar dates including leap years", () => {
  assert.ok(analyzeSerialPatterns("02292000").includes("birthday"));
  assert.ok(!analyzeSerialPatterns("02292001").includes("birthday"));
  assert.ok(analyzeSerialPatterns("20000229").includes("birthday"));
});
