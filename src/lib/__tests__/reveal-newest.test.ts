import test from "node:test";
import assert from "node:assert/strict";
import { scrollNeeded } from "../reveal-newest";

test("the newest bubble under the panel scrolls by the overlap plus the gap", () => {
  assert.equal(scrollNeeded(447, 407), 48);
});
test("a bubble already clear of the panel needs no scroll", () => {
  assert.equal(scrollNeeded(300, 407), 0);
});
test("exactly the gap away from the panel is clear; one px more is not", () => {
  assert.equal(scrollNeeded(399, 407), 0);
  assert.equal(scrollNeeded(400, 407), 1);
});
test("the gap defaults to 8 and can be passed in", () => {
  assert.equal(scrollNeeded(447, 407, 0), 40);
  assert.equal(scrollNeeded(447, 407, 20), 60);
});
