# Digital Wellbeing Archipelago

The fourth theme fills the northeast of the kingdom. Negative Z is north.
The kingdom now has 14 islands, 62 unique rule landmarks, 14 villagers and 20 bridges.

## Preview

From the `island-kingdom` directory, run `npm start` and open
http://localhost:4173/index.html. The existing command, server and port are unchanged.
Select **Digital Wellbeing** for the new islands or **Full Kingdom** for all four themes.
Move Time of Day to 21:00 to check the glowing bridges. Click places for rules;
click Eli, Luna or Milo to talk. Existing discovery progress is preserved.

## Coordinates

| Island | Axial (q,r) | World (x,y,z) | Initial villager |
| --- | --- | --- | --- |
| Body & Rest Isle | (3,-2) | (39.841,0,-34.503) | Eli |
| Mind & Respect Isle | (4,-2) | (59.762,0,-34.503) | Luna |
| Real World Detox Isle | (3,-1) | (49.801,0,-17.252) | Milo |

| New cross-theme bridge | Connects | World midpoint (x,y,z) |
| --- | --- | --- |
| North Starlight Bridge | Free Speech Isle ↔ Body & Rest Isle | (29.881,0,-34.503) |
| East Starlight Bridge | Star Brand Isle ↔ Real World Detox Isle | (54.781,0,-8.626) |

The eastern bridge follows the existing hex grid, so its north–south link is slightly diagonal.
Three ordinary wooden bridges connect Body–Mind, Body–Detox and Mind–Detox.
The two cross-theme bridges call the original `connectSocialToCyber` factory,
including the portal mesh, emissive materials, night flags and walkable endpoints.
There are no pan limits in the existing controller. The new view and the computed
full-kingdom center include the northeast; existing zoom limits already cover it.

## New files

- `data.js`: 3 island records and 15 short English rule cards.
- `landmarks.js`: 15 separate low-poly landmark factories using the shared palette.
- `kit.js`: natural grass island assembly with five landmark positions, no cross paths.
- `island1-body/island.js`: Body & Rest Isle factory.
- `island2-mind/island.js`: Mind & Respect Isle factory.
- `island3-detox/island.js`: Real World Detox Isle factory.
- `index.js`: world placement, navigation registration, 3 wooden and 2 glowing bridges.
- `villagers.js`: Eli, Luna and Milo profiles and unique clothes/accessories.
- `roaming.js`: same graph-segment movement as the established Digital Rights villagers.
- `kingdomNPCs.js`: composes the existing 11 villagers with the new 3.
- `kingdom.css`: fourth theme chip and camera button styling.
- `acceptance.mjs`: graph, content, appearance, movement and preservation checks.
- `baseline.json`: SHA-256 hashes of existing files before this extension.
- `preview-night.jpg`, `preview-kingdom.jpg`: browser verification screenshots.
- `README.md`: this integration and acceptance guide.

Existing integration changes are limited to `app/main.js` world composition/view,
`app/safetyData.js` additive theme data, and the root `index.html` HUD.
No existing minigame, badge or walking-character implementation was changed.
All earlier island modules and shared navigation/bridge code remain byte-identical.
The new villagers reuse `createRightsVillager`, its black dot-eye face and the
existing `makeRightsNameTag` pill renderer (same 40px Nunito font, canvas geometry
and short-name sprite dimensions as Zoe). Their home island is only a spawn point.

## Automated acceptance

```sh
node --experimental-loader ./islands/social-media/three-loader.mjs islands/digital-wellbeing/acceptance.mjs
node --experimental-loader ./islands/social-media/three-loader.mjs --test shared/navigation.test.mjs
```

Verified: 62 distinct landmarks; 47 original rule records retained; 5 landmarks per
new island; no overlapping hexes; all landmark footprints inside their islands;
2,571 connected navigation nodes; all 182 directed island-pair routes; physical
bridge endpoints match navigation entrances; both new portals have the original
night-material signature. Frame-sized walking simulation confirms each new villager
visits all 14 islands and crosses both new glowing bridges. 113 existing files
outside the two integration files match their original hashes.

Browser checks: full kingdom, northeast view, night lighting, rulebook and new
rule card; discovery and theme counts increment correctly; no console errors.
