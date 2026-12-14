# Living Earth 1.0 scope

This is a playable implementation with substantial open requirements. The map covers roughly two kilometers per side. Settlement orders are restricted to the first 125 meters around camp on the starting bank. The minimap covers the local 240 meters. The camera ranges farther than the active economy.

## Simulation boundaries

- The opening supplies are a founding endowment. A single depot handles all storage and reservations. Storehouses and granaries increase its capacity. Full storage discards excess. Citizens fetch inputs and deliver outputs. Stock counts are whole units. Ledger totals are cumulative, with inputs counted on pickup.
- Trees deplete individually. The quarry, water and berry collection areas replenish implicitly. The hunting lodge produces meat by labor without wildlife simulation. Logging camp improves yield rather than serving as a second depot. Workshop textiles use an abstract recipe. Market, church and tavern provide meeting or activity tasks without a currency, religion or detailed service economy.
- Each resident updates needs, age, skill and job. Household membership follows home assignment. There is no genealogy, courtship, friendship history or reproduction model beyond population, housing and food checks. New residents start as children. Aging is accelerated. Adults work by priority and return home for the night. The council uses an ordered infrastructure plan with growth checks. It can stall on difficult terrain or supply shortages.
- Routing avoids building footprints but does not resolve collisions between people, trees or props. Tasks happen at exterior interaction points. Sleep is represented outside the dwelling. People can overlap, especially at the depot. Paths wear into the soil. Roads are short east–west segments.

## Presentation boundaries

- Quantized MakeHuman head on original procedural, rigid bone-linked bodies. Appearance combines wardrobe, hair, complexion, scale and accessories. These are simplified figures. No full skinned male/female base pair, motion capture, inverse kinematics or separate professional clips for every action. Several actions share a motion. Foot sliding, abrupt transitions and clipping remain possible.
- Modular buildings share silhouettes. No interiors. Trees are crossed alpha-cutout views generated from real models. They can pop or rotate as the camera moves. Ground uses rough standard materials and layered color, without a full set of PBR channels. The river uses procedural surface highlights without scene reflections. No GLB streaming, KTX2, workers or complete skeletal LOD.
- Web Audio synthesizes wind, rain, water, chirps, steps and work cues. No recorded village soundscape. Weather is regional. Visual fidelity is below the supplied reference.
- Hardware FPS targets and mobile Safari compatibility are unverified. Try Medium or Low on constrained devices. Rendering and simulation share the main thread. Large settlements and high speeds increase CPU load.
