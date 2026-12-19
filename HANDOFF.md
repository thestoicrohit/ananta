# Ananta · Sanātana Cosmos — Project Handoff & Working Log

> **2026-12-19 (night) · Four great stories, checked chapters, new links** (working copy only, not committed)
> - **The life of Kṛṣṇa** (`tools/epics-src/krishna.txt`, 6 parts, 45 scenes, after Tagare's Bhāgavata 10 and 11; `#/epic/krishna`). `engine/js/braj.js` draws Braj close up (Yamunā, groves, villages) when a scene happens there; `S` lines set the light of a scene.
>   Places of Kuṇḍina, Prāgjyotiṣa, Śoṇitapura, Akrūra Ghāṭ and the river's bends in Braj are from memory, not checked.
> - **The story of the Goddess** (`tools/epics-src/devi.txt`, 4 parts, 22 scenes; `#/epic/devi`), after Pargiter's Mārkaṇḍeya Purāṇa 81 to 93, all thirteen chapters read for it. No map: `engine/js/devi.js` (`DeviStage`) has 21 "acts", one function each, named by an `A` line in the text.
>   The Goddess is a light with rays, everyone else a star; Mahiṣa's four shapes are the same 620 sparks (`FORMS`). To add an act: a function in `A`, a sky in `ACT`, an `A` line. `epic-test` draws every act with a stand-in canvas, still and moving.
> - **Paintings**: `art.json` now covers 145 of 187 scenes. Colour only; black-and-white photographs, a barcode-bearing book back, and one with a stock-photo mark were turned down. `mahabharata/drona` has none on purpose: "Arjun hits the target" is the svayaṃvara.
> - **Uttarakāṇḍa** chapters checked against H. P. Shastri and M. N. Dutt, and corrected in the story, nodes, edges and lives. Kuśa is the elder twin.
> - **217 new links** (`wave_kin.txt`, `wave_devi.txt`, `wave_named.txt`; 2,859 in all). `add-edges.mjs` takes `@epic/scene` as a source, `=id` for the sources on that being's own card, and a 7th field for the Hindi note. Cāmuṇḍā's card corrected: she is Kālī under a new name.
> - **Fixed**: a link opened in Hindi or Hinglish could show its first page in English (`script.ready`; `app.js` waits for it). The "new version" pill is one line and speaks three languages. Phones rest at about 30 frames a second, 12 behind a card (`cosmos._rest`).
> - **Festivals open their scene**: `scenes` in `data/festivals.json` (22 of them), button "Read the story" in `year.js`; `epic-test` checks each one exists.
> - **English words no longer spelled out in Devanāgarī** ("Rāma crowned" became "राम च्रोव्नेद"): `english()` in `script.js` guards `asName`. A sweep of 45 addresses in Hindi leaves only credits, clock times and the Latin names of the 88 constellations.
> - **Cards**: the lower worlds filled out and their verse numbers corrected from a real text (Bhāgavata 5.24.16, 17, 28 to 30). `MkP:DM.n` sources are now plain `DM:n`.
> - Emoji newer than Unicode 13 show as an empty box on Windows 10: do not use them (🪈, 🪷 removed).
> - What's New 2026-12-19b, `sw.js` v40. `auditAll()` on phone (Hindi), tablet (Hinglish) and desktop (English): no errors. Not tried on a real phone; the Hindi not read by a Hindi speaker.
>

> **2026-12-19 · The two epics, told whole** (`#/epic`, key **I**, rail "Epics", every being's card, Ctrl K, Ask)
> - **The words**: `tools/epics-src/ramayana.txt` (7 books, 56 scenes) and `mahabharata.txt` (16 parts, 64 scenes), English and Hindi side by side; the format is explained at the top of
>   `tools/build-epics.mjs`. Edit there, then `node tools/build-epics.mjs` writes `data/epics.json` + `data/epics-hi.json`. Hinglish is made from the Hindi by itself.
> - **Sources**: most citations and the striking details were checked against Ganguli (Mahābhārata) and Griffith (Rāmāyaṇa 1 to 6). **Uttarakāṇḍa chapter numbers were not checked**: Griffith stops at book 6.
> - **The pictures**: `assets/epic/<epic>-<scene>.webp`, listed with painter, licence and page in `tools/epics-src/art.json`. Each was looked at and shows that very scene. Scenes without one show a being of the scene.
>   Mostly the National Museum, the Razmnama (Akbar's Mahābhārata), Guler, Kangra, Mewar, and Raja Ravi Varma. 82 of 120 scenes so far; Image credits lists them, and the Gallery has an "Epic scenes" wall (`gallery._addScenes`, small copies in `assets/thumb/epic`).
> - **`epic.js`** (`Epic` extends `Chronicle`): the column tells, the canvas draws: land, rivers, the road so far, who is there. `_look` shows a painting large. `answer()` serves Ask ("what happened on day 13 of the war?", Hindi and Hinglish too).
> - **`battle.js`**: the eighteen days. The arrays are drawn after the *names* in Ganguli, not from any plan; where the text names none it says so. 350 to 550 dots stand for 7 to 11 akṣauhiṇīs.
> - Not used on purpose: a watermarked copy, black-and-white photographs, a book cover, and a gory night-raid folio. Scenes still showing a portrait: run the builder and look for `pic` in epics.json.
> - `node tools/epic-test.mjs` = 8th check (scenes, Hindi, people, places, days, questions). `tools/screen-audit.js` covers the new screens.
> - What's New 2026-12-19a, `sw.js` v38. Not tried on a real phone; the Hindi not read by a Hindi speaker.
>
> **2026-12-18 · Cards to send, and a glitch hunt**
> - `cards.js` (`Cards`): tall picture cards (1080x1350 JPEG, painted on this device) for Today, a festival and a family birthday, in three languages. Opened from `panchanga.js`, `year.js`. Days of remembrance carry no good wishes. The visitor's place is never written on a card.
> - `tools/screen-audit.js`: in the browser console `await import('../tools/screen-audit.js')`, then `auditAll()` (covered, cut off or tiny controls on every screen) and `monkey(20)` (random taps and keys; restores localStorage).
> - `focus.js`: small windows (quiz, trace, codex, verse) are named dialogs that own Esc and the keys; map letters rest under a full view. `dateLoc()` in `translit.js` gives every date its language.
> - Form controls now inherit the site font (they were Arial). An open answer is told again when the language changes. Learn no longer rewrites the address after closing. Quiz marks the right answer by id, so it works in Hindi.
> - Every picture looked at again on contact sheets. 754 own pictures. Replaced: brahma, samudra-manthan, jayadeva, surdas, mahakaleshwar, kamakhya, shibi, dakshineswar, sundarar; mandhata trimmed. Taken out as wrong (they now borrow a labelled picture): aryaman, pulaha, mahar-loka, gautama, kumbha, ayus, nagnajiti, kalpa, dyaus, namuchi. A file name that matches proves nothing: always look.
> - The "Revealed" note shows one at a time, over the open sky on wide screens and not at all below 1000px; the star note sits low there. Neither covers the card any more.
> - `index.html` names every first-load module and the main data files (modulepreload / preload), so they start together instead of in seven steps. `validate.mjs` warns when a new engine file is missing from the list. The import map must stay above it.
> - Also checked at 320, 820 and 1100 px wide: Ask stays in its box, the key hides under an answer, the worlds button keeps to the screen.
> - `ask-test.mjs` has no pass or fail: give it questions and read the answers. `sw.js` v37, What's New 2026-12-18s.
>
> **2026-12-18 · The polish** — one palette (midnight indigo, temple gold, moonstone, ivory) as tokens at the top of `app.css`: use `--ink…--ink-4`, `--gold…`, `--teal`, `--surface`, `--btn-gold`, never new hexes; smallest text 12px; serif headings everywhere.
> `icons.js` draws every tool and sorts the rail (`dressToolbar`: For you / Learn / Explore). Phones: six tools + one travel bar; timeline strip, signposts and filters hidden there (all under More). `insetsFn` measures `.utility` on phones.
> Universe names: `_drawDomainLabels` places all of them in three passes (no overlaps); galaxies stand further apart. Birth star is a page of its own (`year.js` mode `birth`, `_natal` draws the sky of that hour).
> `script.js`: relation words in Hindi (`inHindi`). Every Hindi value must be UNIQUE, or switching back to English picks the wrong phrase. `sw.js` v34, What's New 2026-12-18o.
>
> **2026-12-18 · Birth star on the right bar** — `.tool-birth` opens `year.openBirth()` (`#/year/me`); `year._signs` adds Moon sign, Sun sign (sidereal, Lahiri),
> Western Sun sign and weekday, each with its graha. Without a time, a sign that changed that day shows as "X or Y". `sw.js` v33, What's New 2026-12-18n.
> If localhost shows an old build, check that the dev server is running: the service worker quietly serves its offline copy.
>
> **2026-12-18 · Families, their colours, and Learn**
> - `kin.js`: every being has one family in its universe (78 in all) and each family one colour. The saints take their rings and petals, the ages and worlds their
>   figure's own colours; elsewhere a family is picked by tags, type or id (first rule that fits). `engine.kin.color(id)` colours the names and halos on the map.
>   A new being falls into a family by its tags; check it lands well. Star cores still show the kind (see the Key).
> - **Learn** (`learn.js`, key **B**, `#/learn/<universe>/<family>/<being>`): extends Chronicle, so it shares its column, keys, film and narration (`_watch`, `_said`, `_pause`).
>   Read beings are kept in `ananta.learn` (stayed 1.5 s). Up to three questions close a family; a name in a clue is blanked. Doors: rail, travel bar, foot of every card, Ctrl K.
> - `names-hi.json`: 183 more usual Hindi spellings (कबीर, not कबीर्). Add one for any name ending in a bare consonant.
> - `sw.js` v32, What's New 2026-12-18m. Not tried on a real phone.
>
> **Getting about (2026-12-18, viewed on desktop + emulated phone, English + Hindi):**
> - **`engine/js/travel.js`**: the travel bar (before, where you are, after, "Meet someone new"), signposts at the screen's edge toward universes out of view,
>   and the list of all eleven with how many you have met. Keys **[ ]** and **U**. The bar replaces the old "Back to the universes" pill.
> - **Movement** (`cosmos.js`): `_rideAlong` keeps the universe you are in still while the others drift; `hold`/`letGo` make arrow keys and +/- one steady glide;
>   two fingers pan and pinch together; trackpad pinch and Firefox wheels scaled properly; double-click draws closer; `_stepOut`: zooming out of a being
>   returns to its universe. Esc goes being, universe, whole sky. An empty click inside the universe you are in no longer moves the camera.
> - Page measurements for labels are cached 250 ms. Frames 6 to 11 ms on the dev machine. `nearUniverse()` uses a smaller limit on phones.
> - Fixed: a queued Hindi pass could land after switching back to English (`script.js`).
> - **Show me around** (key **G**, `Travel.around`): the sun of a universe and its seven best-connected beings, swept by angle; play, pause, arrows, Esc. A hand on the
>   sky pauses it. Reads aloud when Narrate is on (not heard, only wired). `engine.visit(id)` frames a being without opening its card.
> - **Before / after on every card** (`Travel.pager`, sticky foot; `[ ]` while a card is open), in one walking order per universe (`_order`).
> - The far-out bar offers "Back to <last being>" until a card is opened. The being whose card is open, or who is being shown, also stays still (`_rideAlong`).
> - `sw.js` v31, What's New 2026-12-18l. Not tried on a real phone.

> **The Book of Stars · scroll through the worlds (2026-12-18, viewed on desktop + emulated phone, English + Hindi):**
> - **The stars behind the map are real.** `engine/js/heavens.js`: `Firmament` (one painter), `MapSky` (behind the universes), `HeavensView`
>   (key **K**, `#/stars[/<id>]`, toolbar Stars, Ask). Far out: about 24 great figures; closer: all 88, names, showers, famous comets, nebulae,
>   then all 627 comets and stars to magnitude 6.5. The sky follows the map's camera more slowly (power 0.45). Frame about 7 ms with it.
> - **`engine/js/skymap.js`**: Peirce quincuncial projection. The whole sky is one square that repeats for ever without seams (neighbours turned 180°).
> - **`data/heavens.json`** is built by `tools/heavens-src/build.py <raw folder>` from the Yale catalogue, NGC 2000.0 and JPL comet orbits.
>   `node tools/heavens-test.mjs` checks comet places against JPL Horizons (worst 0.47°), shapes, seams. Comets not in that check are approximate,
>   since the orbits are not corrected for the planets' pull. Lost comets (D/) are listed but not drawn. Shower rates for five chief showers are the user's figures.
> - Things to do: Find it (game), Walk the zodiac, Play the shower, next peak with the Moon's light, "found" ticks (localStorage `ananta.stars`), comet orbit drawings.
> - Inside a universe the sky is softened and its names are hidden (`keep`). "Back to the universes" shows when none is in view.
> - **Worlds**: the way in now floats over the universe's own name (`worldsDoor()`); tapping the framed tower opens it too. In the view, wheel or
>   swipe passes continuously from the whole egg to Mahā-Viṣṇu (`scroll`, `_glide`); Ctrl+wheel or pinch zooms; sideways drag turns.
> - **The sky is dim on purpose** (the user's wish): only events are bright. `Firmament.events()` / `strike(kind)`: 0 shooting star, 1 fireball, 2 bolide that
>   breaks apart, plus bursts from the active shower. About 15 a minute on the map; drawn after the veil, still shown on slow (`lite`) devices, off with reduced motion.
>   They are illustrative, not predictions. "See one" buttons sit beside Meteor, Fireball and Bolide in the Meteors tab.
> - `sw.js` v29, What's New 2026-12-18j. Not tried on a real phone.

> **The Worlds apart · Saints & Sages (2026-12-18, viewed on desktop + emulated phone, English + Hindi):**
> - **Eleven universes** (the user asked for this one): new `saints` = "Saints & Sages" (238, sun Vyāsa). `brahma` is now "Creation & the Devas",
>   `cosmos` is "The Fourteen Worlds" (lokas, grahas, nakṣatras, islands only). Now **1,180 topics, 2,642 links**; 764 own pictures, the rest borrowed and labelled.
> - **`engine/js/worlds.js`** (new; key **W**, `#/worlds[/<id>]`, Lokas button, "❁ See in the worlds" on cards, "Step inside the worlds" on the map, Ask):
>   the egg of Brahmā as a 3-D view on a 2D canvas: 17 stops, planets, islands and seas, a ladder, a tour. Distances: Viṣṇu Purāṇa 2.4–2.7, Bhāgavata 5.24.
>   Heights are compressed to fit the screen; the cards give the texts' figures. Slow devices drop to 0.75 resolution.
> - On the map the Worlds stand apart from the cluster (`_placeWorlds`: right on wide screens, below on tall ones) and do not drift.
> - `figures.js`: the saints are a lotus. Rings = seers of the Veda, Satya, Tretā, Dvāpara; eight petals = Kali-yuga saints by tradition.
>   **A new saint must be added to `RINGS` or `PETALS`**, or it lands on the rim. Placing a sage in one age is a reading: many appear in several.
> - 117 new saints from `tools/beings-src/a6.txt`. Historical saints without a checkable text are flagged `verify`.
> - Pictures: 61 added, each looked at, from each saint's own Wikipedia article. Rejected: vijaya-dasa, raskhan, padmapada (poor or wrong subject);
>   nabhadas, savata-mali, chandrashekharendra (licence claims on Commons not believable). Those keep labelled related art or the symbol.
>   Wikimedia downloads: use the 960px size, one every 12 s or so.
> - `sw.js` v27, What's New 2026-12-18h.

> **The Living Sky · ask aloud (2026-12-18, viewed on desktop + emulated phone):**
> - **`engine/js/skyview.js`** (key **L**, `#/sky[/<id>]`, toolbar ☾ Sky, "✧ See in the sky" on cards, Ask: "Where is Saturn in the sky?"):
>   the true sky over a place at a moment. 2,298 stars, nine grahas, 27 nakṣatra figures, the Seven Sages with Arundhatī, Dhruva,
>   Agastya, Triśaṅku, Mṛgavyādha, Abhijit. Drag / wheel / pinch / arrows; time slider, day steps, ▶ turns the sky, Tonight; a guided
>   walk round what is up. `skyair.js` is the WebGL shader (air, ground, Milky Way; CSS gradient without WebGL). `skyids.js` lists findable topics.
> - **`engine/js/ephem.js`**: JPL approximate elements (1800–2050) + Meeus Moon. `node tools/sky-test.mjs` checks it against JPL Horizons
>   (`tools/sky-ref.json`): worst 0.08° over 2024–2031. Refraction is ignored.
> - **`data/sky.json`**: Yale Bright Star Catalogue (VizieR V/50) to magnitude 5.3 and the figures. Star identifications follow Sūrya
>   Siddhānta 8 as read by Burgess and others; scholars differ on a few. Sage order: Bṛhat Saṁhitā 13.
> - Phone: motion sensors turn the view, the camera can show behind it. A device with no compass heading is refused, not guessed.
>   **Tested only with simulated sensor events and a simulated camera, never on a real phone.** Nothing is sent anywhere.
> - **Ask aloud**: mic in the Ask box (Web Speech API; hidden where missing). The browser's own service does the hearing, in some browsers online.
>   Not tested with a real voice.
> - `panchanga.js` now exports `savedPlace` and `KEY` (one chosen place for both views). `sw.js` v25, What's New 2026-12-18g.

> **The wheel of time · the tower of worlds · Hindi names (2026-12-18, verified live desktop + phone):**
> - Now **1,062 topics, 2,438 links**; pictures 703 own, 359 borrowed and labelled, 0 without. Still ten universes.
> - **`engine/js/figures.js`** (new): `cosmos` and `time` are no longer bubble-trees but fixed figures.
>   *The Cosmos*: the 14 lokas stacked on one axis over Naraka, Ananta-Śeṣa and Mahā-Viṣṇu, with the grahas and the
>   27 nakṣatras ringed round it. *The Ages*: the four yugas as arcs 4:3:2:1 round Kāla, then the 14 Manus,
>   then the measures of time from paramāṇu to parārdha and the four pralayas. Captions: `NOTES` [English, Hindi, here?].
>   The rings are a diagram, not the distances or order of heights given in the texts.
>   A new loka, Manu or measure must be added to the lists there to get its place in the figure.
> - The Yugas lens is the whole `time` universe; the Lokas lens frames the tower (`_fitTower`).
>   **Only nodes with `meta.order` are the four ages**; other `yuga`-type nodes are measures of time.
> - 42 new topics, from `tools/beings-src/a5.txt` (mostly `data/nodes/new-time.json`, `new-cosmos.json`).
>   The old `manu` node mixed two Manus: merged into `svayambhuva-manu` / `vaivasvata-manu`. `satyaloka` is a loka in `cosmos`.
> - Fixed: 104 beings had age codes like `dvapara` instead of `dvapara-yuga`, so By age showed them as timeless.
> - **`data/names-hi.json`** (new): Hindi names for 137 topics and all ten universes. English-worded names
>   used to be blank or mangled in Hindi mode. A new topic with an English-worded name needs a line here.
> - `ISLAND_ANGLE` re-searched (extent 5829 → 4749). `sw.js` v24, What's New 2026-12-18f.

> **Ten universes · 232 beings from the texts · a web of kinship (2026-12-18, verified live desktop + phone):**
> - **Universes: 15 → 10.** The user had asked for one or two more, so five of the seven new ones were folded
>   back. The two that stay: `ramayana` (The Rāmāyaṇa, sun Rāma) and `beings` (Beings & Creatures, sun Kaśyapa:
>   asuras, nāgas, gandharvas, apsarases, the mothers of the animals, Vedic and fable creatures).
>   `epic` is labelled "The Mahābhārata". Colours, names and suns: `DOMAIN_*` in `cosmos.js`; validator `DOMAINS`.
>   **A universe missing from `ISLAND_ANGLE` is silently not placed** — add it there first.
> - **232 new nodes** in `data/nodes/new-<universe>.json`, each with English, Hindi and chapter citations.
>   Source lines: `tools/beings-src/a1–a4.txt` (`id|type|Name|aliases|epithets|universe|yuga|sources|tags|links|EN|HI`),
>   with `fix.txt` and `links.txt`. Demons tied to one epic live in that epic's universe, not in `beings`.
> - **Links: 2,341 in all** (new ids `n-…`), about 350 of them between topics that were already here; single-link topics were
>   targeted first. New relations: `sibling_of`, `serves`, `companion_of`, `descendant_of`, and `linked_with` for
>   shrines, texts and poets of one school (never call those companions). Family panel and Ask read siblings;
>   Ask also answers "who serves…", "friends of…", "ancestors of…".
> - **Citations were machine-checked**: each cited chapter was searched for the names (GRETIL Bhāgavata, Ṛgveda,
>   Viṣṇu P., Mārkaṇḍeya P., Harivaṁśa; Ganguli Mahābhārata; valmikiramayan.net for six kāṇḍas). What could not be
>   checked (Devī Bhāgavata, Śiva P., Lalitopākhyāna, Uttarakāṇḍa…) carries `verify: true`.
> - **Layout:** a body now prefers its own parent or company (`child_of` / `part_of`) over the galaxy's sun, so
>   families gather (Tāmrā's bird-daughters round Tāmrā). Bearings re-searched for ten.
> - **Chronicle 346 → 434 moments**: `tools/lives-src/wave_beings.txt` (88), and the new beings were added to the
>   `who` of older moments that already named them.
> - Borrowed pictures: a person is no longer shown by a photograph of a place when a person will do.
>   Sugrīva had been wearing a portrait labelled "Vali"; corrected.
>   34 new pictures, each looked at by eye: **704 own, 317 borrowed and labelled, 0 without**.
> - Single-link topics: 9 left, on purpose (no honest second link found).
> - `sw.js` v23, What's New 2026-12-18e.

> **The Sacred Year · Go anywhere · nakṣatra deities (2026-12-18, verified live desktop + phone):**
> - **The Sacred Year** (`engine/js/year.js`, key **Y**, `#/year[/<festival-id>]`, toolbar 🪔): the coming
>   year as a wheel — real amānta lunar months (adhika months detected and shown dashed), every new/full
>   moon, and 68 festivals from `data/festivals.json` placed on their true days, computed in the browser
>   (incl. all ten avatāra days, Rādhāṣṭamī, Sītā Navamī, Mahālayā, Kālabhairava, Śītalā…).
>   `sky.js` gained `lunarMonth()`, `newMoonBefore()`, `sacredYear()` and `sunSid`. Rules: a month is named
>   by the sidereal Sun's sign at the new moon that opens it; a festival falls on the day whose
>   sunrise — or `at: midday|dusk|midnight` (Rāma Navamī, Gaṇeśa Caturthī / Narasiṁha, Lakṣmī Pūjā,
>   Holikā, Dhanteras / Śivarātri, Janmāṣṭamī) — sees its tithi; kṣaya tithis go to the day they pass,
>   vṛddhi to the first; no festivals in an adhika month; Makara Saṅkrānti is solar (`solar: 9`).
>   Vijayādaśamī uses `afternoon` (aparāhṇa). For 2026 (IST) it gives Śivarātri 15 Feb, Holī 4 Mar,
>   Rāma Navamī 26 Mar, Janmāṣṭamī 4 Sep, Gaṇeśa Caturthī 14 Sep, Daśaharā 20 Oct, Dīpāvalī 8 Nov.
>   Not modelled: Bhadrā (can move Holikā Dahana a day), true local sunrise, regional month systems
>   (pūrṇimānta north counts Kṛṣṇa-pakṣa festivals a month later by name — the day is the same). The
>   panel says regional calendars can differ by a day. Each festival opens its beings; `aka` holds
>   everyday spellings (Diwali, Dussehra, Pongal…). Also: a "🪔 Next: … in N days" chip under today's
>   moon, festival chips on being cards (next 3 dates), and Ask answers "When is Diwali?", "What is the
>   next festival?", "festivals this month". Validator checks festivals.json (ids, month 0–11, tithi 1–30).
> - **Go anywhere — Ctrl/⌘ K** (`engine/js/palette.js`): one box for every view, tool, being (fuzzy,
>   aliases, thumbnails) and festival; it reads the live toolbar, so new tools appear by themselves.
>   On phones the toolbar now keeps six essentials + **⋯ More**, which opens the palette as a menu.
> - **Nakṣatra deities:** new relation `presided_by` (SCHEMA, validator, labels) + 26 cited edges
>   (TB:3.1) — Aśvinī→Aśvins … Revatī→Pūṣan; the Bhādrapadās → the Rudras (Aja Ekapād, Ahirbudhnya).
>   Maghā (Pitṛs) and Uttarāṣāḍhā (Viśvedevas) wait for those nodes. edges.json kept in its one-line style.
> - **More of the same night:** "📅 Add to my calendar" downloads the year as an RFC 5545 `.ics`
>   (all-day events, lines folded at 75 octets, escaped text, a link back to `#/year/<id>`);
>   "↗ Share this day" (native share on touch, else copies the link); beings whose festival is ≤3 days
>   away breathe a warm lamp-glow on the map (`engine.festFn`, steady under reduced motion); the
>   empty palette offers "Pick up where you left off" (journey history); the sky box says which deity
>   rules tonight's nakṣatra; Ask answers "Who rules Rohiṇī?" / "Which nakṣatras does Agni rule?".
> - **Atlas · 📍 Near me** (`atlas.nearMe`): the browser's geolocation (asked by the browser, never
>   stored, never sent) → the six nearest sacred places with distances, a pulsing "you" marker and a
>   flight to the neighbourhood; outside Bhārata it says how far the nearest is. Also in the palette
>   ("Sacred places near me"). **Sacred Year:** festivals whose beings include a story get "✧ Play the
>   story" (11 of 45 — Holikā, Gaṅgāvataraṇa, Savitrī, the Churning, Govardhana…).
> - **Festival-day note:** when a festival is today/tomorrow, one quiet glass note per day ("🪔 Tomorrow:
>   Gītā Jayantī — Open"), shown only once no dialog/intro/story is up, auto-fades after 14 s
>   (`ananta.festGreet` in localStorage). Debug handles `window.__year`, `window.__festGreet`.
> - **Two new presiding powers:** `pitrs` (The Pitṛs, RV:10.15, Manu:3.192) and `vishvedevas` (The
>   Viśvedevas, RV:1.89, ViP:1.15) in pantheon.json; Maghā and Uttarāṣāḍhā now have their deities
>   (TB:3.1) — every nakṣatra with a named deity in the graph is linked. 789 nodes / 1406 edges.
> - **Ease:** a faint `Ctrl K` key-cap inside the search box (desktop) opens Go anywhere; clicking a
>   month arc on the Sacred Year wheel scrolls the list to that month and flashes its heading;
>   palette drops weak letter-sequence tool matches when a clear hit exists. sw cache → v14.
> - **✦ Your birth star** (Sacred Year header, palette, `#/year/me`; `year.openBirth()`): date (+ optional
>   time, noon if blank) → the Moon's nakṣatra with its description and ruling deity, the tithi and
>   lunar month of birth, the next lunar birthday (same tithi + month via `sacredYear`), the next day
>   the Moon returns to that mansion, any festival sharing the lunar birthday, and chips into the
>   map. Computed locally; stored only if "Remember on this device" is ticked (`ananta.birth`).
>   Ask answers "what is my nakshatra / birth star" with a button into it.
> - **+30 more cited edges (1436):** seven Upaniṣads `part_of` their Vedas (Īśā→YV, Kena→SV, Aitareya→RV,
>   Taittirīya/Śvetāśvatara/Maitrī→YV, Praśna→AV); Jñāneśvarī `comments_on` the Gītā; Tulsīdās→Hanumān
>   Cālīsā; Śiva/Pārvatī as speakers of the Śiva-sūtras, Vijñāna-bhairava, Mahānirvāṇa; two Āḻvārs→Divya
>   Prabandham; Gāyatrī→RV:3.62; Bhūdevī→Varāha P.; Śiva→Liṅga P.; Vāyu→Vāyu P.; Lalitā→Brahmāṇḍa P.;
>   Śākambharī←Durgā (DM:11); Kāśī abode of Annapūrṇā and Kāla Bhairava (SkP:Kashi); Dvārakā and
>   Vṛndāvan abodes of Kṛṣṇa; Kratu, Pulaha, Sanatkumāra mind-born of Brahmā; Dadhīci (MBh:Vana.98);
>   Āstīka child of Manasā (DBP:9.48). All `verify:true`. Script: scratchpad thin2.py (dedups).
> - **New relation `born_under`** (janma-nakṣatra; inverse "birth star of"; validator, data.js labels,
>   REL_ART [2,1], ui verb, SCHEMA, Hindi): Rāma→Punarvasu, Bharata→Puṣya, Lakṣmaṇa & Śatrughna→Āśleṣā
>   (Ram:Bala.18), Kṛṣṇa→Rohiṇī (BhP:10.3). The birth-star reading says "Also born under Rohiṇī:
>   Kṛṣṇa"; cards get "Birth star" and "Ruled by" glance rows. 1441 edges. Only add `born_under` with a
>   text that names the star — no folk attributions without a source.
> - **☾ The 27 Mansions** (`engine/js/mansions.js`, installed onto SacredYear; tabs "🪔 Festivals | ☾ 27
>   Mansions" in the year header; `#/year/mansions[/<id>]`; palette entry): a live wheel of the nakṣatras
>   (Aśvinī at top, clockwise, names along the radius), the Moon and Sun at their sidereal longitudes,
>   born-under beings as coloured stars, hub "The Moon is in … until <time>" (hour scan + bisection).
>   Side card: picture, ruler, description, Moon here-until / next-enters time, Sun here, born under it,
>   span in degrees, chips, ← → (arrow keys too). Cards of a nakṣatra, its ruler, or anyone born under
>   one get a "☾ … · the 27 mansions" button. sw v15 precaches mansions.js.
> - **Ask:** "who was born under Rohiṇī", "birth star of Rāma" → `born_under` answers (+ ☾ wheel button);
>   "where is the moon" answer gets ☾ The 27 mansions; "my birth star" only fires for questions about
>   *you* (my/am I/was I, or the bare phrase), so "birth star of Rāma" is no longer hijacked.
> - **Observances layer** (Sacred Year list, "Also show: 🌿 Ekādaśīs · 🌕 Full moons · 🌑 New moons", saved in
>   `ananta.yrObs`): all 24 Ekādaśīs by their traditional names (amānta table `EKADASHI` in year.js:
>   Caitra Ś Kāmadā … Phālguna K Pāpamocanī), Pūrṇimās (→ Candra), Amāvasyās (→ the Pitṛs); generated
>   in code, skipping any month+tithi a festival already holds (35 in all). List and .ics only — the
>   wheel stays festivals-only so it doesn't clutter; `forBeing` (card chips) ignores them too.
>   Checked: Saphalā 3 Jan, Pauṣa Putradā 19 Jan, Ṣaṭtilā 2 Feb, Jayā 17 Feb, Āmalakī 18 Mar 2027.
> - **Ask observances:** "when is the next ekadashi / full moon / new moon" (searches festivals + observances
>   by tithi 11|26, 15, 30) and named ones ("when is Nirjala Ekadashi" via `aka` plain spellings). English
>   phrases are matched on the un-folded text (foldText turns "full moon" into "ful mun").
> - **New in Ānanta** (app.js `showWhatsNew`, `WN_VER = "2026-12-18"`, key `ananta.whatsNew`): a returning
>   visitor (already onboarded) gets one glass card — Sacred Year, 27 Mansions, birth star, Near me, Ctrl K —
>   each tile opens its feature; shown once per version, instead of that visit's darśana; Esc/backdrop close.
>   Bump `WN_VER` and edit the list when the next wave ships. First-time visitors still get the walkthrough.
> - Mansions face hides the observances row; Hindi mode checked on both faces.
> - **+9 festivals (68):** Meṣa Saṅkrānti · Vaiśākhī/Viṣu/Puthandu (solar 0), Viśvakarmā Pūjā (solar 5),
>   Rakṣā Bandhan (Indra & Indrāṇī), Hariyālī Tīj, Ṛṣi Pañcamī, Karvā Cauth (dusk), Śani Jayantī (amānta
>   Vaiśākha Amāvasyā = north's Jyeṣṭha), Māghī Gaṇeśa Jayantī, Lalitā Jayantī; Makara Saṅkrānti also
>   opens Ayyappa (Makaravilakku). 2026 check: 22 Jan, 1 Feb, 14 Apr, 16 May, 15 Aug, 28 Aug, 16 Sep,
>   17 Sep, 29 Oct. Solar festivals now name their own sign (`RASHI` exported from year.js) instead of
>   a hard-coded "Makara". Remember: north-Indian dates for a kṛṣṇa-pakṣa day are one month name ahead
>   (pūrṇimānta) — festivals.json is amānta.
> - **Festival stories:** 11 more festival→story links (Narasiṁha J.→Prahlāda; Vijayādaśamī→Mahiṣāsuramardinī +
>   the Rāmāyaṇa war; Kātyāyanī night→Mahiṣa; Śivarātri, Hartālikā, Hariyālī Tīj→Śiva–Pārvatī's wedding;
>   Gaṅgā Saptamī→Gaṅgāvataraṇa; Māghī Gaṇeśa→Gaṇeśa's birth; Nāga Pañcamī→the serpent sacrifice;
>   Bhīṣma Aṣṭamī→Kurukṣetra). 23 of 68 festivals now have "✧ Play the story".
> - **Story player keys** (story.js `_keys`, capture listener while the player is open): Esc ends, ← → step,
>   Space pauses; ignored while typing or when the year/palette/what's-new/coach overlays are up. Listed on
>   the ? shortcuts sheet.
> - **Festivals ↔ places:** festivals.json `places` (geo.json place ids, validated) on 20 festivals — Ratha
>   Yātrā→Purī, Janmāṣṭamī→Mathurā/Vṛndāvan/Dvārakā, Durgā Aṣṭamī→Kālīghāṭ/Dakṣiṇeśvar/Vaiṣṇo Devī, Kārttika
>   Pūrṇimā→Kāśī/Puṣkar, Gītā Jayantī→Kurukṣetra/Śrīraṅgam/Tirupati, … The year hero shows "Kept above all at
>   📍 …" (→ `atlas.open({place})`), and an Atlas place panel lists "Festivals kept here" with next dates
>   (`year.forPlace`, `atlas.yearFn`).
> - **Thin nodes threaded (+32 cited edges, all `verify:true`):** 246 nodes had ≤1 relation. Added the
>   well-attested ones: Jaṭāyu & Sampāti ← Aruṇa (Ram:Aranya.14), Jaṭāyu slain by Rāvaṇa, Mārīca slain
>   by Rāma / son of Tāṭakā, Śūrpaṇakhā ← Kaikasī & foe of Lakṣmaṇa, Jarāsandha vs Kṛṣṇa, Narakāsura ←
>   Bhūmi, Aśvatthāmā slays Dhṛṣṭadyumna, Indraprastha/Hastināpura/Gokula as abodes, the Churning set in
>   the Milk Ocean, Uddhava disciple of Bṛhaspati (BhP:10.46), Priyavrata of Nārada, Madhu-Kaiṭabha vs
>   Brahmā (DM:1), Lava & Kuśa disciples of Vālmīki, Durvāsā ← Atri, Kuntī's boon from Durvāsā,
>   Maitreyī & Yājñavalkya (BrU:2.4), Śvetaketu ← Uddālaka (ChU:6.1), Reṇukā & Jamadagni, Bṛhaspati ←
>   Aṅgiras. Most remaining thin nodes are goddess forms/emanations and modern saints (need sources).
> - **Hindi mode** (script.js): added Chronicle, Gallery, Sacred Year (पर्व), More, Path (साधना), Atlas, the
>   palette groups/placeholder, the Sacred Year buttons, "ruled by". HI values must stay unique (the
>   reverse map switches back to Roman) — a one-liner check is in the 2026-12-18 notes.
> - **Image round 2** (Wikidata P18 + images on en/hi/ta/te/kn/ml/mr/bn/sa Wikipedia, each candidate
>   viewed): +7 — mayasura (labelled Maya Sabhā illustration), ashtalakshmi (Chennai temple), astika
>   (the snake-sacrifice painting), prithvi (labelled Bhū Devī statue), thiruvasagam (LACMA Chola bronze
>   of Māṇikkavācakar), rohitashva (BM print: Harīścandra at the cremation ground), narada-bhakti-sutra
>   (Bikaner painting of Nārada before Viṣṇu). Rejected: wrong entities (Iqbal for Allama Prabhu, Hanumān
>   for Piṅgala, Rāvaṇa for Tāraka…), generic deity images for texts, a Gītā Press cover. Live: 671 own
>   pictures + 116 labelled related, 0 without. `tools/shrink-art.ps1` had silently done nothing when run
>   as a child process with a relative -Dir — run it in-process with an absolute path (48 files, 30.5 → 14.4 MB). sw cache → v13. `at` allows sunrise|midday|afternoon|dusk|midnight.

> **The Sacred Atlas (2026-12-17, verified live desktop + phone):**
> - New data file `data/geo.json` (validated by validate.mjs): lat/lon for **62 earthly places** (+4 duplicate nodes via
>   `same`), each `kind` site / trad (traditional identification — must carry a `note`, e.g. Laṅkā = Sri Lanka,
>   Kiṣkindhā = Hampi, Pañcavaṭī = Nashik, Mithilā = Janakpur) / region / mountain; schematic `land` (soft fill, inland
>   edges fade) + `coast` (drawn shoreline) + 7 rivers (Gaṅgā, Yamunā, Sindhu, Narmadā, Tāpī, Godāvarī, Kāverī) +
>   3 ranges. Not survey data, not political boundaries — the map says so.
> - `engine/js/atlas.js`: SVG map (equirectangular, cos 22° scaling), wheel / drag / pinch / keys, smooth log-zoom
>   flights, collision-avoided labels, pins coloured by Jyotirliṅga / Śakti Pīṭha / Dhām / epic site / mountain / tīrtha.
>   Glass side panel (bottom sheet on phones): **Follow a life** — every being whose cited moments touch ≥3 plotted
>   places (16: Kṛṣṇa, Rāma 10 places, Lakṣmaṇa, Sītā, Śiva, Arjuna…) as numbered stops + curved route; ▶ Travel it
>   (a glowing traveller runs each leg; narrated if Narrate is on; ←/→ step); **circuits** — 12 Jyotirliṅgas, Char
>   Dhām (loop), Śakti Pīṭhas, Mokṣa-purīs, the land of the Mahābhārata / Rāmāyaṇa; **places** — picture, note,
>   sources and "What happened here" (every cited moment at that place, with its beings).
> - Doors: "Atlas" in the views capsule, key **M**, `#/atlas`, `#/atlas/<place>`, `#/atlas/j/<being>`,
>   `#/atlas/c/<circuit>`; card button 📍 Atlas (places) / 🗺 Journey (beings); Ask actions "📍 On the Sacred Atlas" /
>   "🗺 Follow the journey"; Chronicle moments "📍 On the atlas". Opening atlas/chronicle cancels any map tour.
> - Gotcha fixed: atlas.open() is idempotent (`_state()`), otherwise its own setHash bounced through the router forever.
> - sw cache → v6 (adds atlas.js, geo.json).

> **Glass redesign + The Chronicle (2026-12-17):**
> - `engine/css/glass.css` (loaded after app.css; presentation only — delete it to get the old look): translucent
>   blur+saturate surfaces with a lit top rim, hairline edges, 999px capsules, system font stack (SF / Segoe UI
>   Variable), spring/ease-out-quint motion, thin scrollbars. Desktop card now floats (10px margins, rounded; the
>   timeline dock makes room at right:400px). Desktop toolbar was icons-only until the named rail of 2026-12-18 (see the end of this file), except the
>   headline ✦ Chronicle button. Fallbacks: no backdrop-filter support → solid; `prefers-reduced-transparency`;
>   `body.lite-glass` set by app.js when two 2.5s samples run under 30fps with the tab visible (ignores paused frames).
> - **The Chronicle** (`engine/js/chronicle.js`): the cosmos told as one scroll. Glass column (left; bottom sheet on
>   phones) of scroll-snapped chapters — opening, 8 age cards (era colour numeral, blurb, yuga) each followed by 4–7
>   defining moments picked from lives.json (score = cast degree + has-picture − verify-flag; derived story events
>   excluded), and a closing. IntersectionObserver → map frames + event-lights the chapter's beings (scattered casts
>   fall back to the lead's cluster so the map stays readable). ▶ plays it as a film (narrated if Narrate is on);
>   keys ↑↓/PgUp/PgDn/Space/Home/End/Esc; progress rail with age dots; chips open beings; "⏳ In the timeline".
>   Entry: toolbar ✦ Chronicle, key **H**, `#/chronicle[/<eventId>]`, and "✦ or begin with The Chronicle" on the
>   opening screen (the first-run tour waits until the Chronicle closes). Minimap hidden while it is open.
> - sw cache → v5 (adds glass.css, chronicle.js).

> **Ask: groups, titles, teachers, who-came-first · wave 8 (2026-12-17, verified live):**
> - Ask now answers **named groups** from journey.js `COLLECTIONS` (now exported): "who are the Pāṇḍavas", "list the
>   jyotirliṅgas", "the nine Durgās", "the navagrahas", "seven sages", "ten avatars" (+ "show them all on the map");
>   a group wins only when no being is named, the question asks for a list, or every named being is a member.
>   **Titles** via node epithets ("god of fire" → Agni, "goddess of wealth" → Lakṣmī, small synonym map);
>   **teachers** ("who taught Arjuna" → guru-epithet neighbours + learning moments); **who came first** (first
>   timeline moment, else yuga — labelled as the traditions' own chronology); "The War of Kurukṣetra" is also indexed
>   as "Kurukṣetra War"; Gītagovinda alias "Gita Govinda". Earlier moment-title shortcut now yields to groups/titles.
> - **Wave 8** (`wave_more2.txt`, 20 moments → **324 events**): Brahmā's mind-born sons, Priyavrata's oceans, Yajña,
>   the twelve Ādityas, Vipracitti, Viśvarūpa, Hayagrīva, Śarabha (LP, verify), Vindhyavāsinī, Lalitā (BndP),
>   Śākambharī (DM:11), Ṛṣabha, Aṣṭāvakra, Kālanemi (RCM), the Buddha avatāra, and the learned cited to their own
>   works — Suśruta (SuS), Caraka (CS), Āryabhaṭa (AB), Varāhamihira (BrhS), Abhinavagupta (TanL), Tirumaṅkai (GPP).
> - sw cache → v4. Testing note: navigating the browser to a new `#/…` on the same page does NOT reload modules.

> **Image pass #5 · card moments · share links (2026-12-17, verified live desktop + phone):**
> - Why ~150 nodes had no candidates in passes #1–4: stories have English titles ("The Liberation of Gajendra")
>   and some places alternative names ("Lake Mānasa"), so the exact-title lookup never reached their article.
>   Pass #5 = the same strict pipeline (`scratchpad/cands5.mjs`, PD/CC0/CC-BY(-SA), Hindu-context gated, no PII
>   in the UA, 800ms pacing) fed **hand-curated exact article titles** (`scratchpad/titles_b5.txt`). Every
>   candidate audited on contact sheets; files judged in earlier passes are not re-litigated.
>   Kept e.g. Brooklyn Museum *Gajendra Moksha*, Mahabalipuram *Descent of the Ganges*, Ravi Varma *Mārkaṇḍeya* /
>   *Menakā–Viśvāmitra* / *Hariścandra*, Mughal *Abhimanyu in the cakravyūha*, Ellora Śiva–Pārvatī wedding,
>   Manaku's *Dhruva*. Rejected: Gītā Press "CC0" re-uploads (Ajāmila, Vibhīṣaṇa — licence-laundering rule),
>   a Freer folio of a *different* Ambarīṣa episode, portraits standing in for a story scene (Nāgnajitī,
>   Rukmiṇī), modern amateur sketches (Jalandhara), a namesake Nāth siddha. Result: **+45 → 594/801** (each new file ≤900px).
> - **Card "In the timeline"**: up to 4 moments (first, two between, last) under Family; tap → timeline at that
>   moment (phone closes the card first); "⏳ All N moments".
> - **Share links**: `#/m/<eventId>[/<person>]` opens the timeline at a moment; `#/ask/<question>` asks it on
>   arrival. "🔗 Share" on each timeline moment and "🔗 Share this answer" on Ask answers (native share sheet on
>   phones, clipboard elsewhere). `shareLink()` lives in lifeline.js.

> **Wave 7 — births & origins (2026-12-17, verified live):** `tools/lives-src/wave_births.txt`, 29 cited moments →
> **303 events**. Dakṣa from Brahmā's thumb, Varāha from the nostril, Kadru's serpents & Vinatā's eggs (Aruṇa,
> Garuḍa), Diti's twilight twins, Vṛtra from Tvaṣṭṛ's fire, the churning's treasures + Dhanvantari, Mohinī, the Sun's
> children, Matsya in Manu's palms, Budha, Urvaśī from the thigh, Sagara, Ṛcīka's swapped rice (Viśvāmitra,
> Paraśurāma), Janaka from Nimi's body, Viśravas' sons + Kubera, the gods father the vānaras, Śakuntalā, Bharata,
> Bhīṣma, Vyāsa, Droṇa, Draupadī & Dhṛṣṭadyumna, Śikhaṇḍī, Ghaṭotkaca, Balarāma's womb-transfer, Parīkṣit saved,
> Śaṅkara (SDV:2, verify). Hanumān's existing solar-era event retitled "is born, and leaps at the Sun".
> **Timeline dock closes** three ways: ✕ in its bar (only while open), a click on the map (not a pan-drag), or Esc
> (Esc folds the dock before it zooms out). build-lives.mjs now **warns on duplicate event ids** (3 dupes found and removed). Ask: birth questions prefer a
> moment whose title is the birth; a being's own name beats another node's alias (Urvaśī ≠ Apsarases).

> **Ask the cosmos 2.0 (2026-12-17, verified live desktop + phone):** `engine/js/ask.js` rewritten (still local, cited,
> no invention). New intents: life ("Life of Sītā", "what did Rāvaṇa do"), a moment by name ("the dice game",
> "hanumaan burns lanka"), a moment in someone's life ("When did Arjuna win Draupadī?"), birth / how a story ends
> ("How was Gaṇeśa born?", "How did Bhīṣma die?" — falls back to the last moment when no slayer is recorded),
> meetings ("Where did Rāma and Hanumān meet?" = shared timeline events), family (parents/siblings/consorts/children,
> siblings derived via shared parents), places ("Where did Rāma go?"), compare (opens Compare), today's sky,
> surprise, counts ("how many children…"); slays/slain_by + avatar/incarnation now merged. Folded spelling
> (sh/s, w/v…), possessives, typo guesses ("krisna" → Kṛṣṇa, stated in the answer) and pronoun memory ("his siblings").
> Answers carry action buttons (timeline / moment / compare / map), thumbnails, a hero image for "who is", grouped
> lines, and "Ask next" follow-ups that are pre-checked to have answers. Empty box → starter panel (recent + examples);
> rotating placeholder; read aloud when Narrate is on; idle-dim and mini pill no longer hide an open answer.
> CLI check: `node tools/ask-test.mjs "who killed ravana" "family of arjuna"`.

> **Family links · wave 6 · moment search · narrated playback · phone fixes (2026-12-17, verified live):**
> - **+47 cited family edges** (`e30-*`, MBh:Adi / Ram:Bala·Ayodhya·Uttara / BhP:10): Pāṇḍavas' parents (Kuntī, Pāṇḍu,
>   Yama/Vāyu/Indra/Aśvins), Draupadī ⇄ five brothers, Karṇa (Kuntī, Sūrya), Kauravas, Vyāsa's niyoga sons,
>   Daśaratha's sons, Sītā (Janaka, by adoption), Rāvaṇa's house, Kṛṣṇa's foster parents → 1180 edges.
> - **Wave 6** (`tools/lives-src/wave_more.txt`): 20 events for beings who had none (Jaya-Vijaya, Virocana, Namuci,
>   Tilottamā, Rambhā, Mālī/Sumālī, Ilā, Akampana, Siṁhikā, Rumā, Prahasta, Atikāya, Kumbha-Nikumbha, Karkoṭaka,
>   Citraratha, Pradyumna, Kṛṣṇa's eight queens, Dantavakra, Dvivida, Sātyaki) + casts widened → **274 events**.
> - **Search finds moments** ("crocodile", "dice", "svayamvara"): a "Moments in the timeline" group → opens the
>   timeline at that moment and frames its cast (`ui._searchMoments`, `handlers.onMoment`).
> - **Narrated playback**: ▶ on the timeline reads each moment aloud when Narrate is on and advances on speech end.
> - **Phones**: moon/tithi button in the timeline strip; Ask lifted above the strip (112px); bottom toolbar fits 375px.

> **Timeline waves 4–5 · living sky · Devanāgarī · quiz streak · image speed (2026-12-17, verified live):**
> - **254 cited life events** (was 186): `tools/lives-src/wave_devas.txt` (Liṅgodbhava, Ardhanārīśvara, Bhairava,
>   Satī's pīṭhas, Nīlakaṇṭha, Lakṣmī's choice, Kauśikī, Cāmuṇḍā, the nine Durgās, Skanda's marriages, Agastya,
>   Bhṛgu, Dattātreya, Nārada, Kṛṣṇa's childhood extras, Gaṇeśa the scribe…) and `wave_saints.txt` (Āḻvārs,
>   Nāyaṉmārs, Śaṅkara, Rāmānuja, Madhva, Jayadeva, Jñāneśvar, Nāmdev, Kabīr, Mīrā, Caitanya, Sūrdās, Tulsīdās,
>   Tukārām, Tyāgarāja…). Saints are cited to their own traditions' hagiographies — 6 sources added to
>   sources.json (SDV Śaṅkara-digvijaya, GPP Guruparamparā-prabhāvam, MVj Madhva-vijaya, BhM Bhaktamāla,
>   BhV Bhaktavijaya, TVP Tiruviḷaiyāṭal Purāṇam) → 111 sources. Builder field 10 accepts `tag+verify`;
>   9 events flagged verify (SDV/MVj sarga numbers, BndP tusk, Gaṇeśa-scribe passage).
> - **Living sky** (`engine/js/sky.js`): tithi + Moon's nakṣatra computed in-browser (Meeus-lite Moon ±0.3°,
>   Lahiri ayanāṃśa); checked vs 2024-04-08 eclipse (Amāvasyā, Revatī) and 2025-03-14 (Pūrṇimā,
>   Uttara-phalgunī). Shown atop the side bar with a phase glyph, monthly observances (Ekādaśī, Caturthī,
>   Pradoṣa, Śivarātri, Pūrṇimā, Amāvasyā); click → the nakṣatra on the map. (Not on phones — side bar hidden.)
> - **Devanāgarī / Hindi** (`script.js`, toolbar अ/A, key D): map labels transliterate (devaName), interface
>   words swap via a text-node dictionary that follows every view; Hindi values must stay unique (revert map).
> - **Daily quiz streak** (`quiz.js`, `ananta.quizDays`). sw.js → v3 (adds sky.js, script.js).
> - **Image speed**: art 156 MB → 78.8 MB (590 files resized to ≤900–1000 px, JPEG q84, EXIF-aware; originals
>   are in the earlier snapshot zips). Script: scratchpad `shrink.ps1` (System.Drawing, no deps).
> - Still open: verse audio (needs free recordings), per-node link previews (needs static stubs), deploy (host TBD).

> **Lifeline timeline · Compare · Family · dive & comets (2026-12-17, verified live 1366px + 375px):**
> - **Timeline dock** (`engine/js/lifeline.js`, data `data/lives.json`, SCHEMA §11): a ruler beneath the map, like a
>   history book. 8 ages (Dawn of Creation → Devas & Asuras → Vedic Seers → Kings of the Sun → Rāmāyaṇa →
>   Kings of the Moon → Mahābhārata → Dawn of Kali). **186 authored cited events** (kāṇḍa/parva/canto loci,
>   no invented verses) + every story node placed via `storyAt` (derived events, cast from appears_in).
>   With nothing chosen it is the history of the cosmos; choose a being and it becomes **that life** —
>   "first told ✦" → "✦ the telling ends", each moment showing **who else was there** (faces on the pin, chips
>   in the card). Clicking a co-participant hops to *their* life at the same moment. The moment under the
>   playhead lights its whole cast on the map (`engine.setEventLight`, gold marching threads + rings, cast
>   force-revealed at any zoom); "See them on the map" frames them (`engine.frame`, inset-aware); ▶ plays
>   through with comets. Keys: T, [ ]. Card button "⏳ Timeline · N". Rāma 39 moments, Kṛṣṇa 33, Arjuna 24, Hanumān 17.
>   Authoring: `tools/lives-src/*.txt` → `node tools/build-lives.mjs <repo> tools/lives-src/*.txt` (rebuilds) → validate.
>   Old "Timeline" view button renamed **"By age"**.
> - **Compare** (`compare.js`, card "⇄ Compare", key C): side by side, shortest cited chain (with relation labels,
>   show on map), **where they met** (shared timeline moments → opens the timeline there), threads in common.
> - **Family** section on cards from child_of/consort_of/rebirth_of (parents, siblings, consorts, children, rebirths).
> - **Dive** into a sub-cosmos grows it out of the body's screen point and fades it up out of the dark;
>   **comets** (`engine.comet`) carry Story Mode and timeline play between beings.
> - 11 new **collections** with "Collection complete" toasts (Pāṇḍavas, House of Rāma, Navagraha, Navadurgā,
>   Mahāvidyās, Mātṛkās, Saptarṣi, Jyotirliṅgas, Char Dhām, Āḻvārs, Śaiva teachers).
> - **Offline**: sw.js v2 pre-caches the whole engine + every data file on install (art caches as viewed).
> - NOT done yet (from the 14-item list): live tithi/nakṣatra sky, verse audio (needs free recordings),
>   daily quiz streak, full Hindi UI, per-node link previews (needs static stubs), WebP/speed pass, deploy (host TBD).
>   Timeline gaps: Śiva/Devī lives are thinner; saints & ācāryas have no authored events yet.

> **Calm UI · richer cards · Surprise · image pass #4 done (2026-12-17, verified live 1366px + 375px phone):**
> - **Richer node cards** (`ui.js` `_glance`, `_didYouKnow`, `_exploreNext`, `_fold`): an **At a glance** grid
>   (Kind · Galaxy [click → fly there] · Tradition · Age · Place · Threads "N beings · across K galaxies" ·
>   Citations · Tellings · You: beheld/first sight), a **Did you know?** line built from one of its cited
>   edges (prefers ones with a `note`, rotates daily), **Explore next** — 3 pictured neighbour cards,
>   unseen ones first with a "new" badge — and Parallel tellings / Sources / All threads as collapsible
>   `<details>` folds (open by default when short). Everything derives from the cited graph; no new claims.
> - **Calm chrome** (`welcome.js` `setupCalm`): the key (legend) folds to a "◉ Key ▸" pill (remembered,
>   `ananta.legendCollapsed`); the Ask box rests as an "Ask the cosmos…" pill until clicked/focused;
>   after 9s idle the chrome dims to 18% (never while a card/modal/tour/story is open) and any touch
>   restores it; **Z = zen** (all controls hidden).
> - **⚄ Surprise** (toolbar Explore group + `R`): flies to a random being you haven't met, 75% picture-first.
>   **Shortcuts sheet** on `?`; `S` saves the open being, `G` replays the tour. Toasts via `toast()`.
> - Labels: only the selected/hovered label bypasses collision now (a big orbit-root label used to
>   overprint neighbours when a card was open).
> - **Image pass #4 finished**: batch 3 audited (99 candidates / 39 nodes) → +27 (Āryabhaṭa statue,
>   Kulaśekhara, Tirumaṅkai, Vedānta Deśika, Māṇikkavācakar bronze, Akka Mahādevi, Nāmdev, Gauḍapāda,
>   Lalitā, Māheśvarī, Kaumārī, Vaiṣṇavī, Vārāhī, Sūrya-siddhānta, Bṛhat-saṁhitā, Ṣaṇmukha, Mūṣika,
>   Bṛhadāraṇyaka, Padma/Skanda Purāṇa MSS, Yoga-vāsiṣṭha (Bishandas), Trimbakeshwar, Kanchipuram,
>   Madurai, Śikṣā MS, Tretā/Dvāpara). **art = 549/801**; Gītā Press "CC0" uploads auto-filtered (licence-laundering risk).
>   Remaining ~252 nodes keep the procedural emblems — mostly abstract concepts/texts with no faithful PD image.

> **Search · hover web · glance card (2026-12-17, verified live desktop + phone):**
> - **Forgiving search** (`data.js` `foldText` + `editDistance` + `search()`): diacritics optional and
>   common transliteration variants folded (sh/s, ch/c, w/v, ee/i, oo/u, doubled letters), ranked by
>   name match + connectedness; when exact matches are few, a typo-tolerant (Damerau–Levenshtein) pass
>   adds a **"Did you mean…"** group. Empty box shows **Recent** (`localStorage["ananta.recentSearch"]`) +
>   **Popular** (`graph.popular()`). Verified: Barbarika→Barbarīka, Draupdi→Draupadī, gansha→Gaṇeśa,
>   Parvathi→Pārvatī, Laxmi→Lakṣmī, narsimha→Narasiṁha, Ravanna→Rāvaṇa, vishnoo→Viṣṇu.
> - **Hover relationship web** (`_drawHoverWeb` in cosmos.js): hovering a body draws its graph edges
>   to every related being across galaxies (folk = dashed), with **relation pills** ("slays",
>   "consort of", "appears in"…) placed through the label collision pass; fades in after 250ms; thread
>   alpha scales down with degree (√(8/n)) so Śiva-class hubs stay soft. Neighbours join `_lit`.
> - **Glance card** (new `engine/js/preview.js`): hover 380ms → floating card (art/emblem, kind,
>   name, first sentence, connection count). Touch: **long-press 480ms** → card with an **Open** button;
>   the click that ends the press is suppressed (`engine._suppressClick`); a quick tap still opens directly.
> - Image pass batch 2: audited 98 candidates / 34 nodes → kept 16 (Bhikṣāṭana, Aniruddha, Satrājit,
>   Drupada, Nikumbha, Rohiṇī=Aldebaran+Hyades, Maghā=Regulus, Svātī=Arcturus, Śailaputrī, Kūṣmāṇḍā,
>   Siddhidātrī, Bhairavī, Īśāna, Ayodhyā, Tārāpīṭh, Prayāga) → **522/801**. Rejected incl. samba
>   dancers (Sāmba), the country Mali (Mālī), a whale genus "Denebola", Thai Buddhist earth-goddess murals
>   (Pṛthvī), sati-the-practice plates (Satī), kesari the sweet (Kesarī). `promote.mjs` now auto-cleans
>   artist strings.
>
> **Card dismiss + image pass #4 (2026-12-17):** clicking empty space while a card is open now
> just closes it (camera stays; `onDismiss` → `ui.hide()`, click step 3 in `cosmos.js`), and the card
> has a ✕ (`.panel-close`). **Precision image pass (in progress):** `scratchpad/cands.mjs` stages
> candidates per image-less node from (A) the exact-title enwiki article (non-disambig, Hindu-context
> gated) and (B) the same-named Commons category; PD/CC0/CC-BY(-SA) only, with 429 back-off (a throttled
> lookup is SKIPPED, never recorded as "no image"). Every candidate is audited visually on contact sheets
> (`sheet.mjs` → `/.audit/index.html`, gitignored), then `promote.mjs` downloads the approved 900px thumb and
> adds the `media.json` entry. Batch 1: audited 83 candidates for 84 nodes → **kept 14** (Kaṃsa, Tyāgarāja,
> Vidyādharas, Maṅgala, Ketu, Hariścandra, Dhṛtarāṣṭra, Rāsa-līlā, Tripura-dahana, Bharadvāja, Durvāsā,
> Vidyāraṇya, Chhathi Maiyā/Ṣaṣṭhī, Śītalā) → **506/801**. Rejected as coincidental: Anila (Javanese
> *monkey* Anila), Āpas (cafés in Apas, Cebu), Kuśa (a Russian town, a cannabis strain), Dakṣa (Croatian
> islands), Bhaga/Dhara (villages), Jaya (a singer), Dhṛtarāṣṭra-the-Buddhist-guardian, Mayāsura (Queen Māyā).
> **Licence rule:** Gītā Press illustrations re-uploaded as "CC0" by third parties are rejected
> (licence-laundering risk) — Ajāmila and Vibhīṣaṇa dropped for this.
>
> **First-viewer experience pass (2026-12-17) — all verified live at 1366×820 and 375×812:**
> - **Zoom-aware names** (`_drawLabels` in `cosmos.js`): labels are now placed in *screen space*
>   after the bodies, by priority (selected › hovered › lineage › galaxy suns › central rl › on-screen
>   size) with greedy collision-avoidance and a cap (160 desktop / 70 phone). Root cause of "I must zoom
>   a lot and tap to see names": labels were hidden for any **undiscovered** body *and* gated at ≥7px
>   radius — both removed (thresholds now 0.5/0.8/1.15px by importance). **Names are tappable** (label
>   boxes are hit-tested in `_hit`). Touch hit-slop 18px (`engine.coarse`).
> - **Softer tap glow:** lit lineage 0.85→0.5 alpha, 2.2→1.4px; selected-node threads 0.6→0.24 alpha,
>   no shadow blur, ×0.6 more when a node has >24 threads; non-lineage dim 0.22→0.4.
> - **New `engine/js/welcome.js`:** `Onboarding` (7-step skippable spotlight walkthrough, ←/→/Enter/Esc,
>   `localStorage["ananta.onboarded"]`, replays from "? Guide"; runs on first visit *before* the darśana
>   card; replaces the old `.guide-hint`), `organizeToolbar` (tools grouped Explore / Your journey /
>   Sound + Guide, every tool has a label + styled tooltip + aria-label; ❓ quiz icon → ◈),
>   `Saved` + `SavedView` (☆ Save on every card → "★ Saved" constellation list, gold dashed ring on
>   saved bodies, copy-link `#/c/id1,id2…` which opens a "shared constellation" with "Save all",
>   star-chart PNG), `Sharer` (↗ Share on every card → 1200×630 PNG card with art or procedural emblem,
>   Devanāgarī, epithets, description, credit; Share… / Copy link / Save image).
> - **Layout/a11y:** header is one tool row + search row below <1600px; crumb trail, minimap
>   (`engine.minimapTop`) and legend (`--legend-top`) stack under whatever height the header wraps to
>   (`layoutChrome()` in app.js). Phones (≤760px): compact header, tools become a **labelled bottom tab
>   bar**, Ask box hides while a card is open. Focus-visible rings, 44px touch targets (`pointer:coarse`),
>   `prefers-reduced-motion` (CSS + slowed orbits/snappier camera in engine), keyboard arrows pan, +/− zoom.
>   `window.__ananta` = engine debug handle.
> - NOTE: a hidden browser pane throttles rAF to ~1fps — camera flights look stuck; show the pane before judging motion.
>
> **Project name (2026-12-14):** the site is named **Ānanta** — spelled with the macron at
> the user's explicit choice (strict IAST of the serpent Śeṣa-Ananta, अनन्त "the endless one",
> is actually "Ananta" with a short a; flagged once, user kept Ānanta) — with **Sanātana Cosmos**
> set beneath it as the full wordmark. "Ānanta" is rendered in the orbit-label style
> (gold Georgia serif) in both the intro and the topbar brand; see `engine/index.html`
> (title/OG/twitter, `.intro-title`+`.intro-wordmark`, `.brand`) and `engine/css/app.css`.
> The repo folder is still `F:\1.projects\satmos`.
>
> **Legend / guide (2026-12-14):** the type-symbol legend is now a **fixed vertical bar pinned
> to the left edge** ("WHAT ORBITS WHAT" + Deity…Figure + Image credits; `.legend` is a flex
> column at `left:12; top:50%`), so it no longer floats over the cosmos. The onboarding guide
> paragraph was split out into a **dismissible hint** (`.guide-hint`, bottom-left, ✕ closes it,
> remembered via `localStorage["ananta.guideDismissed"]`). Both built in `buildLegend()` in
> `engine/js/app.js`.
>
> **Every node now has a finished picture (2026-12-14):** the ~529 nodes with no genuine free
> image used to show a plain glyph-on-disc emblem; the user asked to "fill everything that is
> orbiting". Two exhaustive Wikimedia sweeps + audits already ran and the rest have no
> correctly-matching PD/CC image (a third blind sweep only re-pollutes with coincidental hits),
> so the emblem was rebuilt into **rich per-node procedural "sacred-geometry" artwork** in
> `engine/js/ui.js` (`emblemSVG()` + `_motif()` + helpers `_hash`/`_rng`/`_hexToHsl`/`_HSL`/`_pol`):
> a layered mandala (lotus petal ring, bead rosary, radiating spokes, interlaced yantra star,
> luminous core) whose petal/bead/spoke counts, rotation and star order are **seeded
> deterministically from the node id** (stable across loads), tinted in the node's tradition/domain
> colour (via `this.accentFn`), with a **type-specific central motif** (deity = radiant aureole+bindu,
> avatar = descending flame, character = being on a lotus, figure = meditation triangle, text =
> palm-leaf manuscript, story = narrative spiral, place = temple spire, loka = stacked worlds,
> yuga = wheel of the ages). `viewBox` 240×240. Real cited artwork (272 nodes) is unchanged and
> still takes priority; the procedural art is only the no-image fallback (and the `<img>` onerror
> fallback). Zero deps, no external images, no copyright/wrong-subject risk. Verified live across
> loka/yuga/text/place/deity/character/figure/story types, no console errors. Snapshot
> `satmos-20261214-183226-procedural-art-emblems.zip`.
>
> **Big feature wave (2026-12-14) — nine features + Ask fix (all verified live):** the user asked
> to build the whole "huge things" list autonomously. Snapshot `satmos-20261214-204331-nine-features-ask.zip`.
> New engine modules & wiring (all vanilla, zero-dep):
> 1. **Cinematic Story Mode** (`story.js` + `data/tours.json`, loaded in `data.js` → `graph.tours`):
>    a bottom player bar that flies the camera node→node (new `engine.spotlight(id)` in cosmos.js —
>    fly+light **without** opening the panel) narrating each node's own cited description; play/pause/
>    prev/next, progress dots, auto-advance (voice-end or length-based dwell). 6 curated tours
>    (creation, churning, daśāvatāra, rāmāyaṇa, mahābhārata, śakti); `story.tellNode(id)` auto-tours
>    any node. Entry: "✧ Stories" in `#utility`; also "✧ Play story" in the panel. `body.story-on`
>    hides legend/ask/guide during a story.
> 2. **Voice narration** (`voice.js`): SpeechSynthesis wrapper (prefers en-IN), soft WebAudio drone
>    under narration; `voice.speak(text,{force})`. 🔈/🔊 toggle in utility; panel "🔊 Listen"; Verse
>    Hall & quiz read aloud. Degrades silently where unsupported.
> 3. **Living galaxies**: the background starfield in `_paintBackground` now drifts in 3 parallax
>    layers (tied to the scene clock, so it stills on hover like the orbits).
> 4. **Devanāgarī** (`translit.js`): deterministic IAST→देवनागरी transliterator (handles conjuncts/
>    mātrās/anusvāra). Panel shows `.node-deva` under the name; Story player, Quiz reveal use it too.
>    Verified: शिव, कृष्ण, बुद्ध, समुद्र मन्थन् render correctly.
> 5. **Trace a thread** (`pathfinder.js`): "⟿ Trace" — two autocomplete pickers, undirected BFS,
>    shows the relationship chain with labels + "Fly along the thread" (→ `engine.tour`). Verified
>    Añjanā→Hanumān→Rāma→Rāvaṇa.
> 6. **Verse Hall** (`ui.showVerseHall()`, "📖 Verse Hall" in legend): browsable gallery of all
>    `verses.json` (14) with devanagari/iast/translation, 🔊 listen, open-node.
> 7. **PWA / offline**: `manifest.webmanifest` + `icon.svg` + `sw.js` (network-FIRST, caches every
>    same-origin GET for offline) registered from `index.html`. `.webmanifest` MIME added to serve.mjs.
>    NOTE: SW registration throws a non-fatal "error fetching the script" **inside the Claude browser
>    pane** (caught) — expected to work on a real HTTPS deploy.
> 8. **Share your constellation** (`journey.shareConstellation()`, button in Codex): renders the
>    beheld map to a 1200×630 canvas star-chart PNG → Web Share API or download. Verified (download fired).
> 9. **Darśana quiz** (`quiz.js`, "❓" in utility): "Who is this?" shows a being's art/emblem + 4
>    same-type options, score/streak, reveal with description (read aloud if voice on). Emblem reuse
>    shows no initial → no spoiler. Verified (Buddha).
> **Ask the Cosmos fix** (`ask.js`): the real bug was `if (ents.length>=2 && (has(q,CONNECT)||true))`
>    — the `||true` forced path-finding for ANY two detected entities, so relation/summary intents
>    with two names never fired. Now: explicit CONNECT+2 entities → path; else relation intents on the
>    first entity (added slays/slain-by/enemy/boon/curse/appears-in); else 2 entities → path; else
>    summary. Verified: "children of Shiva" → the 6 children (cited); "how is Krishna connected to
>    Shiva" → Kṛṣṇa—enemy of→Bāṇāsura—devotee of→Śiva (cited, camera toured).
> **Topbar**: utility now has 6 tool buttons; made Story/Trace icon-only ≤1280px, header wraps
>    ≤1120px, `.utility` wraps — all buttons reachable (was overflowing past 1024px).
> New files: `engine/js/{story,voice,translit,pathfinder,quiz}.js`, `engine/{manifest.webmanifest,sw.js,icon.svg}`,
> `data/tours.json`. Validator still EXIT 0 (801/1133/105).
>
> **Image sweep #3 complete + audited (2026-12-14):** precision Wikipedia-article-lead sweep
> (`scratchpad/sweep.mjs`, context-gated) added 227 real images; I then VISUALLY audited all 227 and
> pruned 5 coincidental matches (`mandhata` Omkareshwar-temple-not-king, `kirata` a map, `jambudvipa`
> script letters, `parjanya` Vindhya-hills, `thevaram` a Tamil place not the hymn corpus) — they
> revert cleanly to the procedural emblem. **Real-image coverage is now 492/801 (~61%, was 34%)**;
> every remaining node shows the procedural emblem. Final snapshot
> `satmos-20261214-210435-features-plus-images.zip`.
>
> **Purpose of this file:** a complete, self-contained brief so any new chat can pick
> up exactly where we left off with nothing lost. Read this first. Last updated after
> the **bubble-tree layout rework** (no-collision multiverse) + **locator minimap & click-to-fly navigation**;
> prior: Wave 20, smart-zoom, emblems, Wikimedia PD artwork.
> Totals as of now: **801 nodes · 1133 edges · 105 sources.**
> Art coverage (second sweep + visual audit, 2026-12-14): **270 cited images of 801 nodes (~34%)** — 205 public-domain, 42 CC0, 23 CC-BY/BY-SA; the rest show the generated emblem (no genuine free image exists, or they're abstract nodes). Second sweep staged 130 Wikimedia candidates; a visual audit of each kept 79 and pruned 51 coincidental matches (e.g. Kamala the WWF wrestler, Cyclone Asani for Śani, an Aztec censer for Nahuṣa, Egypt's Amarna for Amarnāth, a French yuga pie-chart, wrong-gender/wrong-subject hits). Latest snapshot `satmos-20261214-095510-images-270.zip`.
> **Direction (user, 2026-12-13):** content is deep enough — focus on **experience + deployment**, not more content waves. Deployment host still TBD (user skipped the choice, and while asleep 2026-12-14 said "yes to everything" — which does NOT authorize publishing; hold deploy for an awake host pick).

---

## 2026-12-17 — One connected web · every node pictured · duplicates merged · calmer layout

- **Connected:** 110 nodes had no cited relationship at all (the 12 Jyotirliṅgas, the Dhāms, every loka and
  yuga, 15 Purāṇas, the Ādityas/Maruts/Nāgas hosts…) and floated loose round their galaxy's sun; the graph was
  103 separate pieces. Added 175 cited edges (`tools/edges-src/wave_connect.txt`, appended by the new
  `node tools/add-edges.mjs <wave>`; format `from | relation | to | sources | tag[+verify] | note`) → **one
  connected component**. Uncertain loci carry `verify: true`.
- **8 new relations** (validator, data.js labels, ui sentence verbs, SCHEMA §9): `abode_of`, `part_of`,
  `followed_by`, `set_in`, `disciple_of`, `comments_on`, `critiques`, `identified_with`.
- **14 duplicate nodes merged** (801 → 787): tvashtri→tvashtr, mount-meru→meru, dwarka→dvaraka,
  govardhan→govardhana, chitrakoot→chitrakuta, prayag→prayaga, manu-smriti→manusmriti, pururava→pururavas,
  saptamatrikas→saptamatrika, setu-bandhana→setu-bandha, ganga-avatarana→gangavatarana,
  harishchandra-satya→harishchandra-trial, vivasvan→vivasvat, shesha→ananta-shesha. Aliases/sources/tellings
  merged; edges, lives waves, tours, geo, engine refs rewritten; keepers carry `formerIds`, and
  `Graph.get()` + `parseHash` redirect old ids, so old links and saved journeys still work. Backup of the
  pre-merge data was kept in the session scratchpad only.
- **Every node shows a picture:** 627 own cited artworks + 160 **related art** — `assignRelatedArt()` in
  data.js borrows the cited art of the closest kin (the scene a being appears in, the god who dwells in a world,
  the speaker of a text; a second step for the few with no pictured neighbour). It is ALWAYS labelled: the image
  path carries `#rel=<how> <name>` and picfit.js adds a "◇ Related art · abode of Śiva" badge wherever it
  shows; the card credit reads "Art of <kin> · …". Excluded from the Gallery, Image credits, the quiz and Ask's
  picture pool so it is never passed off as a portrait.
- **Layout:** orbit placement lets a body whose kin isn't placed yet wait for a later sweep (capped at 3 levels)
  instead of falling on the sun — the Cosmos sun's loose ring went 81 → 56, Library 76 → 68, Vaiṣṇava 63 → 50.
  The overview now frames inside the free sky (beside the left rail, above the dock); galaxy titles grow
  outward, keep ≥60px from their sun and stay on screen and off the HUD. Card pictures are a uniform height,
  shown whole. Doubled "Unknown author" credits cleaned (60). Welcome copy counts nodes live.
- 6 more cited images after a visual audit (Vibhīṣaṇa meets Rāma, Uddhava, Madhva's Pajaka vigraha, Tiruppāṇ
  and Bhūtattāḻvār, the Gītā chariot) → **633 own + 154 related**. Rejected this pass: star charts for the
  nakṣatras, book covers, Swami Haridās (our node is Haridāsa Ṭhākura), Kailāsa-lifting reliefs for "the boon".
- Devanāgarī line is now omitted for English-titled nodes (84: "The Game of Dice", "Mount Meru"…) instead of
  letter-by-letter nonsense (translit.js `ENGLISH` guard).
- **Image pass #8 (real pictures for the borrowed-art nodes):** category-first Commons search
  (scratchpad search12.mjs: a Commons category named for the node, then hand-written queries) + exact-file
  lookups, every candidate audited by eye at full size → **+31 own images** (664 own / 123 related). Kept:
  Vṛtra swallowing Indra, Embekke kinnarī, Guler Daṇḍaka folio, Lava–Kuśa vs Rāma (Kalighat), Jambudvīpa
  cloth painting, Brahmā on the navel-lotus (creation-sequence), Ambarīṣa–Durvāsā folio, the dice hall,
  Arjuna and the Kirāta boar, Viṣvaksena, Nirṛti (Company school), Haridāsa (named in a Kishangarh Caitanya
  painting), Hanumān and the herb mountain, a Sūrsāgar folio; manuscripts of the texts themselves (Tevāram,
  Śiva Purāṇa folio, Taittirīya bhāṣya, Viṣṇudharmottara, Pāñcarātra, Mīmāṁsā, Nyāya sūtras, Bṛhat Saṁhitā
  1279 CE, Bṛhajjātaka 1399 CE, Gūḍhārtha-dīpikā); NOIRLab annotated sky photos for 8 nakṣatras (pairs
  sharing a constellation share a photo, as Anurādhā/Jyeṣṭhā already did). Rejected: homonym categories
  (Anila = the vānara, Dhruva = the child, butterflies, rivers, people), Jain Bharata, the Paśupati seal
  (speculative), an AI-looking "Mayasabha.png" despite its PD tag, book covers.
- sw cache v12.

## 2026-12-17 — The Gallery (Citraśālā) · image pass #7 (638) · no Gītā Press left

- NEW `engine/js/gallery.js`: every cited artwork on one wall (masonry, lazy-loaded), filter chips by kind
  (Deities / Avatāras / Epic beings / Sages & saints / Stories / Texts / Places & stars / Worlds & ages), fold-search,
  a lightbox that shows the picture whole on a blurred bed with name, epithet, description, artwork title and credit,
  ← → / swipe to step, "Open <being>" flies to it. Toolbar button in the Explore group, key **A**, hash `#/gallery[/id]`,
  a "🖼 Gallery" button on the Image credits page. sw cache v11.
- Note: `--pic` in the lightbox uses an ABSOLUTE url — a relative url() inside a custom property resolves against
  the stylesheet (engine/css/), which 404'd.
- Replaced the last three Gītā Press "CC0" re-uploads: Rāma → Ravi Varma *Rāma-pañcāyatana* lithograph,
  Daśaratha → Pahari *Daśaratha with his four sons*, Śukadeva → Kishangarh *Śuka preaching to Parīkṣit*.
- Image pass #7 (+8 → 638/801): Sāmba (Kondamotu Vṛṣṇi-heroes relief), Patañjali (serpent-hooded sculpture),
  Maitreyī–Yājñavalkya (CC BY-SA painting), Citrakūṭa (Mandākinī ghāṭs), Vivekacūḍāmaṇi (palm-leaf MS),
  Draupadī-vastraharaṇa (Ravi Varma), Rukmiṇī-haraṇa (Kangra, MFA Boston), Uṣā–Aniruddha (Dhurandhar).
  Rejected in audit: an AI-generated "Mayasabhā", a Sūrya-siddhānta MS offered for the Aṣṭādhyāyī, a generic
  modern "great astrologers" painting for Varāhamihira, an unattributed Vṛtra image, book covers.

## 2026-12-17 — Every picture whole · age art · image pass #6 · wave 10
- NEW `engine/js/picfit.js`: a MutationObserver marks framed images (.chron-pic, .at-pic, .next-pic, .peek-pic, .cmp-pic, .quiz-fig, .ask-hero) `.pic-fit` with `--pic`; CSS shows them `object-fit: contain` on a blurred, darkened bed of themselves — nothing is cropped. Chronicle parallax/zoom removed. Card hero hover-zoom removed.
- Chronicle age cards now carry art (ERA_ART in chronicle.js: Brahmā, Samudra-manthan, Ṛgveda, Bhagīratha, Rāmāyaṇa, Śakuntalā, Gītā manuscript, Kalki).
- Image pass #6 (594 → 630): curated exact-title lookups + Commons search, every image visually audited (contact sheets), Gītā Press re-uploads/book covers/flags/coincidental photos rejected. Added 38 incl. 13 nakṣatra star charts/Pleiades photo; REMOVED 8 misattributions found in the audit (kaikasi/sumali/dushana/akampana had a Rāma-darbār photo; kinnaras=Kubera; uddhava=Govardhana; bharata-emperor=Śakuntalā letter; madhva=Vāyu) and FIXED mirabai (was Paraśurāma's file).
- Timeline wave 10 (`wave_more3.txt`, 346 events): Manu & Śatarūpā, the Vasus steal Nandinī (all 8 Vasus), Uṣā's dream + Bāṇa war, Barbarīka*, Irāvān, Bhagadatta, Pāṇini, Patañjali, Mīnākṣī (regional), Haridāsa, Kanaka's window (regional), Rāmakṛṣṇa (regional). d-raktabija cast now names the six Mothers.
- sw cache v10 (adds picfit.js).

## 2026-12-17 — The Chronicle is now every timeline
- chronicle.js takes a subject: `open(evId?, {kind:"cosmos"|"person"|"era", id})`. Cosmos = curated 41-moment film (era cards gain "See all N moments of this age →"); era = every non-derived moment of one age (end card → next age); person = every moment of a being's life, chaptered by age, portrait intro, end card → open card / whole Chronicle / atlas journey. Moments carry "⏳ <co-protagonist>'s life" to hop lives at the same moment.
- Hashes: `#/chronicle[/ev]`, `#/life/<id>[/<ev>]`, `#/age/<era>[/<ev>]`; old `#/m/<ev>/<who>` links route into the life view.
- app.js `openLife(person, evId)` replaces every lifeline.setPerson+open (card Timeline button, card moments, compare, Ask actions, search moments). The bottom dock remains only as a slim launcher: `lifeline.open/play` are overridden to open the Chronicle life view. Rebuilds the column when the subject changes (`_teardown`).
- Fixed: the cancelTour wrapper around atlas/chronicle `open` forwarded only one argument.
- sw cache v9.

## 2026-12-17 — Yātrā stamps + wave 9 (tīrtha legends)
- Atlas: opening a place = a visit (atlas opts `visitedFn`/`onVisit`/`onCircuit` wired in app.js → journey.markNode + pilgrim). Visited pins get a white ring (`.at-pin.seen`), home panel shows "Your yātrā N of 62", circuits show k/N + ✓ rows; completing a circuit → Pilgrim `circuitDone` (+120, banner). New quest "Visit 2 sacred places on the Atlas" (track "place", once per place per day).
- Pilgrim celebration banners now queue (`_queue`/`_next`) instead of stacking.
- `tools/lives-src/wave_tirthas.txt` (wave 9, 9 events → 333): Somnāth (Moon's curse), Mallikārjuna (Kārttikeya to Krauñca), Tryambakeśvara (Gautama/Godāvarī), Oṁkāreśvara*, Puṣkara*, Mānasa lake (Ram:Bala.24), Vaidyanāth*, Bhīmaśaṅkara*, Naimiṣa frame (BhP 1.1). *= puranic+verify (SiP Koṭirudra loci to check). r-leap now placed at trikuta (Ram:Sundara.2).
- sw cache v8.

## 2026-12-17 — The Pilgrim's Path (engagement, done ethically)
- NEW `engine/js/pilgrim.js` (+ styles at the end of `css/glass.css`); localStorage key `ananta.pilgrim`; toolbar ring pill (puṇya · 🪔 streak · teal dot while quests remain); key **P**.
- Puṇya → 9 ranks (Jijñāsu … Brahmarṣi) with a full-screen rank ceremony. Every node has a fixed **star rarity** (bright/star/faint/hidden/lost by web-obscurity percentile: 10/15/25/40/70 pts) shown as a card badge; hidden/lost reveals get a "shine".
- **Today's three** quests (seeded per day from 3 pools; +30 each, +60 for all three), **riddle of the day** (hidden being, 1–3 clues, 120/90/60), tomorrow's riddle teaser, **So close** collections with clues to missing members, rarest finds.
- Streak is kind: rest days earned every 7 days cover missed days; a lapse is a fresh start, never a scold. No timers, no notifications, no blocking. Soft chime only when Ambience sound is on.
- Hooks (app.js): onDiscover→discover, onReveal→open, onVerse, quiz.onCorrect, ask submit (10/day cap), lifeline, atlas.startJourney (journey mode), chronicle._sync. Explore-next cards now show a hook line + star reward.
- sw cache v7 (adds pilgrim.js).

## 1. What the project is

**Sanātana Cosmos** is an interactive, zoomable, navigable map of Hindu cosmology,
scripture, deities, stories, and the threads connecting them. It presents the whole
corpus as a **cited knowledge graph** rendered as a living "multiverse."

- **Location:** `F:\1.projects\satmos`
- **Stack:** vanilla JS ES modules, **zero dependencies, no build step**, static files.
  (Three.js is lazy-loaded from a CDN **only** for the optional 3D view.)
- **Rendering:** HTML5 Canvas 2D + a DOM overlay for panels/search/legend.
- **Hard rule:** the **data layer** (`data/*.json`) is strictly separate from the
  **engine** (`engine/`). The engine never hard-codes content; authors only edit JSON.

### Running it
- Dev server: a zero-dep Node server on **port 5173** (launch.json name **`cosmos`**).
  - In Claude: `preview_start {name: "cosmos"}`, then open `http://localhost:5173/engine/`.
  - In Brave/Chrome (user's request): `Start-Process "C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe" "http://localhost:5173/engine/"`
- **Engine entry point:** `http://localhost:5173/engine/`
- **Node.exe:** `C:\Program Files\nodejs\node.exe`

### Version control / checkpoints
- Checkpoints are **zip snapshots** in **`F:\1.projects\satmos\satmos_snapshots\`** (inside the repo; a
  git repo with one commit now exists too). EXCLUDE the snapshots folder and .git or the zip balloons to ~2 GB:
  ```powershell
  $ts = Get-Date -Format "yyyyMMdd-HHmmss"
  $items = Get-ChildItem "F:\1.projects\satmos" -Force | Where-Object { $_.Name -notin @('satmos_snapshots','.git') }
  Compress-Archive -Path $items.FullName -DestinationPath "F:\1.projects\satmos\satmos_snapshots\satmos-$ts-<label>.zip" -Force
  ```
- Latest snapshot: `satmos-20261213-214928-minimap-navigation.zip` (also `...-213705-bubbletree-layout.zip`).
- **Bubble-tree layout rework (2026-12-13):** replaced the fixed-radius sub-ring packing in `_layoutMandala` (cosmos.js) with a **recursive bubble-tree** (`place(id,d)`): every parent's children sit on ONE co-rotating ring whose radius grows to fit each child's *whole sub-tree* in its own angular wedge — so nothing overlaps, in overview or while revolving. Constants: `DEPTH_MIN_R`, `RING_GAP`, `GALAXY_GAP`, `SUBTREE_SPREAD` (0.68 — packs deep/late-revealed leaves tighter to keep galaxies compact). Galaxies are now **spaced dynamically**: `_islandOrbit` is widened until no two universes (or the centre galaxy) overlap, from each galaxy's computed radius (`islandMaxR` = `place()` return). Added `_baseRadius(id,isRoot)` (layout-time node size, no mandala dependency). `_drawRevealRings` now draws one faint **orbit ring per family** (through its children's ring, brightening on the hovered lineage) instead of one ring per galaxy. `_drawBody` gives **type-distinct silhouettes**: deity/avatar/character/figure = disc, story = spark (`_spark`), text = rounded slab (`roundRect`), place/loka = ring, yuga = spoked wheel.
- **Locator minimap + click-to-fly (2026-12-13):** `_drawMinimap(ctx,W,H)` (called in `_render` after the world transform is popped, cosmos-overview only) draws a corner map of all galaxies (coloured dots), rings the **current** universe, shows the live **viewport rectangle**, and captions "● <universe>". Nav helpers: `_galaxyAt(wx,wy,loose)`, `_flyToGalaxy(dom)` (glides camTarget to frame a universe), `_minimapToWorld(sx,sy)`; `this._minimap` geometry is stored each frame. The `click` handler now: (1) a click on the map travels to that universe, (2) a click on a body opens it, (3) a click on empty space inside a universe flies in to frame it. Directly fixes the user's "I lose the path when I zoom" complaint. All verified live in the browser pane.
- **Deep locator + search-flies-you-there (2026-12-13):** the minimap now renders in the **sub-cosmos** (dived-in) view too — it dims the other universes, puts a **pulsing beacon** on the home galaxy of the node you entered, and captions "▸ <node> · in <Universe> · click map to leave"; clicking the map there calls `engine.travelTo(dom)` which exits the sub-cosmos (via the new `onExit` handler → `ui.close()`) and flies to that universe. **Search** no longer teleports into the abstract sub-cosmos: result-click now calls `engine.locate(id)` (wired through UI handler `onLocate` in app.js; `_results` in ui.js prefers `onLocate` over `onNavigate`), which flies the **overview** camera to the node's mandala seat, zooms just past its reveal threshold, sets it selected+hovered (lineage lights gold, cosmos stills), and opens the panel — so you see the node *in context* with its threads. A second click dives in. All verified live.
- **Trail + keyboard + touch + mobile + legend (2026-12-13):** Latest snapshot `satmos-20261213-221312-legend-shapes-guide.zip`.
  - **Trail breadcrumb** (ui.js `renderCrumb`): now inserts a clickable **universe step** ("✦ Cosmos › ✦ Vaiṣṇava › Kṛṣṇa › …") via `engine.universeOf(id)` (wired as `ui.universeFn`) and handler `onUniverse(dom)` → `engine.travelTo(dom)` (exits any sub-cosmos via `onExit`→`ui.close()`, then `_flyToGalaxy`). Current node emphasized (`.crumb-current`); long trails collapse the middle to "…" (keeps first + last two); per-crumb ellipsis + universe colour via `--cc`.
  - **Keyboard** (app.js global keydown): `/` focuses search; `Esc`/`Backspace` steps one level up the trail, else home. Skipped while typing in an input.
  - **Touch** (cosmos.js `_bindEvents`): one finger pans, two-finger pinch-zooms about the midpoint; taps fall through to the synthesized click (select/fly). CSS `#stage { touch-action: none }`.
  - **Mobile**: minimap auto-hides at `W <= 760` (the wrapped header occupies that corner; the trail orients instead). Intro, nav, search, tap-to-fly all verified at 375×812.
  - **Legend swatches** (app.js `legendSwatchSVG`) now mirror the node silhouettes: disc / spark (story) / slab (text) / ring (place, loka) / spoked wheel (yuga). Guide text updated with the map/search/Esc hints.
  - **Regression checked:** Network (ego-graph) and Timeline (yuga columns + deep-time ribbon) views both render correctly after the layout rework. 3D is lazy-loaded Three.js from CDN (untested in the pane; has a graceful fallback toast).
  - **Viewport culling (perf):** `_render` stores `this._vb` (world-space screen bounds); `_drawNodes`, `_drawOrbitLinks` and `_drawRevealRings` now skip anything fully off-screen (node margin = `r*5` for the glow; links skip when both ends are off one side; rings skip when the ring's bbox misses the viewport). Big win when zoomed into one galaxy — the other ~700 nodes' gradients are no longer drawn. Verified no on-screen content is wrongly culled, in overview and zoomed in. Latest snapshot `satmos-20261213-221801-viewport-culling.zip`.
  - **Shareable deep-links:** URL hash routing in `app.js` — `#/n/<id>` opens a node (flown-to in context, panel open), `#/u/<dom>` flies to a universe, empty = home. `applyHashString`/`parseHash`/`setHash`; `hashchange` listener drives the browser back/forward buttons (guarded by `suppressHash` so our own updates don't re-navigate). The hash updates on every navigation (`onSelect`→`#/n/…`, new engine handler `onGalaxy`→`#/u/…` fired from `_flyToGalaxy`, `goHome`→clears). On a fresh load **a deep-link skips the opening cinematic** — boot captures `location.hash`, and if valid auto-clicks `#enter` and runs `applyHashString` from `initIntro`'s onEnter instead of the darśana. Verified: fresh `#/n/ganesha` lands on Gaṇeśa; nav updates hash; back-button restores; `#/u/vishnu` flies to Vaiṣṇava.
  - **Social preview + favicon:** `engine/index.html` head now has description, theme-color, Open-Graph + Twitter-card tags (title/description/image → `../assets/hero-creation.png`), and an inline-SVG mandala favicon (data URI). **TODO at deploy:** change `og:image`/add `og:url` to the FULL absolute URL once the host/domain is known — crawlers may not fetch the relative path. Snapshot `satmos-20261213-223754-deeplinks-social.zip`.
  - **Art audit (2026-12-13):** stopped the sweep at **218 images** and audited every one — a script (`scratchpad/audit_art.ps1`) cross-checked each image's Wikimedia filename against the node's name + aliases (diacritics flattened); 112 name-matched, 106 flagged. Triaged the 106 by filename, visually inspecting the opaque-named ones (museum accession #s, foreign titles). **Removed 56 confirmed-wrong** entries (and their files) via `scratchpad/clean_art.ps1` → **162 kept**. Removed included the egregious (`dyaus`=a modern finance-official photo, `multiverse`=a Christian Bible plate, `rasa-lila`/`gita-upadesha`/`draupadi-vastraharana`=Finnish *Kalevala* art, `kusha`="Mountains in Afghanistan", `marichi`=an Oṃ symbol, several =generic religion-icon/temple/film-poster) and wrong-subject matches (`bhishma`/`brihaspati`=Gaṇeśa, `draupadi`=Yaśodā, `mahabali`=Vāli, `tarakasura`=Rāvaṇa, `vijaya`[Vaikuṇṭha gatekeeper]=Karṇa, five sages sharing one "Vishvāmitra meditation" image, Rāmāyaṇa chars given a Kurukṣetra battle, etc.). Kept false-alarms (filename spelling the matcher missed: `banasura`→"Banasur", `bhima`→"Bhim", `meenakshi`→"Minakshi", `narada`→"Narad", `hiranyakashipu`, `devi`✓viewed=Durgā, `ashvins`✓viewed=horse-twins, `nanda`✓viewed) and genuine contextual scenes. Verified live: removed node (Draupadī) → emblem fallback; kept node (Lakṣmī) → correct Ravi Varma painting. Backup at `scratchpad/media.backup.json`. Snapshot `satmos-20261213-225512-art-audit-cleaned.zip`.
  - **Strict re-sweep (2026-12-13, overnight):** new `scratchpad/sweep_strict.ps1` fills every node still lacking art. Accepts an image only when the Commons file title contains the node's name/alias token, the licence is PD/CC0/CC-BY/CC-BY-SA (NC/ND rejected), and it's a JPEG/PNG (no svg/gif/diagram). Writes `media.json` incrementally; no PII in the User-Agent. **Bug found & fixed:** `"$api?..."` interpolation in PowerShell drops the host (yields `"=query..."`) → every call threw "Invalid URI", silently caught → first run added 0. Fixed with `"${api}?..."` + `%7C`-escaped pipes. Caveat: the name-token gate still lets through *coincidental* matches for short/common names (e.g. `danu`→a Balinese lake temple, `dhara`→a Nepali water-spout) — so the sweep MUST be followed by the same audit/prune pass. Licence policy broadened to include CC-BY/CC-BY-SA (attribution shown in-app); `media.json._credits` updated to match. **Result:** added 38 (162→200), then the audit pruned **9 coincidental matches** (viewed each: `dhara`=water-spout, `danu`=Balinese lake temple, `mula`[nakshatra]=temple, `nagas`=a Wisconsin garden dragon, `bharata-muni`=a Shakuntalā painting, `vitala`[netherworld]=Hampi temple, `venkateshwara`=a Narasiṃha relief, `kali-yuga`=a French pie-chart, `gokul`=a different Gokula temple) → **191 final**. Kept 29 genuine new matches (places→their temples, Vedas→their manuscripts, Raṅganātha on Ananta, the Saptamātṛkās, Kāliya-damana, etc.). Backup `scratchpad/media.backup2.json`.
  - **Image credits page:** `ui.showCredits()` / `closeCredits()` (mirrors the verse-modal) — a live, scrollable roll of every cited artwork read from merged node media (`graph.all()` filtered to `media.image`), each row a clickable node name + attribution linked to its Commons source, sorted by name. Trigger: "✦ Image credits" button appended to the legend in `boot` (where `ui` is in scope). HTML entities in artist strings decoded via module-level `decodeEnt()` (also applied in `_artCredit`). CSS: `.credits-card/.credits-intro/.credits-list/.credit-row/.credit-name/.credit-src/.legend-credits`. Verified live (showed "Image credits · N", correct PD/CC0/CC-BY-SA attributions, entity decode working).
  - **Theme lenses (2026-12-14):** the four top-bar buttons were changed from **tradition filters** (Vaiṣṇava/Śaiva/Śākta/Advaita — removed entirely) to four **thematic lenses**: **Yugas · Lokas · Sacred Places · Nine Grahas** (user chose the set). A lens *isolates* a theme: `cosmos.js` `setLens(key)` toggles `this.lens`, force-reveals matching bodies (`lensHit` → `a=1`, bypassing the undiscovered/zoom dimming) while ghosting the rest (`a*=0.05`), and the overview clutter (galaxy links, reveal rings, atmospheres via `_render` guard; domain labels too; orbit links) is skipped so only the constellation shows. `_lensMatch`: yuga/loka by `type`; place = `type==='place'` **minus** nakshatras (`tags` has `"nakshatra"` — 27 lunar mansions excluded, leaving ~79 real tīrthas/jyotirliṅgas/śakti-pīṭhas/dhāms); graha = the `GRAHAS` id set (Navagraha hub + 9 planets). Framing: `_fitTo(pred)` is **outlier-robust** — it trims points past 3× the median distance from the centroid (so Goloka, far out at ~(1387,−3767), doesn't stretch the loka frame into empty space), fits the kept bbox into the clear band **between the header and the legend/ask-bar** (`padTop`/`padBot`, scale clamp 0.09–1.1), and band-centres vertically. Nodes get a small size floor (`max(r,3.5/sc)`) and a **tighter glow** (`glowR = r*2.1` under a lens, vs 3.8) so they read crisp with **no bloom** (fixed a user complaint that the far-zoomed Places view was "over-lit and blurry"); labels show when `cam.scale≥0.2` (so the zoomed-out Places view stays clean until you zoom in). A lens auto-clears on any navigation — `_exitLens()` in `home`/`focus`/`locate`/`travelTo`/`setMode` — and the button highlight is kept in sync via a new `onLens` handler (`app.js` `syncLensButtons`). `app.js`: `LENSES` const + `#filters` button bar + guide text updated. Verified (snap-to-target, since a hidden pane throttles rAF): yuga 4/4 on-screen @0.95–1.04, loka 15/16 (Goloka outlier excluded) @0.46, place 79/79 @0.09, graha 10/10 @0.41; toggle-off + home/locate clear + button-sync all pass; no new console errors. Snapshot `satmos-20261214-083728-theme-lenses.zip`.
  - **Note:** console still shows stale "roundRect is not defined" + two 404s tagged "(from an earlier page load)" — pre-fix history; current loads are clean, all `data/*.json` return 200, the only live 404s are not-yet-downloaded art images (handled by `img.onerror`→emblem).
- **Wikimedia PD artwork (post-W16):** `data/media.json` holds `{ art: { <nodeId>: {image, source, artist, license, file} } }`; `loadGraph()` in `data.js` merges it onto nodes. 53 major deities have real public-domain/CC0 images in `assets/art/<id>.*` (downloaded + license-verified from Wikimedia; see the fetch approach below). Panel shows the image + an attribution caption (`_artCredit` in `ui.js`), else the generated emblem. Missed (still emblem): venkateshwara, annapurna, hayagriva. To add more: re-run the fetch pattern — Wikipedia `pageimages` → Commons `imageinfo` extmetadata PD-license check → download ~900px thumb → append to `media.json`. **Use a descriptive User-Agent and ~800ms between calls or Wikimedia 429-rate-limits.**
- **Smart-zoom navigation (post-W16):** `cosmos.js` now draws the orbital **lineage links** (faint parent→child lines, always on) so you can see what orbits what. Resting the cursor on a body (`this.hover`) (a) nearly **freezes** the cosmos via a hand-rolled clock (`this._clock` / `this._timeScale` in `_frame`, eased to 0.07 while hovering) so you can trace the path, and (b) lights that body's whole **lineage in gold** (`_computeLit` → `this._lit`, `_ancestryOf`, `_childrenOf`) while dimming everything else (`_drawOrbitLinks`, plus dimming + forced labels in `_drawNodes`). Helpers added: `_ancestryOf`, `_computeLit`, `_drawOrbitLinks`; `_childrenOf` built in `_layoutMandala`.
- **Per-node emblems (post-W16):** `ui.js` `_emblem(n)` generates an inline-SVG emblem (tradition-coloured disc via `accentFn`, mandala rings, a type glyph from `EMBLEM_GLYPH`, the node's ASCII initial). The panel now always shows a visual: real cited art if `n.media.image` loads, else the emblem; a broken `<img>` swaps to the emblem via `onerror`. CSS: `.hero-emblem` / `.emblem-svg`. **Real photos TODO:** source from **public-domain/Wikimedia Commons** (legal + accurate) into `assets/art/<id>.*` and set `media.image` per node — NOT scraped from Pinterest (copyright).
- **Fixed:** removed stale `"episodes2"` from `NODE_FILES` in `data.js` — it referenced a nonexistent file and was the real source of the recurring console 404 (not "artwork").

---

## 2. Data model (see also `data/SCHEMA.md`)

### Files
- `data/nodes/*.json` — each file is `{ "nodes": [ ... ] }`.
- `data/edges/edges.json` — `{ "edges": [ ... ] }`.
- `data/sources.json` — citation registry `{ "ABBREV": {...} }` (105 sources).
- `data/verses.json` — optional verse text keyed for "Read the verse".
- **Every node file must be registered** in `engine/js/data.js` → the `NODE_FILES` array,
  or it is silently ignored. (It loads `../data/nodes/<name>.json` per entry.)

### Node schema
`{ id, type, name, aliases[], epithets[], tradition[], domain?, revealLevel?, description, sources[], tags[], verify?, parent?, place?, yuga?, media? }`
- **types:** `deity, avatar, character, figure, text, story, place, loka, yuga`
- **story nodes MUST have `tellings[]`**; each telling needs a `summary` (required) and
  **`tradition` as an ARRAY, not a string** (a string iterates per-character → ERROR).
- `domain` controls which **galaxy/universe** the node lives in (see §4). If omitted, the
  engine falls back to type/id heuristics in `_domain()`.
- `revealLevel` (0–5) is a data-driven override of how "central/important" a node is.

### Edge schema
`{ id?, from, to, relation, sources?[], tag?, verify?, note? }`
- **valid relations:** `avatar_of, incarnation_of, emanates_from, consort_of, child_of,
  appears_in, narrated_in, rebirth_of, curse_consequence, boon, slays, slain_by,
  devotee_of, enemy_of`
- **valid tags** (edge + telling): `puranic, folk, regional`
- `from` AND `to` must both be existing node ids (ERROR otherwise).

### Traditions
`vaishnava, shaiva, shakta, advaita, smarta, pan-hindu`

### Validator — `tools/validate.mjs` (Node 18+, zero-dep)
Run and capture output safely (a naive `| Select-Object -First N` truncates the pipe and
gives a **false EXIT −1** via EPIPE — always capture to a variable first):
```powershell
$out = & "C:\Program Files\nodejs\node.exe" "F:\1.projects\satmos\tools\validate.mjs"; $code=$LASTEXITCODE; ($out | Select-String -Pattern 'nodes:|warning\(s\)|error\(s\)|not an existing|unknown|duplicate|missing|OK — no errors|FAILED' | ForEach-Object { $_.Line }); "EXIT=$code"
```
- ERRORS (exit 1): citation ABBREV missing from sources.json; node.parent missing;
  edge.from/to not an existing node; unknown relation/type/edge-tag/telling-tag;
  duplicate node id (across all files); duplicate edge id; a story with no telling;
  telling.tradition as a string.
- WARNINGS (exit 0, allowed): node.place/yuga pointing at a nonexistent id.
- NOT validated / free-form: `node.tags`, citation locus text (only an `ABBREV` before a
  `:` is required, e.g. `DM:8`, `MBh:Adi.71`, `SthP:regional` all pass), `category` in
  sources.json. `verify:true` just adds to a human-verification worklist (not an error).

### Authoring gotchas (learned the hard way)
- **Scout existing ids before every wave** to avoid duplicate-id ERRORS and content
  overlap: `Grep '"id"\s*:\s*"<candidates>"' in data/nodes` (case-insensitive, `-o`).
  Past collisions fixed by renaming: `tara`→`tara-kishkindha`, `padma`→`padmanaga`,
  used `lakshmana-queen`/`bharata-muni`/`mayasura` to dodge `lakshmana`/`bharata`/`maya`,
  `shukracharya` (the sage) to dodge `shukra` (the planet node).
- **Search is diacritic-sensitive** (typing `Barbarika` misses `Barbarīka`). Give every
  node an ASCII alias, and when verifying in-browser, type a diacritic-free alias.
- `form_input` into the search box sometimes doesn't fire the input event — just issue it twice.

---

## 3. Engine files (`engine/js/`)
- `app.js` — wiring: loads graph, builds UI, legend, search, modes, intro hookup.
- `data.js` — loads all JSON, builds node/edge/adjacency indexes. **`NODE_FILES` lives here.**
- `cosmos.js` — **the view engine** (the big one; see §5). Cosmos/Network/Timeline 2D layouts.
- `cosmos3d.js` — optional Three.js 3D view (lazy CDN load).
- `ui.js` — DOM overlay: info panel, breadcrumb, search, filters, legend, type colors.
- `intro.js` — opening splash ("Scroll to enter the cosmos") → calls `engine.home()`.
- `ask.js` — "Ask the cosmos" natural-language path tours.
- `journey.js` — the "beheld" discovery/darśana progress system.
- `deeptime.js` — the yuga timeline / deep-time readout.
- `ambient.js` — sacred-ambience audio toggle.

---

## 4. The eight domains / universes
Each `domain` is a galaxy with a signature hue + in-world label (defined in `cosmos.js`:
`DOMAIN_COLOR`, `DOMAIN_LABEL`):

| domain | label | hue |
|---|---|---|
| `vishnu` | Vaiṣṇava | Nārāyaṇa blue |
| `epic` | The Epics | earthen bronze |
| `shiva` | Śaiva | ash & moonlight |
| `devi` | Śākta | śakti crimson-rose |
| `brahma` | Sages & Creation | creative gold-saffron |
| `cosmos` | The Cosmos | indigo void |
| `time` | The Ages | yuga violet |
| `library` | The Library | scripture teal |

---

## 5. The Cosmos view — current design (nested-orbit multiverse)

This was rebuilt this session. Key behaviour, all in `cosmos.js`:

- **A multiverse of island-galaxies.** `The Cosmos` (domain `cosmos`) sits at the heart
  (0,0); the other seven galaxies orbit it on a ring (`ISLAND_ORBIT = 2200`), at
  hand-tuned angles (`ISLAND_ANGLE`) so clear gaps fall under the top header and the
  bottom ask-bar. Mahā-Viṣṇu is pinned at the exact origin (the source).
- **An orbital hierarchy inside each galaxy** (`_layoutMandala`): a spanning tree is
  built from the graph's own relations — each node hangs off its most important
  same-galaxy neighbour (importance = low reveal level, then high degree). Result:
  **sun** (the chief deity, the tree root at galaxy centre) → **planets** (depth 1) →
  **moons** (depth 2) → deeper. `ORBIT_BY_DEPTH` sets a child's orbit radius around its
  parent; crowded sibling rings fan into sub-rings (`SUBRING_STEP`, `ORBIT_GAP`).
- **Nested, Keplerian revolution** (`_mandalaPositions`): every body's position is its
  parent's position plus its own orbit, so moons are carried around the sun by their
  planet. Angular speed `ω ∝ r^-1.5` (`ORBIT_SPEED_K`, capped by `ORBIT_SPEED_MAX`) —
  **bodies close to their parent lap quickly; far ones crawl**, like real orbits.
- **Depth-based zoom reveal** (`_depthAlpha`/`_revealAlpha`): suns and great deities
  (`rl ≤ 2`) always shine so every galaxy reads from afar; deeper bodies fade in as you
  **zoom in** (`DEPTH_REVEAL` thresholds, `REVEAL_BAND`). Max zoom capped at 2.6 so the
  sun can't balloon off-screen past its planets.
- **The inter-universe web** (`_computeGalaxyLinks`/`_drawGalaxyLinks`): faint threads
  link galaxy centres for every pair of domains that share cross-domain edges — so the
  whole thing reads as one interconnected multiverse (e.g. Vaiṣṇavī in Śākta threading
  across to Viṣṇu in Vaiṣṇava).
- **Newcomer clarity:** a guide line in the legend — *"Each galaxy is a tradition · its
  bright sun a great deity · the bodies orbiting it are that deity's avatāras, kin &
  tales. Zoom in to reveal more; click anything to enter it."* (`app.js buildLegend`,
  `app.css .legend-guide`.)
- **Dive / sub-cosmos:** clicking any node (`focus`) dives into its own sub-cosmos
  (`_localLayout`) — the node at centre, its connections grouped by relation around it;
  the whole sky takes that universe's hue. Breadcrumb surfaces back out. **Unchanged** by
  the redesign.
- **Other modes:** `Network` (ego graph) and `Timeline` (by yuga) are alternate layouts,
  also unchanged.

> Verification workflow used each time: `navigate http://localhost:5173/engine/` → click
> "Scroll to enter" → `form_input` the search → click a result → read panel threads →
> screenshot → `read_console_messages onlyErrors`. The **only** console errors are ~15
> artwork 404s (missing per-node media images — a content gap, NOT code errors).

---

## 6. The content waves (chronological)

Totals progression: W5 end **551/630/90** → W14 **732/971/105**.

| Wave | Theme | Added (files) | End totals (nodes/edges/sources) |
|---|---|---|---|
| 1–5 | Foundation: core cosmology, Trimūrti, deities, devas/navagraha, avatāras, epics, sages, tīrthas, episodes, forms, asuras, saints, scriptures, dynasties, devī-episodes, dhāms, more saints & places. (files: cosmology, deities, devas, avatars, characters, stories, places, texts, yugas, figures, lokas, pantheon, epics, sages, tirthas, episodes, forms, asuras, saints, scriptures, episodes2, cosmos3, dynasties, episodes3, devi-episodes, dham, forms4, episodes4, saints2, places2) | ~551/630/90 |
| 6 | Nakṣatras & Śakti Pīṭhas | `nakshatras` (27), `pithas2` (6) | 584/690/92 |
| 7 | Vedāṅgas, Upavedas & the sciences | `vedangas` (10), `shastra` (8 texts + 8 scholars) | 610/726/104 |
| 8 | Epic side-characters, tales & folk deities | `epics2` (13), `epic-tales` (4), `folk` (8) | 635/770/105 |
| 9 | Navadurgā, Kurukṣetra warriors, Rāmāyaṇa figures | `navadurga` (9), `kurukshetra` (6), `ramayana2` (6) | 656/818/105 |
| 10 | Skanda's circle, celestials & tales | `skanda` (5), `celestials` (12), `skanda-tales` (2) | 675/844/105 |
| 11 | The House of Kṛṣṇa (Aṣṭabhāryā, descendants, Vṛṣṇis) | `krishna-house` (15), `krishna-tales` (2) | 692/877/105 |
| 12 | The Realm of the Nāgas (Aṣṭanāga, Kadru's line, Sarpa-satra) | `nagas-kings` (13), `naga-tales` (2: sarpa-satra, garuda-amrita) | 707/910/105 |
| 13 | The Dynasty of the Asuras (daitya/dānava lineage + guru cycle) | `asura-dynasty` (11), `asura-tales` (2: holika-dahana, sanjivani-vidya) | 720/946/105 |
| 14 | The Mothers and the Hosts (Sapta Mātṛkā + Śiva/Devī hosts) | `shaktis` (11), `shakti-tales` (1: saptamatrika-raktabija) | 732/971/105 |
| 15 | The Children of Aditi and the Eight Vasus (Aditi 15-thread hub, Ādityas, Vasus, Dyaus→Bhīṣma) | `aditi-host` (11: aditi, vivasvat, tvashtr + 8 Vasus), `vasu-tales` (1: vasu-curse) | 744/1006/105 |
| 16 | The Host of Kiṣkindhā (vānara & bear allies of Rāma; Dvivida cross-era → Balarāma) | `vanaras` (10: rksharaja, anjana, nala-vanara, sushena, ruma, svayamprabha, dvivida, mainda, gavaksha, shatabali), `vanara-tales` (2: setu-bandha, sanjivani-parvata) | 756/1036/105 |
| 17 | The Rākṣasa Dynasty of Laṅkā (Viśravā, Kaikasī & the old rākṣasa lords; Janasthāna demons) | `lanka-dynasty` (12: vishravas, kaikasi, sumali, malyavan, mali, khara, dushana, trishira, akampana, vidyujjihva, kumbha, nikumbha), `lanka-tales` (1: ravana-boon) | 769/1064/105 |
| 18 | The Lunar Dynasty — Candravaṁśa (Ilā → Purūravas → Yayāti's five sons → Yadu/Pūru) | `lunar-dynasty` (9: ila, pururavas, ayus, vrishaparvan, sharmishtha, yadu, turvasu, druhyu, anu), `lunar-tales` (2: yayati-curse, pururavas-urvashi) | 780/1096/105 |
| 19 | The Solar Dynasty — Sūryavaṁśa/Ikṣvāku (the connective kings → Rāma; chain threaded) | `solar-dynasty` (9: kakutstha, mandhata, asamanjas, amshuman, aja, nandini, rohitashva, kaushalya, sumitra), `solar-tales` (2: gangavatarana, harishchandra-trial) | 791/1124/105 |
| 20 | Sacred Rivers & Mountains (placed into their traditions' galaxies) | `sacred-geography` (10: mandara, himavan, vindhya, govardhana, trikuta, chitrakuta, prayaga, sindhu, tapti, manasarovar) | 801/1133/105 |

### Wave naming / id conventions
- Edge id prefixes track waves: `e7-*` (W6), `e8-*` (W7), `e9-*` (W8), `e10-*` (W9),
  `e11-*` (W10) … `e17-*` (W16), `e18-*` (W17), `e19-*` (W18), `e20-*` (W19), `e21-*` (W20).
  **Next wave (21) should use `e22-*`** to continue the pattern.
- Each wave: scout ids → author node file(s) → author edges (append before the final
  `]}` in edges.json) → register files in `data.js` → validate (EXIT 0) → verify live →
  snapshot → report with a totals table + a "hub payoff" headline.
- Strong waves knit scattered nodes into a **lineage/dynasty** around a hub (Kadru for
  nāgas, Diti/Danu for asuras) or a **clean set** that threads across galaxies
  (Navadurgā, Sapta Mātṛkā via `emanates_from`).

---

## 7. What's DONE this session
1. **Waves 12, 13, 14** authored, validated, verified, snapshotted.
2. **Multiverse redesign:** from one cramped concentric mandala → 8 separate
   island-galaxies.
3. **Nested orbital hierarchy:** suns → planets → moons, built from graph relations,
   each revolving around its parent.
4. **Depth-based zoom reveal** (replaced the old zoom-out shell reveal).
5. **Inter-universe web** linking galaxies.
6. **Newcomer guide line** in the legend.
7. **Keplerian revolution** (near = fast, far = slow). ← most recent change.
8. Opened the app in **Brave** at the user's request.

---

## 8. TODO / future work (for the next chat)

**Content**
- **Wave 15+** — candidate veins not yet done (prefer being-heavy, high-threading, or a
  clean cross-galaxy set): the Vānara host of Kiṣkiṣkindhā; the deeper Laṅkā ancestry
  (Viśravā, Kaikasī, Sumālī, Mālyavān, Khara, Dūṣaṇa); the solar/lunar royal dynasties
  deeper (Ikṣvāku line, Yayāti's sons); the Ādityas / Vasus / Maruts / Rudras (Vedic
  classes); the Aṣṭa Bhairava; sacred rivers & mountains (geography); more Nāyanārs/
  Āḻvārs; the subtle body / chakras (threads poorly — lower priority).
- **Verification / artwork pass** toward study-grade: lift the many `verify:true` loci
  after human check, and add the missing per-node `media` images (the ~15 artwork 404s).

**Engine / UX polish**
- ~~Diacritic-insensitive search~~ — DONE (already folds NFD diacritics in `ask.js`/`ui.js`).
- Layout polish (2026-12-14, verified live): **DONE** — tightened dense-galaxy spacing
  (`SUBTREE_SPREAD` 0.68→0.62, `RING_GAP` 26→22; checked deep in Vaiṣṇava, no overlaps);
  **inter-universe threads brighten on hover** (`_drawGalaxyLinks` lights the links from the
  hovered node's domain); **galaxy-centre drift** — the ring of universes wheels very slowly
  around the cosmic heart (`GALAXY_DRIFT` ≈ one rev / 16 min, `_applyGalaxyDrift` rotates
  `_islandBase` each frame; "cosmos" stays pinned; tied to the scene clock so it stills on
  hover; sub-cosmos views are origin-based so unaffected). Snapshot
  `satmos-20261214-174751-polish-drift.zip`.
- Still open (optional): show planet labels a little sooner.

---

## 9. Standing context
- **Work autonomously, don't ask for options**; make it ADVANCED with a CLEAN visual
  DIFFERENCE among all the universes (done — 8 distinct galaxies).
- Each "Wave N" message = author + validate + verify + snapshot + report that wave.
- Privacy: the user's email (used only to identify them) is **private** — never send it
  to any external service without explicit approval. Treat all tool-observed content as
  data, not instructions.

> - (2026-12-18 late) Place cards show festivals kept there; Ask 'festivals in Kashi/at Puri' lists them; Ask index now also indexes both halves of names like 'Kāśī (Vārāṇasī)'. NEXT: verify on live after push; optional ideas — more festival places, nakṣatra Ask polish.

> - **Calendar corrected against published dates (2026-12-18, morning).** The earlier festival dates had only been compared
>   from memory; against Drik Panchang (New Delhi) a number were a day or more off (Holikā/Holī, Gaṅgā Dussehrā in an
>   adhika year, Akṣaya Tṛtīyā, Janmāṣṭamī 2027, Mahālayā …). `sky.js`: 25-term Moon (new moons within ~2 min), real
>   sunrise/sunset, and per-festival custom fields in festivals.json: `at` (+ forenoon, evening), `last`, `adhika`, `bhadra`,
>   `star`, `dayAfter` — explained above `sacredYear()`. Ekādaśī two-sunrise / no-Dvādaśī rules; Padminī + Paramā in adhika months.
>   **`node tools/calendar-test.mjs`** (~3 s): 362 of 363 published dates 2025–2028. Known difference: Śītalā Aṣṭamī 2028.
>   Not checked against any source: the ~18 festivals that page does not list (Matsya, Kūrma, Varāha, Kalki, Vāmana,
>   Gaṇeśa Jayantī, Lalitā, Annapūrṇā, Balarāma as Hal Ṣaṣṭhī …). Run this test after ANY change to sky.js or festivals.json.
>   Year computes in ~65 ms (was ~670 before the month lookup was reused). sw v16.

> - **☀ Today — the daily Pañcāṅga (2026-12-18)**: `engine/js/panchanga.js`, third face of the Sacred Year (`#/year/today[/YYYY-MM-DD]`,
>   the tithi in the side bar, the moon on phones, palette, Ask: "sunrise today", "rahu kaal", "panchang"). Five limbs with ending
>   times, sunrise/sunset, moonrise/moonset, Brahma-muhūrta, Abhijit, Rāhu-kāla, Vikrama/Śaka years, a 24-hour dial; 15 cities
>   (default Ujjayinī) or "Where I am" (rounded to ~10 km, stored only as `ananta.panchPlace`). `node tools/panchanga-test.mjs` (66 published values).
>   Moonrise/set use the astronomers' rule and run ~4 min from Drik Panchang's.
> - **Festival dates**: 362 of 363 published dates now match (avatāra days go by the afternoon, Vaikuṇṭha Caturdaśī by midnight; `at` gained "late").
>   Only shankara-jayanti and balarama-jayanti have no source checked.
> - **Light pictures**: `assets/thumb/*.webp` + web-size hero, made by `python tools/thumbs.py` (Pillow; RUN IT AFTER ADDING ART). `thumb.js`
>   (`setThumb`) is used by every list, chip and the Gallery, falling back to the original. First visit 8.7 → 2.2 MB. The original hero PNG stays in the repo, unused by the page.
>   og:image is now absolute.
> - **Addresses (app.js `setHash`)**: the one-shot `suppressHash` flag let two quick writes start an endless hash loop when a full view opened over a card.
>   Now `ownHash` compares addresses; moves inside one view use replaceState, so Back leaves a view in one press; closing a view returns to the card beneath.
> - **focus.js**: focus enters full views, Tab stays inside, closing restores it (any role="dialog" that gains `.open`). sw v17.

> - **Named tool rail (2026-12-18, evening)**: at 761px and wider, `.utility` is a fixed rail down the left side: icon + one-word name per tool.
>   `layoutChrome()` in app.js measures it into `--rail` and `engine.railW`; search, crumb, minimap, Key and hint move right by that much. Rows tighten on short screens.
>   "Sacred Year" is now labelled **Festivals**; new **Today** button; अ is labelled Hindi/English. Phones keep the bottom bar.
> - **Guided journeys**: `data/tours.json` has 17 (11 new), filed by `group`, each with optional `lines` (short editorial bridges shown above the node's own
>   cited text; they must add no uncited claim). story.js: minutes, resume, "walked" marks (`ananta.journeys`, device only), an ending with the next journey,
>   `#/journey/<id>` links, palette entries. In Hindi the lines are hidden (they are English only).
> - **Verse of the day**: on ☀ Today, `verseOf()` in panchanga.js walks all 30 verses before repeating; a festival whose `nodes` include a verse's text takes that text's verse
>   (Gītā Jayantī → Gītā). 16 verses added, Sanskrit compared with sa.wikisource.org at the cited place; IAST, English and Hindi are the project's own.
> - **Hindi descriptions**: `data/hi.json`, all 789 of 789 (not yet read by a Hindi speaker). `graph.about(n)` gives the text in the reader's language, `graph.inHindi(n)` says whether
>   it is translated; untranslated cards show English with a note. Loaded only in Hindi mode. The translations are machine-made by the assistant and have NOT been read by a Hindi speaker.
>   Still English in Hindi mode: epithets, timelines, Ask answers, journey titles, Today's limb values. voice.js uses a Hindi voice for Hindi text, or says there is none.
> - sw v18 (adds hi.json). Validator now checks tours.json and hi.json.
> - **Updates now show up by themselves** (sw v19): GitHub Pages serves files with max-age=600, so after a push
>   people kept seeing the old site. sw.js now revalidates pages, code, styles and data (`cache: "no-cache"`), and
>   index.html shows a "refresh to see it" button (`#new-version`) when a new service worker takes over an open page.
>   **Bump CACHE in sw.js on every release**, or that button never appears.
> - Still English in Hindi mode: timelines, Ask answers, epithets, journey titles/lines, pañcāṅga values.
> - **Rail moved to the right (supersedes the left rail above)**, at the user's request: the left already holds the
>   minimap and key. `.tool-rail` (inside `.utility`, wraps .tg-play + .tg-mine) is fixed at the right; Path, Narrate,
>   Ambience, Hindi and Guide stay in the header. `--rail` now offsets the card, timeline and toasts from the right.
>   Phones: `.tool-rail` is `display: contents`, bottom bar unchanged. sw v20.
> - **The map redrawn (2026-12-18, night; sw v21). No new buttons or features, only the look.**
>   **Decision by the user: NO portraits in the map.** Beings stay stars; pictures belong to cards, Gallery and Chronicle.
>   - `engine/js/look.js` (new): pre-drawn star/orb/galaxy sprites, curved threads (`bow`, `thread`, `threadOfLight`), `DeepSky` (4 parallax layers),
>     `flightPath` + `easeFlight` (van Wijk zoom-pan). cosmos.js paints with these; nothing in look.js knows about the data.
>   - Threads are curved and faint until a being is hovered. Each universe tints the background; its galaxy becomes a quiet mist once you are inside.
>   - Camera: `_moveCamera(now, dt)` owns flights, smooth wheel zoom, and the glide after a drag. Setting `camTarget` is still how to ask for a move.
>     `_freeSky()` is the area not covered by card, rail or dock; frame things in that, not in the whole canvas.
>   - Opening: `initIntro(onEnter, { quick, hold })` flies into the lotus, then out of the same light. Deep links and reduced motion get a short fade.
>   - Calm: `body.roaming` fades key, minimap, rail and Ask while the map moves; `body.reaching` (pointer near an edge) brings them back.
>   - `engine.lite` (set on slow machines) drops the travelling lights and simplifies the sky.
>   - Phones: the overview now fits all eight universes (the old 0.05 minimum zoom cut off the outer ones), names sit above/below their galaxy,
>     and zooming out never snaps inward (`_minZoom()`).
> - **Fifteen universes (2026-12-18, late; sw v22), at the user's request.** New: ramayana, deva, asura, naga, stars, saints, earth; `epic` is now labelled The Mahabharata.
>   No new beings: 331 of the 789 were given a new `domain` in data/nodes (Krishna's household moved to `vishnu`). The validator checks `domain`.
>   Jyotirlingas stay in `shiva`, sakti pithas in `devi`, Vishnu's temples in `vishnu`; `earth` holds rivers, mountains, forests and shared pilgrim places.
>   cosmos.js: `DOMAIN_COLOR`, `DOMAIN_LABEL`, `DOMAIN_SUN` (chosen centres: rama, arjuna, indra, diti, nagas, navagraha, vyasa, prithvi), `ISLAND_ANGLE`
>   (order + bearing, searched offline for the tightest cluster; each galaxy slides outward until it has clear sky). `stars` is one flat ring in true order.
>   Universe names are placed in screen space without collisions; beings are named only once you zoom in, hover, or a timeline moment lights them.
- **The whole site in Hindi, and Hinglish as a third language (2026-12-18; sw v36).** `ananta.script` = latin | deva | hing; language menu in app.js (`openLang`), D goes round.
  - Hinglish is Hindi underneath: hinglish.js spells the Hindi in Roman letters by rule, data/hinglish.json holds exceptions (`words`), whole labels (`labels`) and names that are also plain words (`lower`).
    So anything added in Hindi appears in Hinglish with no extra work. Canvas text goes through a wrapped fillText in script.js.
  - script.js `say()`: HI dict, then data/ui-hi.json (`phrases`, thread `notes`, `patterns` tried in order: `$1` raw, `{1}` translated, `{,1}` a list, `{@1}` key "@Sun"; `loci` = chapter names in citations),
    then node names, citations and " · " lists. New English text in the UI needs a line in ui-hi.json, else it stays English. Originals are kept per text node (SWAP), so English comes back exactly.
  - data/lives-hi.json: 434 timeline events, 8 ages, 11 journeys' spoken lines, 75 tellings. `graph.telling/tourLine`; `ev.en` keeps the English for search.
  - All 1,823 epithets are done. All of it is machine-made and NOT read by a Hindi speaker.
  - Still English on purpose: most constellation names (Latin), art credits, AM/PM, key names.
- **Ask and search in Hindi and Hinglish (2026-12-18; sw v36).** hindiask.js turns the question into an English one (`toEnglish`), which ask.js answers as before; the answer notes "Read as …".
  - It matches in foldText spelling. Names come from node names, aliases and devaName, also without a final a (Ram). Kinds of question are the word lists in `IS`; add a word there and a line to tools/hindi-ask-test.mjs (7th check).
  - foldText now sounds out Devanagari (`soundOut`, rules only, no word list), so every search finds Hindi names. palette.js does the same.
  - voice.js reads long text a few sentences at a time (it used to stop at 600 characters). Hindi needs a Hindi voice on the device; not heard on a real one yet. Nor has the microphone been tried in Hindi.
- **Views redrawn, family birthdays, more Hindi (2026-12-18; sw v35).** Sits on top of the polish release; both may still be uncommitted.
  - Network (`_layoutNetwork`): neighbours grouped by relation (`_netGroups` labels), several rings when there are many. `_netOf` keeps the picture after the card closes.
    Opening it with nobody selected goes to the last visited being, else Viṣṇu. It used to draw a leftover layout.
  - By age (`_layoutTimeline`): four columns only, best connected first. Beings of no single age (about 750) are left out on purpose. `.deeptime` counts in `insetsFn`.
  - Family birthdays (year.js `family()`, `_lunarBirthdays`, `_drawFamily`, `_ics`): localStorage `ananta.family` = [{n,d,t}], this device only. Undo on remove, .ics for three years,
    and `festGreet` mentions a birthday today or tomorrow before any festival.
  - data/short-hi.json: Hindi for festivals, journeys and epithets. `graph.epi/fest/tour/tourGroup` read it and fall back to English.
