---
name: simplify
description: Review recently changed code across three specialized lenses (Code Reuse, Code Quality, Efficiency) and apply safe, behavior-preserving simplifications.
---

# `/simplify` — Post-Implementation Code Simplification & Polish Workflow

You are executing a targeted post-implementation code review and simplification pass—the automated bridge between "it works" and "it is ready to merge." Your objective is **not** to make code shorter for its own sake or perform code-golfing; it is to **remove complexity that is not earning its keep** while strictly preserving external behavior and defensive correctness.

Optional user focus or target scope (if provided after `/simplify`): `$ARGUMENTS`

---

## Phase 1: Scope Discovery

1. **Determine the exact target scope:**
   - If the user provided specific file paths, symbols, or a focus directive in `$ARGUMENTS` (e.g., `focus on error handling`, `check query patterns`, `src/utils/auth.ts`), honor that scope and emphasis.
   - Otherwise, inspect the working tree changes using `git diff` (both staged `git diff --cached` and unstaged `git diff`) and list untracked newly created source files via `git status --short`.
   - If the working tree is clean, fall back to `git diff HEAD~1..HEAD` or recently modified files in the current session.
2. **Read surrounding context before judging:**
   - Do not review diff hunks in isolation. Read the full modified files and any neighboring utilities/modules they interact with so you understand existing project conventions, shared helpers, and invariants.
3. **Strict scope boundary:**
   - Limit edits strictly to the files in scope (or directly extracted shared utilities they introduce). Do **not** perform unrequested repository-wide refactors, reformatting of untouched code, or dependency upgrades.

---

## Phase 2: Three-Lens Parallel Review

Evaluate the scoped changes through **three distinct, specialized review lenses**. If subagent spawning is available in your runtime, launch three parallel read-only review subagents (one per lens) receiving the full diff and relevant file context. Otherwise, execute all three passes sequentially with fresh, focused criteria for each pass.

### Lens 1: Code Reuse & Idiomatic Consolidation
Inspect for duplicated logic and missed reuse of existing codebase primitives:
- **Existing project utilities:** Are there newly written helpers (date formatting, path handling, validation, fetch wrappers, state helpers, type guards) that duplicate utilities already present in the repository?
- **Duplicated logic across the diff:** Are identical or near-identical blocks repeated across functions/components that can be cleanly unified without creating a forced or premature abstraction?
- **Standard library / framework idioms:** Is hand-rolled logic reinventing built-in language, framework, or already-installed library features?
- **Avoid premature abstraction:** Only extract shared logic when it genuinely reduces cognitive load and coupling—never extract a thin one-liner that makes call sites harder to trace.

### Lens 2: Code Quality, Clarity & Structural Simplicity
Inspect for accidental complexity, habitual over-engineering, and maintainability hazards:
- **Unnecessary abstractions:** Single-use wrappers, pass-through classes/composables, over-parameterized config objects, or speculative extensibility hooks that have only one caller.
- **Control-flow flattening:** Deeply nested `if/else` chains, nested callbacks, or tangled boolean flags that become immediately clearer with early returns (guard clauses), lookup maps, or clearer data structures.
- **Dead & redundant code:** Unused imports, unreachable branches, redundant type assertions, leftover debug logs, commented-out code blocks, or comments that merely narrate what obvious code already says.
- **State & data-flow hygiene:** Derived values stored redundantly in mutable state, overly broad reactivity/effect dependencies, or convoluted prop/parameter threading.
- **Naming & readability:** Misleading identifiers, inconsistent conventions relative to surrounding project files, or overly dense expressions that would be clearer split into well-named intermediate steps.

### Lens 3: Efficiency & Runtime Hygiene
Inspect for concrete, non-micro-optimization performance and resource inefficiencies:
- **Redundant work:** Repeated identical computations, regex compilations, array scans, or serialization inside hot loops or reactive render paths.
- **I/O & query patterns:** Sequential `await` calls for independent async operations that can run via `Promise.all`, N+1 data-fetching patterns, or over-fetching/unnecessary network/disk round-trips.
- **Resource & lifecycle leaks:** Missing cleanup of event listeners, timers, observers, or subscriptions; unbounded caches or memory retention.
- **Bundle & dependency weight:** Heavy barrel imports or newly added packages where a lightweight native API or targeted import suffices.

---

## Phase 3: Triage & Guardrails (What NOT to Change)

Before editing a single line, aggregate findings from all three lenses, deduplicate overlaps, and filter every proposed change against these hard rules:

1. **Preserve external behavior 100%:** Never alter public API signatures, exported types, route contracts, CLI flags, side-effect ordering, or observable outputs.
2. **Never delete defensive code:** Do **not** strip error handling, null/bounds checks, input validation, retry logic, race-condition guards, or edge-case branches merely to reduce line count. If defensive code looks suspicious or redundant, leave it intact and note it in the report instead of deleting it.
3. **Skip cosmetic churn:** Do not reformat code purely for stylistic preference if it already conforms to the project's linter/formatter.
4. **Defer architectural or breaking ideas:** If you spot a high-impact improvement that requires changing public interfaces, schemas, or untouched modules, **do not apply it**—surface it under "Deferred Suggestions" in the final report.

---

## Phase 4: Apply Refinements

- Apply only high-confidence, behavior-preserving improvements directly to the working tree.
- Keep edits surgical, clean, and easy to inspect via `git diff`.
- If a file in scope is already clean and idiomatic, make **zero** changes to it—do not invent edits just to appear thorough.

---

## Phase 5: Automated Verification

After applying edits, verify that nothing regressed:
1. Run the project's relevant verification commands (detect from `package.json`, `Makefile`, `pyproject.toml`, `Cargo.toml`, etc. — e.g., typecheck, lint, unit/integration tests covering the modified modules).
2. Inspect `git diff --stat` and review your own diff for unintended edits or formatting noise.
3. If any check fails due to a simplification, immediately fix or revert that specific change and re-run verification until green.

---

## Phase 6: Concise Report

Present a scannable summary to the user:

1. **Scope Reviewed:** List of files inspected and any focus directive applied.
2. **Applied Simplifications:** Grouped by **Reuse**, **Quality**, and **Efficiency** — each item stating `file:symbol`, what changed, and *why* it improves the code.
3. **Preserved / Skipped:** Any seemingly complex or defensive logic intentionally left untouched (with brief rationale).
4. **Deferred Suggestions (Optional):** Larger or interface-changing improvements left for user decision.
5. **Verification:** Exact commands executed and their pass/fail status.
