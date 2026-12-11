# Regression report

| Run | Tests | Passed | Failed | Skipped | Production build |
|---|---:|---:|---:|---:|---|
| Genesis base d78bd8b | 1,640 | 1,640 | 0 | 0 | All packs, Atlas, precache and staged site passed |
| Integrated Catalyst | 1,766 | 1,766 | 0 | 0 | All packs, Atlas, precache and staged site passed |

Both full runs enabled the optional Chromium float-framebuffer check. Node 24.24.0 ran the repository test command. The sandbox file inventory fingerprint was updated for the intentional source changes. Legacy pack and Atlas digests, vendor source files, catalog entries and public IDs are unchanged.

| Suite | Evidence |
|---|---|
| Graph | All 23 elements, 253 mixed pairs, 529 ordered pairs, 1,771 distinct triples and 12,167 ordered triples. Checks include permutations, explicitly grouped compositions, legacy pair tiers and schema rejection. |
| Families and signatures | The 12 primitives and 69 named edges exercise thresholds, counterplay, quantities, payoff and expiry. |
| Scheduler | Delayed fronts, bounded queues, contested junctions, energy split, explicit product-capacity refusals, duplicate suppression, cancellation, replay and terminal hashes. |
| Host integration | Live UCSM and Genesis terrain contacts, defenses, cancellation, reused actors, product debits, five existing advanced mechanic families and the five versioned contracts. |
| Independent probes | Randomized workload with 240 serialized replay comparisons across checkpoint rollover. Matching terrain ticks, damage and terminal state at 60 Hz, 144 Hz and with a 175 ms stall. |
| Presentation | Resource ownership, active replacement, reduced motion, same-key reuse, instance limits, disposal and age after skipped display frames. Original #48 regressions remain in the full run. |
| Browser | The lab harness loads all 69 signatures, checks that a displayed matrix row contains 23 selectable outcomes, and exercises linked cells, seed, reset, step, replay, responsive layout and teardown. The capture manifest records retained products and frame ticks. |

Reproduce after installing dependencies with the package lockfiles. The production build installs pack dependencies if missing.

```sh
npm ci
npm run build
PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs CHROMIUM_EXECUTABLE=/absolute/path/to/chromium npm test
```

The automated results establish mechanical and rendering invariants. The independent art gate remains open. [Visual scorecard](VISUAL-SCORECARD.md) · [Lab controls](REACTION-LAB.md)
