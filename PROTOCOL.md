# Shift-code capacity under declared coordinate uncertainty

## Research question and boundary

FoolProofJoint distinguishes joints using ternary shifts and treats short edges as a capacity limit. Can an inspectable finite packing desk identify how many distinguishable joint types remain when coordinates have explicit uncertainty, and where a strong greedy allocation falls short of the exact finite optimum?

This study independently models only the middle-section shift-code layer inspired by Section 5.10. It does not run author code, reproduce the 217 models, perform global corner assignment, classify envelope similarity, model all mating/interchangeability dependencies, or test actual fabrication. The exact solver is a standard finite clique computation, not a new algorithm. No measured assembly, strength, safety or user-time benefit is asserted. Author-reported percentages remain separate from our results.

## Frozen authored catalogue

Full product of:

- finger count n = 1, 2, 3, 4;
- required minimum internal gap g = 4, 6, 8 mm;
- required minimum end clearance e = 6, 8 mm.

There are 24 geometry contexts. Nominal fingers each have width 8 mm, nominal internal gaps 8 mm and nominal end gaps 8 mm. Each finger is translated by a coordinate in {−2, 0, +2} mm, keeping its width fixed. A code c is nominally admissible when 8+c[0] >= e, 8−c[n−1] >= e, and 8+c[i+1]−c[i] >= g for every adjacent pair. For n=1 the internal-gap requirement is vacuous; repeated contexts are retained and identified, not treated as independent observations. These dimensions are authored examples, not recommendations or measured tolerances.

Reverse orientation maps T(c)[i] = −c[n−1−i]. It preserves these symmetric end-clearance/internal-gap constraints. Collapse reversal orbits to their lexicographically smaller code. This avoids calling reversed versions independent joint types.

Two modes:

1. Reversible: reverse orientation is permitted for the same joint type.
2. Directional: a reversed orientation must be distinguishable even within the same type; require max_i |c[i]−T(c)[i]| > tau.

Evaluate tau = 0, 1, 2, 3, 4 mm in each context/mode: 240 complete finite worlds, no random sampling or confidence intervals. Interpret tau as twice a declared symmetric coordinate uncertainty epsilon. For two types c,d, let separation be min(max_i |c[i]−d[i]|, max_i |c[i]−T(d)[i]|). They are separated in this proxy iff separation > tau (strict; equality is ambiguous). This tests independent coordinate interval intersection under fixed correspondence. It is not a complete physical fit predicate; it omits elasticity, actual slot geometry, kerf, force, warping, global registration and out-of-plane constraints.

## Fixed controls and candidate

All policies use the same admissible codes, reversal convention and directional restrictions for each world, except the explicitly zero-uncertainty allocation below.

- Exact-distinct control: take every admissible reversal orbit passing the mode's tau=0 self-orientation check. Evaluate that same full set under the world's tau to count ambiguous unordered type pairs and directional self-orientation ambiguities. This is an authored ideal uniqueness control, not the complete author algorithm. It is not a valid robust packing when ambiguous pairs remain.
- Strong greedy control: for every eligible first code, repeatedly append a code compatible with all selected types. Rank candidates by greatest minimum separation from the selected set, then greatest degree in the induced remaining compatibility graph, then lexicographically smallest code. Retain the largest resulting codebook, with lexicographically smallest sorted codebook on cardinality ties. Empty eligibility gives an empty codebook. This all-seed control is distinct from a single arbitrary greedy seed.
- Candidate: exact maximum-cardinality clique in the same compatibility graph. Preserve an optimal codebook and an independently checkable optimality proof. Ties need not reproduce a particular codebook; all reported examples must be valid and attain the proved capacity.

No post-outcome changes to geometry grid, uncertainty levels, controls, mode restrictions or endpoints. Preserve every world, including empty catalogues, refusals, ties and any candidate/control differences.

## Endpoints

Primary: exact capacity minus strong all-seed greedy capacity across all 240 worlds; report counts of positive/zero/negative differences (negative would be an invariant failure), full per-world values, and the finite-grid mean. No general prevalence claim.

Secondary: exact-distinct control's pair and self-orientation ambiguity counts; capacity versus tau curves; exact and greedy minimum finger count within this grid for requested type counts 1 through 8 at fixed g/e/mode/tau. If no permitted count supports the request, explicitly return no solution within the tested grid. Do not silently lower uncertainty or relax geometry.

## Independent validation and provenance

Commit this protocol before executing the scientific runner. Freeze runner before outcomes. Refuse to overwrite first results. Unexpected runtime/invariant/check failure stops scoring and preserves FIRST_FAILURE. No inference/GPU/model is needed; existing MPS training remains untouched.

A separate oracle must independently regenerate admissible patterns, orientations and pair distances; verify each selected codebook, all ambiguity counts, greedy endpoint and summary arithmetic; verify exact capacity via a complete proof rather than trusting solver output. A suitable proof tree partitions candidate subsets by include/exclude branching and bounds leaves using independently validated proper colorings. Recompute compatibility from coordinates, check coloring classes cover the residual vertex set and contain no compatible pairs, and check every leaf upper bound against the returned capacity. Every branch must account for both inclusion and exclusion. Also brute enumerate subsets for n<=3, where reversal-canonical catalogues have at most 15 codes. Independently verify interval intersection using explicit lower/upper coordinate bounds for every relevant pair, not only a copy of the distance formula.

Fresh empty-directory execution must reproduce all scientific bodies, with timing excluded. Browser capacity/compatibility projections must match all saved worlds. No natural/model/hardware results may be fabricated if code or source data is unavailable.

## Useful application

Build a distinct, readable joint-pattern preflight desk: geometry and uncertainty controls; SVG patterns, valid/reversed comparison and explicit uncertain intervals; exact versus greedy capacity; a requested-type-count check and refusal; a full-world chart and proof/evidence disclosure; JSON export naming assumptions and coordinates. Keep the research question and actual finding ahead of detailed methodology. Nominal pattern sketches are illustrative, not verified production cutting files. Native desktop/phone/keyboard/error/export checks plus exact artifact/committed/hosted runtime verification are required before marking published. Preserve manual accessibility/performance gaps when not verified. No email or form submission.
