# Spell Foundry

Open **Foundry** in the sandbox lab dock, or append `?foundry=1`. The modal owns input within its bounds. Close it to return to arena controls. On compact screens use Sources, Graph and Preview & edit to switch areas.

![Desktop authoring view](evidence/editor/desktop.png)

1. Choose a demonstration, a template under Create, or New blank graph. A generated draft opens separately. Select an element, delivery, role, complexity and energy budget to constrain generation. Create also includes read-only legacy inspection and an option to seed new work from existing structure.
2. Search with **/**. A plus adds a node before the output. Focus takes you to an existing assignment. Edit its value in Properties. Change the Name node to rename a project. Give a fork its own UID before bundling.
3. Drag nodes to move them and drag empty space to pan. Zoom with the wheel or − / +. Use Fit for the whole graph, F for selected nodes, and Layout for automatic organization. Shift-click or Multi extends the selection. Shift-drag or Box draws a marquee.
4. Connect a right port to a left port. Teal circles represent execution dependencies. Gold squares carry typed values. A data wire overrides a literal. Disconnect individual edges from Properties. Required parameters must reach Output. Two connected assignments of one type are invalid. Duplicate responsibly, for example to temporarily compare disconnected alternatives.
5. Ctrl or Command with C, V, D, G, Z, Shift-Z, Y or S invokes copy, paste, duplicate, group, undo, redo, redo or save. Delete removes a selection. Ctrl shortcuts for text stay native. Collapsing a group affects only layout. Save block creates a session clipboard entry for reuse in another draft. Extract subgraph stores a single-entry, single-exit sequence in the graph, checks the hash and exposes per-instance scalar overrides. Nested fragment references are listed without recursive parameter editing.
6. Use Timeline for timings, Visuals for constrained presentation and quality settings, and Balance for estimates. Run an isolated scenario, then inspect Lab metrics, export the report or run the suite. Lab also controls the simulation seed. Trace shows event payloads. See [timeline controls](TIMELINE-AUTHORING.md).
7. Changes autosave locally after two seconds. Projects offers manual saves, new copies, revision comparison, restore as an undoable edit and trash recovery. The local project contains layout and graph. Export creates a validated package independent of editor layout. Projects can load one ability from a package into a new draft. Export review request starts a local evidence workflow. Neither operation approves or publishes anything.

## Browser checks

The captures use the isolated editor module, actual runtime simulation, and Chromium software WebGL with emulated touch and reduced motion. They do not demonstrate a physical phone or the surrounding arena. A browser pass edited damage, checked undo and redo, saved a revision, compared it, stepped and scrubbed playback, dragged a node, resized through 1440×900, 1280×720, 1024×768, 768×1024, 900×412, 568×320 and 360×640, then tapped through draft creation and the inspector. Small landscape screens have limited vertical space. Use zoom or portrait mode for multi-row editing. Larger graphs require navigation or Fit. Event marks can overlap, so use Trace for exact access.

![Phone graph](evidence/editor/phone.png)
![Phone replay](evidence/editor/phone-preview.png)

Use Export project to include camera, positions and groups. A project import opens as a copy. Export on the main toolbar writes a gameplay package. The [three-study example](example-package.json) can be opened through Projects. The staged host review is documented in [the test report](TEST-REPORT.md).
