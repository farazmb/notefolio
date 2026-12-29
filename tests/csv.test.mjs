import test from "node:test";
import assert from "node:assert/strict";
import { escapeCsvCell } from "../src/lib/csv.ts";

test("quotes cells and escapes embedded quotes", () => {
  assert.equal(escapeCsvCell('note "A"'), '"note ""A"""');
});

test("neutralizes spreadsheet formula prefixes after whitespace and controls", () => {
  for (const prefix of ["=", "+", "-", "@"]) {
    assert.equal(escapeCsvCell(` \t${prefix}1+1`), `"' \t${prefix}1+1"`);
  }
});

test("preserves serial strings and empty values", () => {
  assert.equal(escapeCsvCell("000001"), '"000001"');
  assert.equal(escapeCsvCell(null), '""');
});
