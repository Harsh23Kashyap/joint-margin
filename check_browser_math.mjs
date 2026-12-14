import assert from "node:assert/strict";
import fs from "node:fs";
import {
  compareCoordinates,
  reverseCode,
  requestMinimum,
} from "./site/math.mjs";
const data = JSON.parse(
  fs.readFileSync(new URL("./site/study.json", import.meta.url)),
);
let pairChecks = 0,
  selfChecks = 0;
for (const r of data.worlds) {
  for (let i = 0; i < r.eligible_codes.length; i++) {
    const a = r.eligible_codes[i];
    if (r.mode === "directional")
      assert.equal(
        compareCoordinates(a, reverseCode(a), r.tau).ambiguous,
        false,
      );
    selfChecks++;
    for (let j = i + 1; j < r.eligible_codes.length; j++) {
      const b = r.eligible_codes[j];
      const ambiguous =
        compareCoordinates(a, b, r.tau).ambiguous ||
        compareCoordinates(a, reverseCode(b), r.tau).ambiguous;
      assert.equal(!ambiguous, r.compatibility[i].includes(j));
      pairChecks++;
    }
  }
  for (let i = 0; i < r.distinct_control_codes.length; i++) {
    const a = r.distinct_control_codes[i];
    assert.equal(
      r.mode === "directional" &&
        compareCoordinates(a, reverseCode(a), r.tau).ambiguous,
      r.distinct_self_ambiguities.includes(i),
    );
    for (let j = i + 1; j < r.distinct_control_codes.length; j++) {
      const b = r.distinct_control_codes[j];
      assert.equal(
        compareCoordinates(a, b, r.tau).ambiguous ||
          compareCoordinates(a, reverseCode(b), r.tau).ambiguous,
        r.distinct_ambiguous_pairs.some((p) => p[0] === i && p[1] === j),
      );
      pairChecks++;
    }
  }
}
for (const row of data.requests)
  for (const policy of ["exact", "greedy"])
    assert.equal(
      requestMinimum(data.worlds, row, row.requested_types, policy),
      row[policy + "_minimum_fingers"],
    );
assert.throws(() => requestMinimum(data.worlds, data.worlds[0], 0), RangeError);
assert.throws(() => requestMinimum(data.worlds, data.worlds[0], 9), RangeError);
assert.throws(() => compareCoordinates([3], [0], 2), RangeError);
console.log(
  JSON.stringify({
    state: "passed",
    pair_checks: pairChecks,
    self_checks: selfChecks,
    request_policy_checks: 960,
  }),
);
