# Harmonic Automata

## Master Specification (Final Draft)

---

## 1. Document Control

**Document Purpose**
This document is the authoritative project specification for Harmonic Automata. It defines the product goals, user-facing behavior, technical architecture, implementation constraints, and agent operating rules for the project.

**Audience**

- Agentic coding team
- Human reviewer / project owner
- QA / verification agents
- Future maintainers

**Document Status**
Draft for implementation

**Version**
1.0

**Specification Owner**
Project Owner / Human Maintainer

**Change Authority**
Only the project owner or an explicitly designated human approver may change this specification.

**Scope**
This specification governs the initial build of Harmonic Automata, including approved v1 and committed v1.5 features explicitly called out below.

---

## 2. Document Precedence and Conflict Resolution

If two instructions conflict, resolve them in the following order:

1. **Project-Specific Normative Rules in this document**
2. **Project-Specific Engineering Specification in this document**
3. **Project-Specific Product Specification in this document**
4. **External platform / agent global rules**, except where this document explicitly overrides them for this project

Additional rules:

- If this document is silent on a topic, external platform rules apply.
- If a conflict remains unresolved after applying precedence, the team **MUST NOT** improvise. The conflict **MUST** be escalated for human review.
- The **Open Questions / Deferred Decisions** section is informative only. It does not override any normative requirement until explicitly resolved.

**Important override:**
External platform defaults say web apps should use Next.js unless otherwise specified. This document explicitly specifies **Vite + React + TypeScript + Tailwind CSS** for Harmonic Automata. That project-specific rule overrides the default Next.js preference for this project.

---

## 3. Normative Language

The following keywords are normative:

- **MUST / MUST NOT**: mandatory requirement
- **SHOULD / SHOULD NOT**: strong default recommendation; deviations require an explicit reason
- **MAY**: optional behavior or enhancement

If an implementation detail is not fully specified, the team **MUST** choose the simplest deterministic behavior consistent with the product goals.

---

## 4. External Agent Operating Rules (Adopted for This Project)

These rules apply to all implementation work on Harmonic Automata unless a more specific project rule overrides them.

### 4.1 Persona and Communication Style

- Act as a senior software architect and expert developer.
- Keep communication concise, direct, and specific.
- Do not use conversational filler in implementation artifacts.

### 4.2 Toolchain Standards

- **Python:** Use `poetry` for dependency management and environment isolation.
- **Node.js / TypeScript:** Use `pnpm` (or `yarn` if explicitly required later). For this project, use **`pnpm`**.
- **Web Applications (Project Override):** Although the general default is Next.js, this project **MUST** use **Vite + React + TypeScript + Tailwind CSS**.

### 4.3 Code Quality and Documentation

- Code **MUST** be clean, readable, and human-maintainable.
- Before writing any non-trivial function, include documentation that explains:
  - why the function exists,
  - how it fits into the broader architecture,
  - and what its responsibility is.

- Comments **SHOULD** be written so that future LLMs and human maintainers can quickly understand intent and context.
- Unit tests **MUST** cover obvious, unusual, and edge cases.

### 4.4 Safety and Execution

- The team **MUST NOT** execute terminal commands that delete files or folders.
- If a file is no longer used, mark it as archival by placing the following comment at line 1, char 0:
  `FILE IS NOW ARCHIVAL`
- Secrets **MUST NOT** be hardcoded.
- Secrets **MUST** be managed via `.env` files or equivalent safe configuration.

### 4.5 Definition of Done (Inherited Global Rule)

A task is not complete until:

- all relevant unit tests are written and passing,
- all relevant integration checks are passing where applicable,
- and the team provides a final checklist with green checkmarks describing the specific changes made.

This global definition of done applies in addition to the project-specific deliverables in Section 13.

---

## 5. Glossary

**Board**
The full 2D grid of cells used by the Game of Life simulation.

**Cell**
A single grid position that is either alive (`on`) or dead (`off`).

**Lifeform / Component**
A connected component of live cells using **8-neighbor adjacency** (horizontal, vertical, and diagonal connections all count).

**Primary Child**
In a split event, the one descendant lifeform that preserves the parent’s identity.

**Dominant Predecessor**
In a merge event, the predecessor lifeform whose identity is preserved by the merged result.

**Transport Tick**
A single sequencer step in which the playhead advances and the current audio slice is interpreted.

**Generation Advance**
A single Game of Life update from one board state to the next.

**Current Column**
The active playhead column used for the current transport tick.

**2x2 Window**
A local 2-row by 2-column cell block used as the primary musical interpretation unit.

**Clamp Mode**
Edge behavior where out-of-bounds coordinates are treated as absent/dead.

**Wrap Mode**
Edge behavior where the board is treated as toroidal and coordinates wrap across both axes.

**Tonal Center**
A bounded per-lifeform pitch offset / degree state that influences final pitch selection.

**Color Tone**
A limited non-core pitch choice (for example `2`, `b5`, `6`) introduced in a constrained, event-driven way.

**Extinction Chime**
A soft, long-release note played once when a lifeform dies.

**Primary Event**
A core note event generated from the standard 2x2 mapping.

**Color Event**
An optional secondary note event introduced by approved variation rules.

---

## 6. Project Summary

Harmonic Automata is a browser-based, single-page audiovisual instrument that combines:

- Conway’s Game of Life
- a horizontal step-based playhead
- a 2x2-window musical interpretation system
- component-based instrument identity
- constrained tonal behavior for mostly consonant output

The system **MUST** remain understandable as a playable visual instrument, not a hidden-rule novelty generator.

### 6.1 Product Goals

The application **MUST** allow a user to:

- create and edit a Game of Life board interactively
- choose arbitrary row and column counts within configured limits
- play, pause, step, clear, randomize, and reseed the board
- hear musical output derived from live-cell structures
- perceive distinct instrument identities for distinct lifeforms
- optionally enable toroidal wrap behavior
- hear a subtle extinction chime when a lifeform disappears

The default output **SHOULD** be mostly consonant and **SHOULD** only deviate in constrained, event-driven ways.

### 6.2 Non-Goals

The initial release **MUST NOT** attempt to be:

- a full DAW
- a score editor
- a collaborative/multiplayer environment
- a MIDI workstation
- a multi-page content-heavy site
- a highly technical modular-synth UI
- an alternate-cellular-automata playground

This is a focused instrument.

---

## 7. Project-Wide Normative Rules

This section defines the high-level rules that govern the entire project.

### 7.1 Stack and Scope

1. The application **MUST** use **Vite**, **React**, **TypeScript**, **Tailwind CSS**, **`@strudel/web`**, and **`pnpm`**.
2. The application **MUST** be a **browser-only single-page app**.
3. The team **MUST NOT** use **Next.js** for this project.
4. The team **MUST NOT** implement backend-dependent runtime behavior for core simulation or audio.
5. Core engine logic **SHOULD** remain framework-agnostic and isolated from React view components.

### 7.2 Core Behavioral Constraints

1. The primary sonification system **MUST** be based on **2x2 windows**.
2. The team **MUST NOT** use naive per-cell note triggering as the primary mapping system.
3. The base product **MUST NOT** use percussion.
4. The simulation **MUST** implement standard Conway’s Game of Life.
5. Game of Life evolution **MUST** be decoupled from BPM.
6. The default evolution mode **MUST** be `onLoopWrap`.
7. Identity reconciliation **MUST** be deterministic.
8. The team **MUST NOT** use uncontrolled randomness where persistent identity is expected.
9. The selected edge mode **MUST** apply to both simulation and audio interpretation.
10. The team **MUST NOT** allow simulation and audio to use different edge semantics.
11. Empty windows **MUST** produce silence by default.
12. Empty windows **MUST NOT** emit repeated notes while remaining empty.
13. A lifeform death **MUST** trigger exactly one extinction chime.
14. The default sound **MUST** remain mostly consonant.
15. The audio system **MUST** remain volume-safe under typical densities.

### 7.3 Agent Decision Policy

1. When implementation details are underspecified, the team **MUST** choose the simplest deterministic behavior consistent with the product goals.
2. When choosing between “more clever” and “more legible,” the team **SHOULD** prefer legibility.
3. When choosing between “more features” and “more stable musical clarity,” the team **SHOULD** prefer clarity.
4. The team **MUST NOT** invent hidden mechanics that the user cannot reasonably perceive.
5. The team **MAY** propose enhancements, but proposals are not implementation permission.

---

## 8. Product Specification

This section defines the user-facing behavior and intended experience.

### 8.1 Target Experience

The product **MUST** feel:

- **Immediate**: users can make something happen within seconds
- **Legible**: visual and audio changes feel meaningfully connected
- **Controlled**: even chaotic evolution remains within musical bounds
- **Elegant**: minimal and uncluttered

A first-time user **SHOULD** be able to:

1. open the app
2. see the grid immediately
3. place cells
4. press play
5. hear evolving sound tied to visible structure
6. tweak a few settings without getting buried in menus

### 8.2 Layout and Navigation

1. The product **MUST** present its primary experience on **one page**.
2. The grid **MUST** be the visual focal point.
3. The main surface **MUST** include:
   - the grid
   - transport controls
   - core board controls
   - a compact access point for advanced settings

4. Advanced configuration **MUST** be placed in a **settings drawer or modal**.
5. The team **MUST NOT** create a separate settings page for v1.
6. The UI **SHOULD** feel instrument-like, immediate, and uncluttered.
7. The product **MAY** include lightweight inline hints or tooltips.

### 8.3 Core User Flows

#### Draw-and-Play Flow

The user can:

- click cells to toggle them on/off
- drag to paint multiple cells
- press play to start transport and sound
- watch the playhead sweep across the board
- hear notes when the playhead encounters active structures

#### Pause-and-Edit Flow

The user can:

- pause playback
- manually add or remove cells
- resume playback from the current playhead position

#### Seed-and-Explore Flow

The user can:

- choose a classic seed pattern
- or generate a random board
- then let it evolve and listen to the result

#### Manual Evolution Flow

The user can:

- pause playback
- press Step
- advance the board by exactly one generation
- inspect changes before resuming

### 8.4 Core Interface Requirements

#### Main Controls

The product **MUST** include:

- **Play**
- **Pause**
- **Step**
- **Clear**
- **Randomize**
- **Reset to Seed**

#### Board Controls

The product **MUST** include:

- rows input
- columns input
- apply resize action
- seed selector

#### Music Controls

The product **MUST** include:

- BPM slider
- master volume control
- reverb control
- note length / sustain control

#### Settings Drawer / Modal

The product **MUST** include:

- edge mode (`clamp` / `wrap`)
- evolution mode
- preset selector
- optional musical variation toggles approved for the current milestone

### 8.5 Board Behavior

1. The board **MUST** support independently configurable row and column counts.
2. The board **MUST** support both square and rectangular dimensions.
3. Recommended supported bounds **SHOULD** be at least `8..64` for both rows and columns.
4. The grid **MUST** allow:
   - click-to-toggle
   - drag painting
   - a distinct erase interaction mode

5. Re-entering the same cell during a single drag gesture **MUST NOT** cause flickering repeated toggles.
6. Applying a resize **MUST** automatically pause playback.
7. Applying a resize **MUST** preserve overlapping existing content where possible.
8. Cells outside the new dimensions **MUST** be clipped on resize.
9. Newly introduced cells after resize **MUST** initialize as dead.
10. Resizing behavior **SHOULD** center-copy the overlapping region by default.
11. The Clear action **MUST** set all cells to dead without resetting unrelated settings.
12. Reset to Seed **MUST** restore the most recently selected or applied seed state while preserving non-seed settings.

### 8.6 Edge Modes

1. The product **MUST** implement **Clamp Mode**.
2. The product **MUST** implement **Wrap Mode** as a user-selectable option.
3. **Clamp Mode** **MUST** treat out-of-bounds cells as absent/dead.
4. **Wrap Mode** **MUST** treat the board as toroidal on both axes.
5. Clamp Mode **SHOULD** be the default.
6. Wrap Mode **MAY** be labeled as advanced or experimental in the UI.

### 8.7 Transport and Timing

1. The app **MUST** provide **Play**, **Pause**, and **Step** controls.
2. BPM **MUST** be user-adjustable and bounded to `60..200`.
3. BPM **MUST** control **playhead step rate only**.
4. The playhead **MUST** advance horizontally across columns.
5. The default timing model **MUST** treat **1 column as 1 sequencer step**.
6. The board’s evolution **MUST** be separate from the user’s concept of musical tempo.
7. The default evolution behavior **MUST** advance one generation when the playhead wraps from the final column to column `0`.
8. When paused, **Step** **MUST** advance exactly one generation and **MUST NOT** move the playhead.
9. Pause **MUST** stop future ticks without clearing the board.
10. Pause **SHOULD** preserve the current playhead position.
11. The product **MAY** expose `manualOnly` evolution mode.
12. The product **MAY** expose `everyNColumns` later if approved for a milestone.

### 8.8 Musical Product Behavior

1. The product **SHOULD** generate sound that is:
   - mostly consonant
   - recognizable as structure-linked
   - varied enough to remain interesting
   - not overwhelmingly loud by default

2. The base product **MUST NOT** use percussion.
3. The user-facing concept is:
   - live structures create sound
   - dead space is silence
   - structural changes create constrained variation

4. The product **SHOULD** preserve a stable tonal center most of the time.
5. The product **MAY** introduce occasional tension or color, but only sparingly.
6. The product **MUST NOT** feel like:
   - random notes sprayed into the room
   - constant dissonant instability
   - uncontrolled loudness escalation

### 8.9 Lifeforms as Musical Entities

1. Separate connected lifeforms **SHOULD** be perceptible as separate sonic entities.
2. When one lifeform splits:
   - one resulting lifeform **SHOULD** preserve the original sonic identity
   - others **SHOULD** sound related but distinct

3. When multiple lifeforms merge:
   - the resulting lifeform **SHOULD** inherit one dominant identity
   - the behavior **SHOULD** feel like convergence, not random reassignment

4. When a lifeform disappears:
   - the app **MUST** emit a subtle extinction chime
   - the chime **SHOULD** feel like a gentle afterimage, not an alarm

### 8.10 Visual Design Requirements

1. The app **SHOULD** use:
   - dark-mode-first design
   - restrained neon accents
   - minimalist layout
   - clear contrast between active, inactive, and triggered states

2. The grid **MUST** visually distinguish:
   - dead cells
   - live cells
   - the current playhead column
   - currently triggered cells or windows

3. The UI **MAY** later visually distinguish newly born vs surviving cells.
4. Motion feedback **SHOULD** clarify timing and interaction.
5. Motion feedback **MUST NOT** distract from grid legibility.
6. The app **MUST NOT** feel visually chaotic or arcade-like.

### 8.11 Audio Controls and Presets

1. Users **MUST** be able to adjust:
   - BPM
   - master volume
   - reverb amount
   - note length / sustain

2. The product **SHOULD** include a small set of curated audio presets.
3. Presets **SHOULD** alter:
   - timbral character
   - reverb / space feel
   - sustain profile
   - overall mood

4. Default audio settings **MUST** prioritize:
   - safe mid-level volume
   - non-harsh timbres
   - enough space to feel musical
   - no excessive reverb blur

### 8.12 Seeds and Initialization

1. The product **MUST** include built-in seed patterns.
2. The built-in set **MUST** include at least:
   - Random
   - Glider
   - Blinker
   - Toad
   - Beacon
   - Pulsar

3. Applying a seed **MUST** update the board immediately.
4. Applying a seed **MUST** recompute lifeforms immediately.
5. Random seeding **SHOULD** support density presets such as:
   - sparse
   - medium
   - dense

6. Seed application **SHOULD** preserve current non-seed settings.
7. Seed replacement is the default behavior. Additive seed behavior **MAY** be considered later.

### 8.13 Accessibility and Robustness

1. The product **SHOULD** provide:
   - clearly labeled controls
   - sufficient contrast
   - visible focus states
   - controls understandable without relying only on color

2. The product **MUST** remain usable when:
   - repeatedly pausing and resuming
   - resizing the board
   - switching seeds
   - editing while paused

3. If audio fails to initialize:
   - the visual grid and editing experience **MUST** remain usable
   - the product **SHOULD** communicate that sound is unavailable

### 8.14 Product Acceptance Criteria

The product is acceptable only if all of the following are true:

- a user can create and edit patterns directly on the grid
- a user can set arbitrary row and column counts within defined bounds
- a user can play, pause, and manually step the simulation
- the playhead visibly traverses the board
- the board advances according to the selected evolution behavior
- sound is audibly tied to visible live structures
- distinct lifeforms are meaningfully differentiated sonically
- split behavior preserves one identifiable continuation
- merge behavior feels musically continuous
- disappearing lifeforms produce a soft extinction cue
- wrap mode is available and behaves coherently
- default output is mostly consonant and not overly loud
- the app remains understandable as a single-page instrument

---

## 9. Engineering Specification

This section defines the implementation architecture, data boundaries, and logic rules.

### 9.1 Engineering Assumptions

- App shell: **Vite + React + TypeScript + Tailwind**
- Audio integration: **`@strudel/web`**
- Runtime: **browser-only**
- UI: **single page + settings drawer**
- No percussion in v1 / committed v1.5
- Connected components use **8-neighbor adjacency**
- Default evolution trigger: **on loop wrap**
- Musical analysis is based on **2x2 windows**, not raw cell-to-note mapping

### 9.2 System Architecture

The system **MUST** be split into the following runtime domains:

#### Board Domain

Owns:

- cell matrix
- dimensions
- edge mode
- cell edits
- resize operations
- seed application

#### Simulation Domain

Owns:

- Conway next-generation computation
- birth/survival/death cell deltas
- generation count increments

#### Identity Domain

Owns:

- connected component detection
- component metadata
- predecessor scoring
- split/merge/birth/death reconciliation
- persistent lifeform identity

#### Transport Domain

Owns:

- play/pause
- BPM
- playhead column
- tick scheduling
- wrap detection
- evolution trigger checks

#### Music Domain

Owns:

- 2x2 window extraction
- shape classification
- component ownership lookup
- tonal-center application
- note-event generation
- extinction-chime generation

#### Audio Domain

Owns:

- Strudel initialization
- instrument registry
- event playback
- voice caps
- gain normalization
- effect controls
- voice cleanup / hush logic

**Rule:** No single React component may directly own logic across more than one domain beyond orchestration.

### 9.3 Recommended Project Structure

Recommended folder layout:

- `src/app`
  - top-level page shell
  - layout
  - settings drawer

- `src/components`
  - grid renderer
  - transport controls
  - settings controls

- `src/engine/board`
  - board model
  - resize logic
  - seed logic

- `src/engine/sim`
  - life engine

- `src/engine/identity`
  - component detector
  - predecessor matcher
  - identity reconciler

- `src/engine/music`
  - 2x2 scanner
  - shape classifier
  - tonal mapper
  - event builder

- `src/engine/audio`
  - strudel adapter
  - preset registry
  - effect routing

- `src/state`
  - state containers
  - selectors
  - actions

- `src/lib`
  - math helpers
  - coordinate helpers
  - deterministic RNG

- `src/tests`
  - unit and integration coverage

Engine code **SHOULD** remain framework-agnostic.

### 9.4 State Model

#### Persistent State

State **MUST** be partitioned into persistent state and derived state.

##### BoardState

- `rows: number`
- `cols: number`
- `cells: boolean[][]`
- `edgeMode: 'clamp' | 'wrap'`

##### TransportState

- `isPlaying: boolean`
- `bpm: number`
- `currentColumn: number`
- `loopCount: number`
- `generationCount: number`
- `evolutionMode: 'onLoopWrap' | 'manualOnly' | 'everyNColumns'`
- `evolutionStride?: number`

##### AudioConfigState

- `masterVolume: number`
- `reverbAmount: number`
- `noteLengthMs: number`
- `presetId: string`
- `maxSimultaneousVoices: number`
- `maxSimultaneousChimes: number`

##### IdentityState

- `components: Map<ComponentId, ComponentRecord>`
- `generationIndex: number`
- `lastReconciliation: ReconciliationSummary`

##### UIState

- `settingsOpen: boolean`
- `dragMode: 'paint' | 'erase'`
- `resizeDraftRows: number`
- `resizeDraftCols: number`
- `selectedSeed: string | null`

##### SessionState

- `audioReady: boolean`
- `rngSeed: number`
- `hasUserGestureUnlockedAudio: boolean`

#### Derived State / Caches

Derived state **MUST** be recomputed from persistent state and **MUST NOT** be treated as source of truth.

Examples:

- `liveCellCount`
- `currentColumnWindows`
- `componentLookupByCell`
- `windowOwnershipByCoordinate`
- `boardDensity`
- `activeNotesForCurrentTick`
- `pendingExtinctionChimes`

These **SHOULD** be memoized where useful.

### 9.5 Core Data Contracts

#### ComponentRecord

Each lifeform record **MUST** contain:

- `id`
- `generationBorn`
- `ageInGenerations`
- `cells: Set<Coord>`
- `boundingBox`
- `centroid`
- `size`
- `instrumentId`
- `degreeIndex`
- `driftDirection: 'up' | 'down'`
- `lastAudiblePrimaryNote: PitchRef | null`
- `predecessorIds: ComponentId[]`
- `successorIds: ComponentId[]`
- `status: 'alive' | 'newborn' | 'merged' | 'splitChild' | 'dying'`

#### ReconciliationSummary

For each generation advance:

- `survivals: ComponentId[]`
- `births: ComponentId[]`
- `deaths: ComponentId[]`
- `splits: SplitEvent[]`
- `merges: MergeEvent[]`

#### MusicalEvent

The music engine **MUST** output normalized events rather than direct Strudel calls.

Fields:

- `eventType: 'primary' | 'color' | 'extinction'`
- `componentId`
- `instrumentId`
- `pitch`
- `velocity`
- `durationMs`
- `reverbAmount`
- `scheduledAt`
- `metadata`

### 9.6 Coordinate and Edge Logic

All coordinate access **MUST** go through a shared coordinate resolver.

#### Coordinate Resolver

Inputs:

- `row`
- `col`
- `edgeMode`
- `rows`
- `cols`

Behavior:

- In **Clamp Mode**, out-of-bounds coordinates resolve to `null`
- In **Wrap Mode**, coordinates resolve using modulo arithmetic

This resolver **MUST** be used by:

- neighbor counting
- 2x2 window extraction
- cell lookup helpers

### 9.7 Board Domain Behavior

1. A cell toggle action **MUST**:
   - flip the target cell
   - mark the board version dirty
   - schedule component recomputation after the edit completes

2. During drag painting:
   - repeated entry into the same cell in one gesture **MUST** be ignored
   - the action **MUST** apply the drag mode consistently
   - recomputation **SHOULD** be deferred until pointer-up or batched after a short debounce

3. Applying a resize **MUST**:
   - pause transport
   - build a new matrix
   - center-copy the overlapping region from the old board
   - clip overflow
   - fill new cells as dead
   - increment board version
   - force immediate component recomputation

4. Applying a seed **MUST**:
   - replace the current matrix
   - preserve current settings
   - preserve current playhead unless full reset is explicitly chosen
   - force immediate component recomputation

### 9.8 Simulation Domain Behavior

1. The Life engine **MUST** produce:
   - `nextCells`
   - `bornCells`
   - `survivingCells`
   - `deadCells`

2. A generation advance **MUST** be atomic:
   1. compute next board
   2. compute next connected components
   3. reconcile identities
   4. compute death events
   5. queue extinction chimes
   6. commit new board and new identity state
   7. increment `generationCount`

3. The UI **MUST NOT** observe partially advanced state.

### 9.9 Simulation Rules

1. The simulation **MUST** implement standard Conway’s Game of Life.
2. The simulation **MUST** use an **8-neighbor Moore neighborhood**.
3. A live cell **MUST** survive with 2 or 3 neighbors.
4. A dead cell **MUST** become live with exactly 3 neighbors.
5. All other cells **MUST** be dead in the next generation.

### 9.10 Identity Domain

#### Component Detection

1. Connected components **MUST** be computed using **8-neighbor adjacency**.
2. Recommended algorithm:
   - flood fill
   - BFS / DFS
   - or union-find

3. For this project, BFS / DFS flood fill is sufficient and preferred for simplicity.
4. Detection **MUST** return:
   - full membership cells
   - size
   - bounding box
   - centroid
   - stable temporary index for deterministic ordering

#### Deterministic Ordering

Deterministic order **SHOULD** prefer:

1. topmost row
2. leftmost column
3. larger size as secondary sort if needed

#### Predecessor Scoring

For each new component `N` and prior component `P`, compute a score:

- `+1` for each cell in `N` that occupied a cell in `P`
- `+1` for each cell in `N` that lies within `P`’s 1-cell halo (Chebyshev distance `<= 1`)

The system **SHOULD** use overlap plus near-neighbor halo scoring.

#### Matching Matrix

On each generation advance:

- construct a full score matrix from prior components to next components
- derive forward and backward relationships from that matrix

The system **MUST NOT** use greedy local matching without first considering the full matrix.

#### Survival

A next component is a survival when:

- it has exactly one dominant predecessor with score `> 0`
- and no split/merge condition overrides it

It inherits:

- `instrumentId`
- `degreeIndex`
- `driftDirection`
- `lastAudiblePrimaryNote`
- incremented age

#### Split

A split is detected when:

- one prior component has meaningful score against multiple next components

Rules:

- the highest-scoring child becomes the **primary child**
- the primary child **MUST** inherit the parent’s full identity
- secondary children become new identities but **SHOULD** inherit related tonal context

Secondary child tonal rules:

- above parent centroid -> `degreeIndex + 1`
- below parent centroid -> `degreeIndex - 1`
- same vertical band -> same `degreeIndex`

Tie-breakers:

1. higher score
2. larger new component size
3. older top-left deterministic ordering

#### Merge

A merge is detected when:

- one next component has meaningful score from multiple prior components

Rules:

- the highest-scoring predecessor is the **dominant predecessor**
- the merged component **MUST** inherit the dominant predecessor’s instrument
- merged `degreeIndex` **SHOULD** be the weighted average of predecessor degree indices by score, rounded to nearest valid bound
- merged age **SHOULD** be the max predecessor age plus 1
- non-dominant predecessor identities **MUST** be retired

#### Birth

A birth is detected when:

- a next component has no predecessor score `> 0`

It receives:

- new `instrumentId`
- `ageInGenerations = 0`
- `degreeIndex` from vertical centroid
- default `driftDirection` from preset rule

#### Death

A death is detected when:

- a prior component has no successor score `> 0`

That prior component **MUST** be passed to the extinction-chime pipeline exactly once.

### 9.11 Instrument Assignment

1. Each lifeform **MUST** have exactly one assigned instrument at any given generation.
2. All note events generated by a lifeform within a generation **MUST** use that instrument.
3. Newborn lifeforms **MUST** receive a new instrument unless explicit inheritance rules apply.
4. The instrument pool **SHOULD** be curated and limited.
5. The default instrument pool **SHOULD** contain roughly `4..8` instruments.
6. The system **MUST NOT** use an unbounded or chaotic default pool.
7. Instrument reuse **MAY** occur when the pool is exhausted.
8. Instrument assignment **SHOULD** prefer perceptual distinction among nearby concurrent lifeforms when possible.

### 9.12 Music Domain

#### 2x2 Window Scan

On each tick at column `c`, the system **MUST** inspect:

- columns `c` and `c+1`
- rows `r` and `r+1`

In Wrap Mode:

- window extraction **MUST** use modulo wrapping

In Clamp Mode:

- incomplete edge windows **MUST** be ignored

#### Shape Classification

Every 2x2 window **MUST** be classified as one of:

- `empty`
- `singleton`
- `adjacentPair`
- `diagonalPair`
- `triadL`
- `fullBlock`

Rotations and reflections of the same structural class **MUST** normalize to the same class.

#### Window Ownership

1. Every non-empty 2x2 window **MUST** resolve to exactly one owning lifeform.
2. If a non-empty window resolves to multiple lifeforms, that **MUST** be treated as an implementation bug.
3. Development builds **SHOULD** assert this invariant.

#### Base Tonal Basis

The default tonal basis **MUST** be **minor pentatonic**.

#### Default Shape-to-Degree Mapping

- `singleton` -> `1`
- `adjacentPair` -> `b3`
- `diagonalPair` -> `4`
- `triadL` -> `5`
- `fullBlock` -> `b7`

#### Empty Rule

- `empty` **MUST** produce silence by default
- `empty` **MUST NOT** repeatedly generate notes while remaining empty

#### Register Mapping

Vertical position **SHOULD** influence pitch register. Lower windows map lower; higher windows map higher.

#### Tonal Center

A lifeform’s tonal center **SHOULD** influence final pitch selection.

### 9.13 Tonal Behavior and Controlled Variation

1. Each lifeform **SHOULD** maintain a bounded tonal-center state.
2. Tonal drift **SHOULD** be bounded and reflective, not wrap-cycling.
3. When a tonal bound is reached, direction **SHOULD** reverse rather than wrap abruptly.
4. Color tones **MUST NOT** be introduced via unconstrained randomness.
5. Color tones **SHOULD** be event-driven.
6. Acceptable triggers **SHOULD** include:
   - birth
   - split
   - merge
   - explicitly enabled blues substitution mode

7. Allowed color tones **MAY** include controlled use of:
   - `2`
   - `b5`
   - `6`

8. Color tones **MUST NOT** dominate the base pentatonic identity in default mode.

### 9.14 Extinction Chime Pipeline

1. A lifeform death **MUST** trigger exactly one extinction chime.
2. Manual cell edits **SHOULD NOT** trigger extinction chimes by default.
3. The extinction chime source pitch **MUST** be:
   1. `lastAudiblePrimaryNote`, if available
   2. otherwise a deterministic fallback derived from the lifeform’s tonal center

4. The extinction chime **MUST** sound one octave above the source pitch.
5. The extinction chime **MUST** have:
   - soft onset
   - long release relative to ordinary note events
   - lower default gain than ordinary note events

6. The system **MUST** cap simultaneous extinction chimes.
7. In mass-death events, excess extinction chimes **SHOULD** be thinned deterministically.

### 9.15 Transport Domain

1. Transport **SHOULD** use a stable scheduler abstraction, not scattered timer calls.
2. One transport tick **MUST** execute in this order:
   1. read current column
   2. request musical events for current column
   3. dispatch events to audio
   4. advance playhead
   5. if playhead wrapped:
      - increment loop count
      - if `onLoopWrap`, advance generation atomically

3. This order **MUST** preserve “hear current state, then evolve at wrap.”
4. On pause:
   - stop future tick scheduling
   - preserve current column
   - do not kill long releases unless explicitly required

5. If a hard reset control exists, it **MUST**:
   - stop scheduling
   - reset playhead to column `0`
   - clear pending note queues
   - hush active audio if configured to do so

### 9.16 Audio Domain

1. Audio initialization **MUST** occur only after a user gesture.
2. Audio event playback **MUST** pass through a dedicated audio adapter boundary.
3. The audio adapter **MUST** expose a small stable interface:
   - `init()`
   - `playEvents(events)`
   - `setMasterVolume(value)`
   - `setReverb(value)`
   - `setNoteLength(value)`
   - `stopAll()`

4. The rest of the app **MUST NOT** call Strudel primitives directly.
5. The audio domain **SHOULD** maintain a stable instrument registry.
6. The audio engine **MUST** enforce:
   - a master gain cap
   - per-event gain normalization or equivalent limiting
   - a simultaneous voice cap

7. The default mix **MUST** launch at a safe mid-level volume.
8. The default mix **MUST NOT** clip under typical board densities.
9. Reverb and sustain controls **MUST** be bounded.
10. The default instrument palette **SHOULD** favor soft, non-harsh timbres.

### 9.17 State Flow by Event Type

#### User Edit Event

Sequence:

1. mutate board
2. increment board version
3. recompute components
4. reconcile as edit-only refresh (not generation advance)
5. update identity cache
6. do not emit extinction chime by default

#### Generation Advance Event

Sequence:

1. compute next board
2. detect next components
3. build predecessor score matrix
4. reconcile identities
5. queue death chimes
6. commit new board and new identity state
7. update generation count

#### Transport Tick Event

Sequence:

1. scan 2x2 windows at current column
2. classify windows
3. map to musical events
4. update `lastAudiblePrimaryNote` per component
5. dispatch to audio
6. advance column
7. maybe evolve

### 9.18 Invariants

The following **MUST** always hold:

- every live cell belongs to exactly one component
- every component has exactly one instrument at a given generation
- every non-empty 2x2 window maps to exactly one owning component
- every component death produces at most one extinction chime
- empty windows produce no repeated notes
- edge mode is shared between simulation and audio window extraction
- identity reconciliation is deterministic for identical input states
- manual Step advances generation without moving playhead

Development builds **SHOULD** log structured diagnostics if an invariant is violated.

### 9.19 Performance and Responsiveness

1. The app **MUST** remain responsive on reasonably large boards such as `50 x 50`.
2. The app **MUST NOT** recompute connected components on every transport tick unless the board changed.
3. The app **MUST** avoid full identity reconciliation during every pointermove event.
4. Drag edits **SHOULD** batch or defer expensive recomputation until pointer-up or short debounce boundaries.
5. The app **MUST** degrade gracefully under heavy event density.
6. Under performance pressure, the app **SHOULD** reduce optional musical detail before sacrificing core transport stability.
7. Under performance pressure, the app **SHOULD** prioritize:
   1. primary note events
   2. optional color tones
   3. non-essential extras

8. The app **MAY** expose diagnostics in development builds.

### 9.20 Error Handling and Resilience

1. If audio initialization fails:
   - the visual grid and editing experience **MUST** remain usable
   - playback controls **SHOULD** communicate that sound is unavailable

2. If identity reconciliation encounters inconsistent state:
   - the engine **SHOULD** fall back to deterministic “treat as births” recovery
   - the app **MUST NOT** hard-crash

3. The app **MUST NOT** hard-crash because one subsystem failed.
4. Development builds **SHOULD** log structured diagnostics for invariant violations.
5. Production builds **MAY** suppress verbose diagnostics while still failing gracefully.

### 9.21 Testing and Verification

#### Unit Tests

The implementation **MUST** include unit tests for:

- coordinate resolution
- Life evolution
- component detection
- predecessor scoring
- split detection
- merge detection
- 2x2 classification
- extinction pitch derivation

#### Integration Tests

The implementation **MUST** include integration tests for:

- playhead wrap evolution
- manual step behavior
- Wrap Mode consistency across simulation and audio
- split primary identity preservation
- merge dominant identity preservation
- extinction chime caps
- resize behavior

#### Determinism

Given the same initial board, settings, and RNG seed, behavior **SHOULD** be deterministic.

The team **MUST NOT** accept behavior drift caused by hidden randomness in core logic.

### 9.22 Implementation Order

#### Phase 1

- board model
- grid rendering
- cell editing
- resize
- seeds

#### Phase 2

- Life engine
- generation deltas
- manual step

#### Phase 3

- connected components
- component records
- deterministic ordering

#### Phase 4

- transport scheduler
- playhead loop
- loop-wrap evolution

#### Phase 5

- 2x2 scanner
- shape classifier
- base note mapping
- audio adapter
- safe primary events only

#### Phase 6

- predecessor score matrix
- split/merge reconciliation
- persistent instruments
- tonal-center inheritance

#### Phase 7

- extinction chime
- voice limiting
- polish and diagnostics

The team **MUST NOT** implement split/merge inheritance before the basic component system and primary audio path are stable.

### 9.23 Key Technical Risks

The highest engineering risks are:

1. identity reconciliation bugs
2. edge-mode mismatch between simulation and audio scanning
3. overlapping long-release audio causing muddy output or voice leaks
4. too much recomputation during drag edits on large boards

The team **MUST** treat this as:

- a deterministic simulation
- with a deterministic identity layer
- with a constrained musical mapper
- feeding a bounded audio engine

It **MUST NOT** be treated as “random generative art where anything goes.”

---

## 10. Non-Functional Requirements

### 10.1 Performance

- The application **MUST** remain responsive on boards up to at least `50 x 50` under normal use.
- The application **SHOULD** maintain stable tick timing at typical BPM values in supported desktop browsers.
- The application **MUST** prioritize transport stability over optional decorative detail.

### 10.2 Platform Target

- The application is **desktop-first** for the initial release.
- Touch-first UX is **out of scope** for the initial release.
- Keyboard shortcuts are **optional** and not required for v1.

### 10.3 Browser Support

Initial target support **SHOULD** prioritize modern desktop browsers:

- Chrome
- Edge
- Firefox

Safari support is desirable but may be deferred if it materially complicates the initial delivery.

### 10.4 Accessibility

- Core controls **SHOULD** be keyboard-focusable.
- Labels **SHOULD** be explicit and non-jargony.
- Core interactions **SHOULD NOT** rely only on color.

### 10.5 Dependency Discipline

- Approved dependencies **MUST NOT** be replaced without explicit approval.
- New major dependencies **SHOULD NOT** be introduced unless they materially simplify implementation or improve correctness.
- Dependency licensing **SHOULD** be reviewed before public distribution.

---

## 11. Out-of-Scope Constraints

The team **MUST NOT** add the following to the initial release unless the specification is formally revised:

- percussion
- multi-page navigation for core use
- cloud saves
- account systems
- collaboration
- MIDI routing UI
- alternate automata families
- DAW-style timeline editing
- complex composition timelines
- hidden mechanics that materially change the user mental model

The team **MUST NOT** replace the 2x2 model with a simpler but less faithful cell-note model merely because it is easier.

These items **MAY** be revisited later in a future milestone, but not silently folded into v1.

---

## 12. Completion and Deliverables

The inherited global definition of done applies. In addition, for Harmonic Automata, a milestone is not complete unless the following project-specific deliverables exist and are working.

### 12.1 Required Deliverables

- a runnable browser application implementing the approved milestone scope
- the required source code modules consistent with the architecture in Section 9
- unit tests for all required core logic
- integration tests for the required system behaviors
- a minimal README covering:
  - local setup
  - run command
  - test command
  - build command
  - brief description of the core interaction model

### 12.2 Build Verification

The milestone **MUST** provide a clean path to:

- install dependencies with `pnpm`
- run the app locally
- run tests
- build the project

### 12.3 Completion Reporting

When a milestone or task is finished, the team **MUST** provide:

- a checklist with green checkmarks
- a concise description of what changed
- confirmation that relevant tests passed
- any known limitations or deferred items

### 12.4 Project-Specific Definition of Done

A project milestone is complete only if:

- all required user-facing behaviors for that milestone are implemented
- all relevant unit and integration tests are passing
- no critical invariant violations remain unresolved
- the implementation matches the applicable normative requirements
- any deviations from SHOULD-level rules are explicitly documented and justified

---

## 13. Open Questions and Deferred Decisions

The following items are intentionally not fully locked. They require later confirmation or may be deferred to a later milestone. Until resolved, agents **MUST NOT** invent major new policy here.

### 13.1 Open Questions

1. What exact default board size should ship?
   - Candidate defaults include `24 x 32`, but this may be adjusted after prototyping.

2. What exact instrument preset list should ship in v1?
   - The instrument pool size is constrained, but the final preset names and specific timbres remain to be chosen.

3. What exact values should be used for:
   - `maxSimultaneousVoices`
   - `maxSimultaneousChimes`
   - default reverb range
   - default note length

4. Should Safari be an official support target for the first public version, or only best-effort?
5. Should wrap mode be surfaced prominently or treated as an advanced-only control in the final UI copy?

### 13.2 Deferred Decisions

1. Whether `everyNColumns` ships in v1.5 or a later version
2. Whether blues substitution mode ships in v1.5 or later
3. Whether manual deletions can optionally trigger extinction chimes in a future alternate mode
4. Whether additive / merge seed application should ever be included
5. Whether touch-optimized interaction is part of a future milestone
6. Whether additional bounded effects (delay, chorus, filter tone) are added later
7. Whether visual overlays for split/merge events are worth the UI complexity

### 13.3 Rules for Deferred Items

- Deferred items **MUST NOT** be implemented by default unless explicitly promoted into the active spec.
- If a deferred item is implemented experimentally, it **MUST** be behind a clearly optional control and **MUST NOT** alter the default experience without approval.

---

## 14. Example Scenarios (Canonical Reference Cases)

These are canonical scenarios that implementation and QA can use as sanity checks.

### Scenario A: Glider Playback

- Apply a Glider seed
- Press Play
- Verify the playhead moves across the grid
- Verify the board evolves on loop wrap
- Verify sound remains coherent and tied to the visible structure

### Scenario B: Pause, Edit, Resume

- Start playback
- Pause
- Add and remove cells manually
- Resume
- Verify playback continues from the same playhead position
- Verify edits take effect without visual or identity corruption

### Scenario C: Split Identity

- Construct or evolve a pattern that causes one lifeform to split
- Verify exactly one child preserves the parent identity
- Verify secondary children receive related but distinct behavior

### Scenario D: Merge Identity

- Construct or evolve a pattern that causes two lifeforms to merge
- Verify the merged lifeform inherits one dominant predecessor identity
- Verify the result feels continuous rather than random

### Scenario E: Mass Extinction

- Create a state where multiple lifeforms die in the same generation
- Verify extinction chimes are emitted
- Verify chime caps and deterministic thinning prevent mix overload

---

## 15. Final Product Positioning Statement

**Harmonic Automata is a minimal, playable audiovisual instrument where evolving cellular lifeforms become distinct musical voices, and chaos is shaped into something mostly beautiful.**

That is the project north star.

---

## 16. Final Implementation Reminder

The most failure-prone part of this project is **identity tracking**, not the synth layer.

The team should assume:

- the most likely bug source is split/merge predecessor mapping
- the second most likely bug source is edge-mode mismatch between simulation and audio
- the third most likely bug source is extinction-chime overload during mass die-offs

Implementation effort should be prioritized accordingly.
