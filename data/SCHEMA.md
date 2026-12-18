# Sanātana Cosmos — Data Model & Conventions

The content of Sanātana Cosmos is a **cited knowledge graph**, stored as JSON and
kept strictly separate from the rendering engine (see spec §11, §14). The engine
loads these files and renders the cosmos, info panels, threads, search and the
alternate views. Content authors edit JSON here; they never touch `engine/`.

Everything is designed around one non-negotiable rule from the spec:

> **Every claim carries its source text.** Grade = deep-study / reference.

---

## 1. File layout

```
data/
  SCHEMA.md            ← this document
  sources.json         ← registry of every text that can be cited (abbrev → metadata)
  nodes/
    cosmology.json     ← the nesting tiers (Mahā-Viṣṇu → multiverse → universe → lokas)
    deities.json       ← deity nodes (Viṣṇu, Brahmā, Śiva, Lakṣmī, Devī …)
    avatars.json       ← the Daśāvatāra and other descents
    characters.json    ← story actors (Prahlāda, Hiraṇyakaśipu, Jaya/Vijaya, Vāli …)
    stories.json       ← events, each with parallel `tellings[]` (Creation, Samudra Manthan …)
    places.json        ← place-as-node (Vaikuṇṭha, causal ocean, Kiṣkindhā …)
    texts.json         ← the library: scriptures as first-class nodes
    yugas.json         ← the four ages (Satya, Tretā, Dvāpara, Kali)
    figures.json       ← rishis & ācāryas (authored from Phase 7; stub for now)
    lokas.json         ← the 14 worlds (authored from Phase 5; stub for now)
  edges/
    edges.json         ← every typed relationship (one flat array)
```

Node files are **per-domain** so the engine can lazy-load (spec §14: "lazy-load
domain data"). Each node file is a JSON object: `{ "nodes": [ … ] }`. The engine
concatenates every `nodes[]` array into one graph keyed by `id`.

`edges.json` is a single `{ "edges": [ … ] }` for now; it may be split per-domain
later without any schema change.

---

## 2. IDs

- Lowercase, hyphen-separated, ASCII-only, transliteration stripped of diacritics:
  `maha-vishnu`, `narasimha`, `samudra-manthan`, `bhagavata-purana`.
- Stable forever once published — **edges reference nodes by id**, so renaming an
  id is a breaking change. Change the `name` (display) freely; never recycle an id.
- Edge ids: `e-<from>-<relation>-<to>` where helpful, e.g. `e-narasimha-avatar_of-vishnu`.

---

## 3. Node schema

```jsonc
{
  "id": "maha-vishnu",              // required, unique, see §2
  "type": "deity",                  // required, one of the enum in §4
  "name": "Mahā-Viṣṇu",            // required, display name WITH diacritics
  "aliases": ["Kāraṇodakaśāyī Viṣṇu", "Mahāviṣṇu"],  // for search; optional
  "epithets": ["The Transcendent", "Cause of all causes"],    // optional
  "tradition": ["vaishnava"],       // 0+ of: vaishnava shaiva shakta advaita smarta pan-hindu
  "yuga": null,                     // id of a yuga node, or null if timeless
  "place": "causal-ocean",          // id of a place node, or null
  "tier": 0,                        // cosmological nesting depth; null if not on the ladder (§5)
  "parent": null,                   // id of the body this nests within / orbits; null at the top
  "description": "One-paragraph neutral summary shown in the info panel.",
  "sources": ["BhP:2.9", "ViP:1.2"],// citations for the node itself (see §6)
  "tellings": [                     // parallel versions; REQUIRED on story nodes, optional elsewhere
    {
      "label": "Bhāgavata Purāṇa",
      "summary": "…what this text says…",
      "sources": ["BhP:2.9.32-35"],
      "tradition": ["vaishnava"],
      "tag": "puranic"              // puranic | folk | regional (see §7)
    }
  ],
  "media": { "image": "assets/hero-creation.png", "thumb": null },  // optional
  "tags": ["supreme", "creation"], // free-form facets for filtering; optional
  "verify": false                  // true = a human must check a claim/locus before publish (§6)
}
```

Only `id`, `type`, `name` are strictly required. `description` and at least one of
`sources` / `tellings` are required for anything shown as reference content (the
validator warns otherwise).

### `tier` and `parent` — the orbiting cosmos
`tier` is the nesting depth used by the cosmos view (spec §4). `parent` is the
single body a node revolves around / nests inside. Together they let the engine
place bodies without any hard-coded layout:

| tier | ring | examples |
|---|---|---|
| 0 | Mahā-Viṣṇu, transcendent | `maha-vishnu` |
| 1 | the multiverse (Brahmāṇḍas) | `multiverse` |
| 2 | one universe (Trimūrti, 14 lokas, yugas) | `one-universe` |
| 3 | deity worlds | `vaikuntha`, `kailasa`, `satyaloka`, `devi-realm` |
| 4+ | contents of a world | the Daśāvatāra under `vaikuntha`, etc. |

Non-cosmological nodes (texts, figures, most stories) have `tier: null` — they live
in the graph and the network/library views, not on the orbit ladder.

---

## 4. Node `type` enum

`deity · avatar · character · figure · text · story · place · loka · yuga`

- **deity** — a worshipped divinity (Viṣṇu, Śiva, Lakṣmī, Devī).
- **avatar** — a specific descent/incarnation (Narasiṁha, Rāma, Kṛṣṇa). Linked to its
  source deity by an `avatar_of` edge.
- **character** — an actor in stories who is not a worshipped deity (Prahlāda, Vāli).
- **figure** — a rishi or ācārya on the historical/mythic timeline (Vyāsa, Śaṅkara).
- **text** — a scripture (also appears in `sources.json`; see §6).
- **story** — an event/narrative; **must** carry `tellings[]`.
- **place** — a location node (spec §9).
- **loka** — one of the 14 worlds.
- **yuga** — one of the four ages.

---

## 5. Tradition vocabulary

`vaishnava · shaiva · shakta · advaita · smarta · pan-hindu`

Default framing is **Vaishnava** (spec §2, §15), but every node and telling is
tagged so other perspectives can be surfaced, never flattened. Where a tradition
holds a deity supreme (e.g. Śākta view of Devī), record it as a telling/tag rather
than editing the default node.

---

## 6. Citations (`sources[]`)

A citation is a string `"<ABBREV>:<locus>"` where `ABBREV` is a key in
`sources.json` and `locus` is a scripture reference:

- `"BhP:7.8"`        — Bhāgavata Purāṇa, Canto 7, Chapter 8
- `"BhP:7.8.19-22"`  — with verse range
- `"Ram:Kish.17"`    — Rāmāyaṇa, Kiṣkindhā Kāṇḍa, Sarga 17
- `"MBh:Mausala.3"`  — Mahābhārata, Mausala Parva, Ch 3
- `"VP:1.2"`         — Viṣṇu Purāṇa, Book 1, Ch 2

**Loci are cited at the level the author is confident about.** When an exact verse
is not yet verified, cite to the chapter/sarga and set `"verify": true` on the node
(or add `"needsLocus": true` inside the telling). The validator reports every
`verify:true` so a human pass can confirm against the actual text (spec §15:
"Verify each story against the actual scriptures at build time"). **Never invent a
precise verse number.**

Every `ABBREV` used anywhere must exist in `sources.json`; the validator enforces this.

---

## 7. Content tags: `puranic | folk | regional`

Per spec §10/§15, every telling and every edge is tagged by its standing:

- **puranic** — attested in a core Purāṇa / Itihāsa / Śruti.
- **regional** — from a regional/bhakti/Sthala tradition (Divya Prabandham,
  Rāmcaritmānas, temple legend).
- **folk** — traditional/folk belief not located in a core text (e.g. the
  Vāli→Jara rebirth). Shown, but clearly marked.

The engine must be able to filter/dim by tag so study-grade vs folk material is
never confused.

---

## 8. Edge schema

```jsonc
{
  "id": "e-narasimha-avatar_of-vishnu",  // optional but recommended; unique if present
  "from": "narasimha",                   // node id, required
  "to": "vishnu",                        // node id, required
  "relation": "avatar_of",               // required, one of §9
  "sources": ["BhP:7.8"],                // citations, same format as §6
  "tag": "puranic",                      // puranic | folk | regional (§7)
  "note": "The man-lion descent to slay Hiraṇyakaśipu.",  // optional UI blurb
  "verify": false
}
```

Direction is **from → to** read as the relation name: `from avatar_of to` means
"`from` is an avatar of `to`". The engine may render a readable inverse label on the
`to` side.

---

## 9. Edge `relation` enum (spec §10)

| relation | from → to meaning | typical inverse label |
|---|---|---|
| `avatar_of` | from is an avatar/descent of to | has avatar |
| `incarnation_of` | from is an incarnation of to | incarnates as |
| `emanates_from` | from emanates/originates from to | emanates |
| `consort_of` | from is consort of to | consort |
| `child_of` | from is child of to | parent of |
| `appears_in` | from (character/deity) appears in to (text/story) | features |
| `narrated_in` | from (story) is narrated in to (text) | narrates |
| `rebirth_of` | from is the rebirth of to (karmic) | reborn as |
| `curse_consequence` | from (curse/event) leads to to (consequence) | caused by |
| `boon` | from grants/receives a boon tied to to | — |
| `slays` | from slays to | slain by |
| `slain_by` | from is slain by to | slays |
| `devotee_of` | from is a devotee of to | devotee |
| `enemy_of` | from is enemy of to | enemy |
| `abode_of` | from (place/world) is the dwelling or seat of to | dwells at |
| `part_of` | from is a member or part of to (a group, set or whole) | includes |
| `followed_by` | from comes before to in a cosmic sequence (worlds, ages) | follows |
| `set_in` | from (story/being) takes place at to (place) | scene of |
| `disciple_of` | from learned from / was taught by to | teacher of |
| `presided_by` | from (a nakṣatra, month or season) has to as its presiding deity (devatā) | presides over |
| `born_under` | from was born when the Moon stood in the nakṣatra to (janma-nakṣatra) | birth star of |
| `sibling_of` | from and to are brothers or sisters (either way round) | sibling of |
| `serves` | from is the servant, mount, minister or soldier of to | served by |
| `companion_of` | from and to are friends, allies or close companions (either way round) | companion of |
| `descendant_of` | from is a later descendant of to (not a child) | ancestor of |
| `linked_with` | from and to belong to one story or tradition where no closer word is true (a shrine and its founder, two poets of one school centuries apart) | linked with |
| `comments_on` | from (text) is a commentary or exegesis on to (text) | explained by |
| `critiques` | from (text) argues against the doctrine of to | critiqued by |
| `identified_with` | a tradition identifies from with to | identified with |

`slays` / `slain_by` are kept as an explicit pair so either direction can be
authored naturally; the validator does not require both.

---

## 10. Validation

`tools/validate.mjs` (run: `node tools/validate.mjs`) checks:

1. Every node `id` is unique.
2. Every node `type`, `tradition`, and tag is in-vocabulary.
3. Every edge `from`/`to` points at an existing node id.
4. Every edge `relation` is in the enum.
5. Every citation `ABBREV` exists in `sources.json`.
6. Every `parent` points at an existing node; `tier`/`parent` are consistent.
7. Every `story` node has at least one `telling`.
8. Reports every `verify:true` / `needsLocus:true` for the human verification pass.

Warnings do not block; errors do. Keep the graph error-clean on every commit.

---

## 11. Lives — the timeline (`data/lives.json`)

The cosmos as a history book. `eras[]` is the ordered axis (each era may name a yuga);
`events[]` is ONE list of cited moments, each placed by `era` + `at` (0–100 within the era):

```jsonc
{ "id": "r-bow", "era": "ramayana", "at": 12, "title": "The bow of Śiva breaks",
  "who": ["rama", "janaka", "sita", "vishvamitra"],   // everyone present; protagonist first
  "place": "mithila", "story": null,                    // optional node ids
  "summary": "…", "sources": ["Ram:Bala"], "tag": "puranic", "verify": false }
```

A being's life-line = every event whose `who[]` names it, so a meeting is written once and shows
on every participant's timeline. `storyAt` places each story node on the axis; the engine turns
every story not already covered by an authored event into a derived event (cast = its
`appears_in` threads). Every event must cite a source; cite at the kāṇḍa / parva / canto level
you are sure of — never invent a verse number. Authoring: edit the compact wave files in
`tools/lives-src/*.txt` and run `node tools/build-lives.mjs <repo> tools/lives-src/*.txt`
(it rebuilds `lives.json` from the waves), then `node tools/validate.mjs`.
