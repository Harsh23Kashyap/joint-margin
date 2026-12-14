# Joint Margin

[Open the pattern preflight](https://harsh23kashyap.github.io/joint-margin/).

Joint Margin asks how many distinguishable finger-shift patterns remain when coordinates have explicit uncertainty. It shows a finite capacity, a strong greedy comparison, the actual interval evidence and an explicit refusal when a type-count request has no solution within the tested grid.

The first finding is a tie: exact search adds no capacity over strong all-seed greedy selection in any of 240 authored settings. Ideal uniqueness alone produces pair ambiguities in 93 settings under this coordinate model. This is not a measured fabrication failure rate.

The source is Keunwoo Park, Conrad Lempert, Muhammad Abdullah, Shohei Katakura, Jotaro Shigeyama, Thijs Roumen and Patrick Baudisch, [*FoolProofJoint: Reducing Assembly Errors of Laser Cut 3D Models by Means of Custom Joint Patterns*, CHI 2022](https://thijsroumen.eu/data/publications/2022-CHI-FoolProofJoint.pdf), DOI [10.1145/3491102.3501919](https://doi.org/10.1145/3491102.3501919). Credit for ternary shifts, interchangeability and symmetry handling belongs to the source authors. This project independently studies a bounded middle-section coordinate abstraction; it does not reproduce their full system or 217-model evaluation.

## What is here

- [Prospective protocol](PROTOCOL.md), committed before implementation and outcomes in the private execution history; source hashes and commit identifiers are recorded in [SOURCE_EXECUTION.json](SOURCE_EXECUTION.json). This public repository is a curated release, not the private execution history.
- The first saved [summary](results/summary.json), all 240 worlds and 480 type-count requests, including repeated one-finger geometry contexts, empty sets and refusals.
- A standard exact clique solver, a strong all-seed greedy control, and an ideal distinctness control. No new packing algorithm is claimed.
- Independent coordinate-interval reconstruction and proper-coloring proofs of optimality. Every returned proof terminates at the root bound in this cohort. Direct subset enumeration additionally checks 180 settings with at most three fingers.
- The interactive application and its shipped arithmetic checks. You can change nominal geometry, orientation requirements and uncertainty; inspect either orientation of a pattern pair; step through coordinates; and export a self-contained JSON preflight.

## Run and verify

Python 3.12+ and Node 24 are used for release verification, with no Python package dependencies.

```sh
python3 verify_release.py
python3 -m http.server 8000 --directory site
```

Open http://localhost:8000. `verify_release.py` checks science and runtime hashes, runs the separate geometric/proof checker and toy-graph preflight, checks the complete application projection and browser module, and executes the frozen runner in a new temporary directory. Original results are never overwritten. Fresh gzip comparison uses decompressed scientific bodies because gzip headers can vary across Python versions; original committed containers retain their recorded hashes. Timing metadata is not a scientific outcome.

## Scope and interpretation

Nominal fingers/gaps are 8 mm wide; authored shifts are −2, 0 and +2 mm. The finite grid varies one through four fingers, gap/end-clearance requirements, two orientation modes and five uncertainty limits. Independent interval intersection assumes fixed coordinate correspondence. It omits real slots, kerf, elasticity, force, strength, registration and out-of-plane constraints. Diagram sketches are not production cutting files, physical mating simulations or safety certificates.

Exact and strong greedy capacities tie in all 240 settings. There are 93 settings with distinct-control pair ambiguities, 48 with directional self-orientation ambiguities, 52 empty eligible sets and 246 unsupported requests among 480 requested-type rows. The ambiguity counts overlap. One-finger internal-gap contexts repeat; these results describe the authored grid, not independent samples or real-world frequencies. See [FINDINGS.md](FINDINGS.md).

No author code or model corpus was acquired from the inspected primary project pages. No fabrication, human-subject or assembly-speed experiment was run. The paper's 65%, 47% and 97% source figures are not our results. Manual spoken-screen-reader, OS reduced-motion, 200% browser zoom, exhaustive contrast and external usability remain unverified. Native responsive and keyboard checks are not substitutes for those audits. A performance score is reported only if an actual service response supplies one.

The paper PDF is linked, not redistributed. Our implementation and authored examples use the MIT license; source-author attribution is retained.
