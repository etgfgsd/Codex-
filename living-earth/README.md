# Living Earth

[Play the owner-private preview](https://living-earth-alderwick-4197.russetcup18.chatgpt.site)

Alderwick starts with twelve settlers, four tents, a communal depot and a wagon-load of provisions. The council orders buildings by default. Open Council to disable automatic orders before laying out your own village. The builders can queue a plan even when its materials are scarce.

## Try a first day

1. Open People and choose someone chopping timber. Select Follow citizen. At 1× you can watch them carry timber to camp and take their next job. Jobs are assigned per trip.
2. Open Build, choose a well and tap clear land near the settlement. Inspect progress from Council. If you choose your own layout, order logging, water, firewood, farms, milling and baking early.
3. Open Ledger to compare deliveries and withdrawals. Use 5× to see a day in 48 seconds on hardware that keeps up. A season lasts four days. Winter stops field growth, reduces berry yield and costs extra fuel.
4. Use Settings → Save settlement to store one local snapshot. Reload restores it. New region replaces that save after a seed prompt. Saves stay in the current browser and origin.

Drag to move, scroll to zoom and right-drag or Shift-drag to orbit. WASD moves, Q/E rotates, Space toggles pause and Escape dismisses menus. On touch screens drag with one finger, pinch or twist with two, and move both vertically for pitch. Tap the minimap to reposition locally. The house recenters the settlement. The eye starts an orbit and the speaker enables synthesized sound.

## Run and deploy

Use Node 24 and npm in the living-earth directory.

```sh
npm ci
npm test
npm run dev -- --host 0.0.0.0 --port 3000
```

Use WebGL2. For a production export run `npm run build`. Publish the contents of dist on a static HTTPS server, keeping assets and legal intact. Relative references allow a subdirectory. An alternative single-page distribution is dist/Living-Earth.html with embedded data and notices. Serve over HTTP for predictable storage behavior. No runtime keys or external asset hosting required.

Use `npx vite preview --port 4173` after building. On Linux with Chromium at /usr/bin/chromium, run `URL=http://127.0.0.1:4173/Living-Earth.html node snap.mjs` against the running preview. The harness advances frames explicitly to keep screenshots deterministic on software rendering. It tests interactions with the HUD, not sustained frame rate.

See PROJECT.md for limitations, ARCHITECTURE.md for modules, DEVELOPMENT_LOG.md for test coverage and THIRD_PARTY_LICENSES.md for credits.
