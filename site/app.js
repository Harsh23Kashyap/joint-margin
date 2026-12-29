import { compareCoordinates, requestMinimum, reverseCode } from "./math.mjs";

const el = (id) => document.getElementById(id);
const state = {
  n: 3,
  gap: 4,
  end: 6,
  mode: "reversible",
  tau: 2,
  a: 0,
  b: 1,
  reversed: false,
  coordinate: 0,
};
let data,
  world,
  timer = null;

function stopTrace() {
  clearTimeout(timer);
  timer = null;
  el("play").textContent = "Trace coordinates";
  el("play").setAttribute("aria-pressed", "false");
}
function svgElement(parent, tag, attributes, text) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attributes).forEach(([k, v]) => node.setAttribute(k, v));
  if (text !== undefined) node.textContent = text;
  parent.append(node);
  return node;
}
function capacityChart() {
  const svg = el("capacity-chart");
  const narrow = matchMedia("(max-width:600px)").matches;
  const width = narrow ? 350 : 600,
    height = 260;
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.replaceChildren();
  const rows = data.worlds.filter(
    (r) =>
      r.fingers === state.n &&
      r.minimum_gap === state.gap &&
      r.minimum_end_clearance === state.end &&
      r.mode === state.mode,
  );
  const max = Math.max(1, ...rows.map((r) => r.exact_capacity));
  for (const tick of [0, max]) {
    const y = 205 - (160 * tick) / max;
    svgElement(svg, "line", {
      x1: 35,
      y1: y,
      x2: width - 12,
      y2: y,
      stroke: "var(--line)",
      "stroke-width": 1,
    });
    svgElement(
      svg,
      "text",
      {
        x: 26,
        y: y + 5,
        "text-anchor": "end",
        fill: "var(--muted)",
        "font-size": 14,
      },
      tick,
    );
  }
  rows.forEach((r, i) => {
    const x = 45 + (i * (width - 65)) / 5,
      bar = (width - 80) / 12;
    svgElement(svg, "rect", {
      x,
      y: 205 - (160 * r.exact_capacity) / max,
      width: bar,
      height: (160 * r.exact_capacity) / max,
      fill: "var(--accent)",
    });
    svgElement(svg, "rect", {
      x: x + bar + 3,
      y: 205 - (160 * r.greedy_capacity) / max,
      width: bar,
      height: (160 * r.greedy_capacity) / max,
      fill: "none",
      stroke: "var(--other)",
      "stroke-width": 2,
    });
    svgElement(
      svg,
      "text",
      {
        x: x + bar,
        y: 230,
        "text-anchor": "middle",
        fill: "var(--ink)",
        "font-size": 14,
      },
      r.tau,
    );
    svgElement(
      svg,
      "text",
      {
        x: x + bar,
        y: Math.max(23, 194 - (160 * r.exact_capacity) / max),
        "text-anchor": "middle",
        fill: "var(--ink)",
        "font-size": 14,
      },
      r.exact_capacity,
    );
  });
  svgElement(
    svg,
    "text",
    {
      x: width - 10,
      y: 252,
      "text-anchor": "end",
      fill: "var(--muted)",
      "font-size": 13,
    },
    "τ (mm)",
  );
  el("capacity-values").replaceChildren();
  for (const r of rows) {
    const p = document.createElement("p");
    p.textContent = `τ ${r.tau} mm: exact ${r.exact_capacity}; strong greedy ${r.greedy_capacity}.`;
    el("capacity-values").append(p);
  }
}
function renderRequest() {
  if (!world) return;
  const types = Number(el("types").value);
  try {
    const minimum = requestMinimum(data.worlds, world, types);
    const other = requestMinimum(data.worlds, world, types, "greedy");
    el("request").textContent =
      minimum === null
        ? `Request: ${types} types. No solution within the tested one-to-four-finger grid at these constraints.`
        : world.exact_capacity >= types
          ? `Request: ${types} types. This edge has enough proxy capacity. Minimum in the tested grid: ${minimum} finger${minimum === 1 ? "" : "s"} (strong greedy: ${other}).`
          : `Request: ${types} types. This edge is too small in the proxy. Minimum in the tested grid: ${minimum} fingers (strong greedy: ${other}).`;
    el("export").disabled = false;
  } catch {
    el("request").textContent =
      "Enter a whole type count from 1 through 8. The previous geometry has not been changed.";
    el("export").disabled = true;
  }
}
function renderPair() {
  if (!world) return;
  const codes = world.canonical_codes;
  if (!codes.length) {
    el("pair-state").textContent =
      "No nominal pattern is available under these constraints.";
    el("patterns").replaceChildren();
    return;
  }
  const a = codes[state.a],
    rawB = codes[state.b],
    b = state.reversed ? reverseCode(rawB) : rawB;
  const shown = compareCoordinates(a, b, state.tau);
  const either =
    compareCoordinates(a, rawB, state.tau).ambiguous ||
    compareCoordinates(a, reverseCode(rawB), state.tau).ambiguous;
  const same = state.a === state.b;
  const directional = state.mode === "directional";
  const ineligible =
    directional &&
    [a, rawB].some(
      (c) => compareCoordinates(c, reverseCode(c), state.tau).ambiguous,
    );
  el("pair-state").textContent =
    `${same ? "Same type: overlap in its permitted orientation is expected. " : `Two different types: ${either ? "at least one orientation is ambiguous" : "both orientations are separated"}. `}Shown orientation: ${shown.ambiguous ? "all coordinate intervals overlap" : "at least one coordinate separates"}. ${ineligible ? "At least one selected pattern fails the directional self-orientation requirement." : ""} Highlighted coordinate ${state.coordinate + 1} of ${state.n}.`;
  el("orientation").setAttribute("aria-pressed", String(state.reversed));

  state.coordinate %= state.n;
  const svg = el("patterns"),
    narrow = matchMedia("(max-width:600px)").matches;
  const width = narrow ? 350 : 700,
    height = narrow ? 440 : 330;
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.replaceChildren();
  const left = 35,
    right = width - 20,
    scale = (right - left) / (16 * state.n + 8);
  const yA = 45,
    yB = narrow ? 145 : 130;
  for (const [code, y, name, color] of [
    [a, yA, "A", "var(--accent)"],
    [b, yB, "B", "var(--other)"],
  ]) {
    svgElement(
      svg,
      "text",
      { x: 10, y: y + 15, fill: "var(--ink)", "font-size": 15 },
      name,
    );
    svgElement(svg, "line", {
      x1: left,
      y1: y + 28,
      x2: right,
      y2: y + 28,
      stroke: "var(--line)",
      "stroke-width": 2,
    });
    code.forEach((shift, i) => {
      const start = 8 + 16 * i + shift;
      svgElement(svg, "rect", {
        x: left + start * scale,
        y,
        width: 8 * scale,
        height: 28,
        fill: "none",
        stroke: color,
        "stroke-width": 2,
      });
      svgElement(svg, "line", {
        x1: left + (12 + 16 * i + shift) * scale,
        y1: y - 8,
        x2: left + (12 + 16 * i + shift) * scale,
        y2: y + 35,
        stroke: color,
        "stroke-width": 1.5,
      });
      svgElement(
        svg,
        "text",
        {
          x: left + (12 + 16 * i + shift) * scale,
          y: y + 55,
          fill: "var(--ink)",
          "font-size": 14,
          "text-anchor": "middle",
        },
        `${shift > 0 ? "+" : ""}${shift}`,
      );
    });
  }
  const startY = narrow ? 260 : 235,
    spacing = narrow ? 36 : 21;
  shown.coordinates.forEach((r, i) => {
    const y = startY + i * spacing;
    svgElement(
      svg,
      "text",
      { x: 10, y: y + 4, fill: "var(--ink)", "font-size": 14 },
      i + 1,
    );
    if (i === state.coordinate)
      svgElement(svg, "rect", {
        x: left - 5,
        y: y - 13,
        width: right - left + 10,
        height: 27,
        fill: "var(--paper)",
        stroke: "var(--line)",
        "stroke-dasharray": "3 3",
      });
    for (const [bounds, offset, color] of [
      [r.a, -4, "var(--accent)"],
      [r.b, 4, "var(--other)"],
    ]) {
      const x1 = left + bounds[0] * scale,
        x2 = left + bounds[1] * scale;
      svgElement(svg, "line", {
        x1,
        y1: y + offset,
        x2,
        y2: y + offset,
        stroke: color,
        "stroke-width": 4,
      });
      svgElement(svg, "line", {
        x1,
        y1: y + offset - 5,
        x2: x1,
        y2: y + offset + 5,
        stroke: color,
        "stroke-width": 2,
      });
      svgElement(svg, "line", {
        x1: x2,
        y1: y + offset - 5,
        x2,
        y2: y + offset + 5,
        stroke: color,
        "stroke-width": 2,
      });
    }
  });
  el("coordinate-values").replaceChildren();
  shown.coordinates.forEach((r, i) => {
    const p = document.createElement("p");
    p.textContent = `Coordinate ${i + 1}: A [${r.a.join(", ")}] mm; B [${r.b.join(", ")}] mm; ${shown.overlaps[i] ? "overlap" : "separated"}.`;
    el("coordinate-values").append(p);
  });
}
function render() {
  stopTrace();
  if (!data) return;
  world = data.worlds.find(
    (r) =>
      r.fingers === state.n &&
      r.minimum_gap === state.gap &&
      r.minimum_end_clearance === state.end &&
      r.mode === state.mode &&
      r.tau === state.tau,
  );
  if (!world) throw new Error("Selected setting is not in the saved census");
  el("status").textContent =
    `Saved setting ${world.id + 1} of 240 · ${state.n} finger${state.n === 1 ? "" : "s"} · ${state.mode} · ε = ±${state.tau / 2} mm${world.duplicate_geometry_context ? " · repeated one-finger geometry" : ""}`;
  el("exact").textContent = world.exact_capacity;
  el("greedy").textContent = world.greedy_capacity;
  el("distinct").textContent = world.distinct_control_codes.length;
  el("ambiguities").textContent =
    `The ideal distinct control has ${world.distinct_ambiguous_pairs.length} ambiguous unordered type pairs and ${world.distinct_self_ambiguities.length} directional self-orientation ambiguities here. It is not a robust codebook when either count is nonzero.`;
  el("tau-label").textContent = `${state.tau} mm`;
  el("tau").setAttribute(
    "aria-valuetext",
    `${state.tau} millimeters; coordinate intervals plus or minus ${state.tau / 2} millimeters`,
  );
  for (const button of el("fingers").querySelectorAll("button"))
    button.setAttribute(
      "aria-pressed",
      String(Number(button.dataset.n) === state.n),
    );
  for (const mode of ["reversible", "directional"])
    el(mode).setAttribute("aria-pressed", String(state.mode === mode));
  el("codebooks").textContent = JSON.stringify(
    {
      eligible_codes: world.eligible_codes,
      exact: world.exact.map((i) => world.eligible_codes[i]),
      strong_greedy: world.greedy.map((i) => world.eligible_codes[i]),
      optimality_proof: world.optimality_proof,
    },
    null,
    2,
  );
  for (const [id, key] of [
    ["pattern-a", "a"],
    ["pattern-b", "b"],
  ]) {
    state[key] = Math.min(
      state[key],
      Math.max(0, world.canonical_codes.length - 1),
    );
    el(id).replaceChildren();
    world.canonical_codes.forEach((code, i) => {
      const option = document.createElement("option");
      option.value = i;
      option.textContent = `${i + 1}: [${code.join(", ")}] mm`;
      el(id).append(option);
    });
    el(id).value = state[key];
  }
  el("loaded").hidden = false;
  el("comparison").hidden = false;
  capacityChart();
  renderRequest();
  renderPair();
}
async function load() {
  stopTrace(); data = null; world = null;
  el("loaded").hidden = true; el("comparison").hidden = true; el("export").disabled = true;
  el("status").textContent = "Loading saved settings…";
  el("retry").hidden = true;
  try {
    const response = await fetch("study.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    data = await response.json();
    if (
      data.worlds?.length !== 240 ||
      data.requests?.length !== 480 ||
      data.summary?.ties !== 240
    )
      throw new Error("Unexpected saved census");
    render();
  } catch (error) {
    data = null;
    world = null;
    el("loaded").hidden = true;
    el("comparison").hidden = true;
    el("export").disabled = true;
    el("status").textContent =
      `Could not load the checked study (${error.message}). Retry when available.`;
    el("retry").hidden = false;
  }
}
for (const button of el("fingers").querySelectorAll("button"))
  button.addEventListener("click", () => {
    state.n = Number(button.dataset.n);
    state.coordinate = 0;
    render();
  });
for (const id of ["gap", "end"])
  el(id).addEventListener("change", () => {
    state[id] = Number(el(id).value);
    render();
  });
for (const mode of ["reversible", "directional"])
  el(mode).addEventListener("click", () => {
    state.mode = mode;
    render();
  });
el("tau").addEventListener("input", () => {
  state.tau = Number(el("tau").value);
  render();
});
el("types").addEventListener("input", renderRequest);
for (const [id, key] of [
  ["pattern-a", "a"],
  ["pattern-b", "b"],
])
  el(id).addEventListener("change", () => {
    stopTrace();
    state[key] = Number(el(id).value);
    renderPair();
  });
el("orientation").addEventListener("click", () => {
  stopTrace();
  state.reversed = !state.reversed;
  renderPair();
});
el("next-coordinate").addEventListener("click", () => {
  stopTrace();
  state.coordinate = (state.coordinate + 1) % state.n;
  renderPair();
});
el("play").addEventListener("click", () => {
  if (timer) {
    stopTrace();
    return;
  }
  if (!world) return;
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) {
    el("pair-state").textContent =
      "Reduced motion is enabled. Use Next coordinate for a static step.";
    return;
  }
  let frame = 0;
  function step() {
    state.coordinate = frame;
    renderPair();
    frame++;
    if (frame < state.n) {
      el("play").textContent = "Stop trace";
      el("play").setAttribute("aria-pressed", "true");
      timer = setTimeout(step, 700);
    } else stopTrace();
  }
  step();
});
matchMedia("(prefers-reduced-motion:reduce)").addEventListener("change", e => { if(e.matches) stopTrace(); });
el("workbench").querySelector(".parameters").addEventListener("focusin", stopTrace);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopTrace();
});
new IntersectionObserver((entries) => {
  if (entries.some((e) => !e.isIntersecting)) stopTrace();
}).observe(el("patterns"));
el("retry").addEventListener("click", load);
el("theme").addEventListener("click", () => {
  const dark = document.body.classList.toggle("dark");
  el("theme").setAttribute("aria-pressed", String(dark));
});
window.addEventListener("resize", () => {
  stopTrace();
  if (world) {
    capacityChart();
    renderPair();
  }
});
el("export").addEventListener("click", () => {
  if (!world) return;
  const types = Number(el("types").value);
  const receipt = {
    application: "Joint Margin",
    scope:
      "Authored coordinate-intersection proxy; not a fabrication, strength or safety certificate",
    world,
    requested_types: types,
    minimum_fingers_in_tested_grid: requestMinimum(data.worlds, world, types),
    selected_a: world.canonical_codes[state.a],
    selected_b: world.canonical_codes[state.b],
    b_reversed: state.reversed,
    shown_coordinate_comparison: compareCoordinates(
      world.canonical_codes[state.a],
      state.reversed
        ? reverseCode(world.canonical_codes[state.b])
        : world.canonical_codes[state.b],
      state.tau,
    ),
  };
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(receipt, null, 2)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "joint-margin-preflight.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
load();
