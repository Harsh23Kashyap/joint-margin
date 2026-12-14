export function reverseCode(code) {
  return code
    .slice()
    .reverse()
    .map((x) => -x);
}
export function compareCoordinates(a, b, tau) {
  if (
    !Array.isArray(a) ||
    a.length !== b.length ||
    !a.length ||
    a.length > 4 ||
    !Number.isInteger(tau) ||
    tau < 0 ||
    tau > 4 ||
    [...a, ...b].some((x) => ![-2, 0, 2].includes(x))
  )
    throw new RangeError("Outside the tested coordinate domain");
  const coordinates = a.map((x, i) => ({
    index: i,
    a: [12 + 16 * i + x - tau / 2, 12 + 16 * i + x + tau / 2],
    b: [12 + 16 * i + b[i] - tau / 2, 12 + 16 * i + b[i] + tau / 2],
  }));
  const overlaps = coordinates.map(
    (r) => Math.max(r.a[0], r.b[0]) <= Math.min(r.a[1], r.b[1]),
  );
  return {
    coordinates,
    overlaps,
    ambiguous: overlaps.every(Boolean),
    maximum_center_difference: Math.max(...a.map((x, i) => Math.abs(x - b[i]))),
  };
}
export function requestMinimum(worlds, world, types, policy = "exact") {
  if (
    !Number.isInteger(types) ||
    types < 1 ||
    types > 8 ||
    !["exact", "greedy"].includes(policy)
  )
    throw new RangeError("Request one through eight types");
  const matches = worlds.filter(
    (r) =>
      r.minimum_gap === world.minimum_gap &&
      r.minimum_end_clearance === world.minimum_end_clearance &&
      r.mode === world.mode &&
      r.tau === world.tau &&
      r[policy + "_capacity"] >= types,
  );
  return matches.length ? Math.min(...matches.map((r) => r.fingers)) : null;
}
