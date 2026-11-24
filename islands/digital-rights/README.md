# Digital Rights Archipelago

From the existing project root, run `npm start`, then visit <http://localhost:4173/index.html>. Select **Digital Rights** in the camera controls. The package script, server, and port are unchanged.

## Islands and bridges

| Key | Island | Axial cell | Villager |
| --- | --- | --- | --- |
| rights | Rights & Filter Isle | (4, 0) | Jayson |
| speech | Free Speech Isle | (5, 0) | Duyen |
| law | Cyber Law Isle | (4, 1) | Officer Benny |
| copyright | Copyright Isle | (5, 1) | Kuan |

The wooden **Rights Welcome Bridge** connects **Star Brand Isle (3,0)** to **Rights & Filter Isle (4,0)**. Its actual endpoints and midpoint are derived from `shared/hexGrid.js`; `userData.navigationId` identifies the corresponding graph bridge. It uses the shared `internal` wood style.

The five new internal wood bridges connect (4,0)–(5,0), (4,0)–(4,1), (5,0)–(4,1), (5,0)–(5,1), and (4,1)–(5,1). Together with the existing nine bridges, the kingdom has fifteen physical and registered bridges.

## New files

```text
islands/digital-rights/
  index.js                    # Shared graph registration and six bridges
  data.js                     # 16 A1–A2 rule cards, island metadata, game hooks
  kit.js                      # Shared primitives and consistent local helpers
  landmarks.js                # Public exports for all sixteen factories
  villagers.js                # Four new character models and their own walker
  kingdomNPCs.js              # Delegates to original and new NPC managers
  kingdom.css                 # Third theme chip and camera button layout
  acceptance.mjs              # Geometry, data, navigation and preservation tests
  README.md
  tests/original-rules.json    # Original 31-card regression fixture
  tests/protected-files.json  # SHA-256 baseline for 87 unchanged files
  island1-rights/
    island.js
    citizenPlaza.js
    balanceScale.js
    filterDome.js
    exitBeacon.js
  island2-speech/
    island.js
    openMic.js
    debateBench.js
    noHateShield.js
    noSpreadShredder.js
  island3-law/
    island.js
    globalCourt.js
    helpDesk.js
    watchtower.js
    truthBell.js
  island4-copyright/
    island.js
    creatorStudio.js
    citationLibrary.js
    originalityDesk.js
    legalKiosk.js
```

Only three existing files change: `index.html` adds the theme UI and 47-rule accessibility total; `app/main.js` loads the third group and composes NPC managers; `app/safetyData.js` merges the new metadata and rules. `TOTAL_RULES` remains calculated from the complete data object. Original discovery storage and IDs are preserved. Existing games, badges, dialogue, guide-card UI, all seven original villagers, their motion code, both original themes, and every shared module are unchanged.

## Module interface

`createDigitalRightsArchipelago({ navGraph, coordinates, connectSocial })` returns the existing theme shape: `group`, `islands`, `interactives`, `bridges`, `navGraph`, `crossThemeBridge`, and an idempotent `connectSocialMedia(sourceId)` hook. The default source ID is `social-island-2`. A standalone theme can be created first, with the external link deferred until Social Media is registered on the same graph. Scene groups and graph positions use the same world coordinate frame.

Each independent factory returns a `THREE.Group` with a stable unique ID, two-part English name, island name, type and `interactive: true`. All new mesh materials are flat-shaded `MeshStandardMaterial`; all cast and receive shadows. The filter dome has a transparent blue polygon shell. New night lights carry `nightEmissive` and a baseline `emissiveIntensity`. This release needs no raster illustrations: all requested objects, character accessories and sculptures are actual procedural 3D geometry.

`rights-filter-dome` reserves `userData.gameSlot = 'digital-rights-filter'`. `rights-citation-library` reserves `userData.gameSlot = 'digital-rights-citation'`. These are future integration hooks; no new mini-game or badge is registered yet.

## Checks

From the project root:

```sh
node --loader ./islands/social-media/three-loader.mjs ./islands/digital-rights/acceptance.mjs
```

The Node check uses real Three.js meshes, the existing obstacle collector and real pathfinding; only canvas text drawing is stubbed. It verifies eleven unique cells, forty-seven IDs and cards, sixteen new landmarks, fifteen bridge alignments, every walk edge against obstacles, full graph connectivity, all 110 directed island routes, material/shadow metadata, island footprints, new villager homes and click ownership, talk/pause behavior, thirty-three simulated minutes of new villager movement, deferred integration, original rule content, and all 87 unchanged files. The new villagers each visit all eleven islands and cross the new welcome bridge. Debug paths remain hidden by default; `?debug=nav` uses the existing debug switch.

## Teaching wording and source notes

The supplied concepts are rewritten as short, friendly English sentences. Exact requested names are retained as titles. Legal rules differ by country, so cards do not claim that every insult, every case of bullying, or every false statement is always a crime. The citation card explains credit and permission without claiming that permission is required in every quotation case. The download card also explains that some legal files are free.

Primary references checked on 2026-11-24:

- [UN Human Rights: ICCPR, including Articles 17 and 19](https://2covenants.ohchr.org/About-ICCPR.html)
- [StopBullying.gov: Laws, Policies & Regulations](https://www.stopbullying.gov/resources/laws)
- [WIPO: Copyright FAQ](https://www.wipo.int/en/web/copyright/faq-copyright)
- [WIPO: Limitations and Exceptions](https://www.wipo.int/en/web/copyright/limitations/index)
