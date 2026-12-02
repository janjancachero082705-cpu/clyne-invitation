# Clynjane Faith Puasan · 18th Birthday Debut (mobile-first invitation)
React + Vite + TypeScript + Tailwind + Leaflet + Lucide. RSVP via Netlify Forms.

## Run
    npm install
    npm run dev      # local
    npm run build    # outputs dist/

## Edit content
- `src/data/event.ts`: date, address, **venue coordinates** (enables the Leaflet map), music path
- `src/data/participants.ts`: 90 names (5 lists × 18)
- `src/data/colorPalette.ts`: swatches
- `src/data/imageManifest.ts` + `public/images/`: photos. Each photo needs `<id>-480.webp`, `-900.webp`, `-1400.webp`
- `public/music/theme.mp3`: bundled original synthesized violin loop (autoplays after Open Invitation; toggle is inside the menu). Replace with your own licensed recording if you prefer a real violin, same filename.

## Deploy free on Netlify
1. Extract the ZIP. Optionally push to GitHub.
2. Netlify → Add new site → Import from Git (or drag the project folder after running `npm run build` and dropping `dist/`; note: drag-and-drop of `dist` also supports Forms).
3. Build command `npm run build`, publish directory `dist` (already in `netlify.toml`).
4. RSVP: Forms are auto-detected from the hidden form in `index.html`. After the first deploy check Site → Forms → "rsvp". Add an email notification under Forms → Settings. RSVP does not work in `npm run dev`; it only saves on Netlify.
5. Update photos: replace files in `public/images`, update the manifest, commit, Netlify redeploys automatically (or re-upload `dist`).
No environment variables are required.

## Unlabeled venue (not named on Google Maps)
You don't need a Google Maps label, only coordinates.
1. On a phone at the venue (or zoomed in on the satellite view), open Google Maps, long-press the exact spot. A red pin drops.
2. Swipe up on the pin card and copy the numbers shown (e.g. `8.5123, 124.5678`). Or ask someone at the venue to send you a shared pin/location.
3. Put them in `src/data/event.ts` → `coords: { lat: 8.5123, lng: 124.5678 }`. Add a `landmark` text for guests.
4. Rebuild/redeploy. The map shows a marker and Get Directions navigates to the exact pin.

## Host inbox (Clyne sees RSVPs and messages)
Open `https://YOUR-SITE.netlify.app/#admin` and enter the passcode.
Needs a **Git-based Netlify deploy** (drag-and-drop of `dist` does not run functions). Set these in Netlify → Site configuration → Environment variables:
- `ADMIN_PASSCODE`: any passcode you choose
- `NETLIFY_API_TOKEN`: Netlify → User settings → Applications → Personal access tokens → New
- `SITE_ID`: set only if the inbox says it is not configured (Site configuration → Site ID)
Redeploy after adding variables. Guests never see this page's data: the passcode is checked on the server.
