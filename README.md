# Btouratij Municipality Digital Platform — Prototype

Interactive Arabic-first (RTL) prototype for the Municipality of Btouratij (بلدية بتوراتيج), Koura District, North Lebanon.

**Live demo:** https://jinanalhassanja-gif.github.io/btouratij-platform-prototype/

> Prototype for demonstration only. All citizens, plots, amounts, institutions and municipal decisions are sample data. Nothing typed into the demo is saved.

## What it shows

- **Landing page:** search, procedures guide (required documents, fees, legal timelines, steps), laws and Official Gazette archive with filters, local institutions directory with referral requests.
- **Citizen taxpayer dashboard:** login with the municipal taxpayer number (رقم المكلّف) + password + 6-digit OTP, first-time activation with a municipality-issued code; each taxpayer number sees only its own property and tax ledger by plot number, live request tracker with missing-documents alerts and PDF upload, certificates archive, complaints with photos and map pin.
- **24/7 AI assistant widget:** source-cited answers from a small local knowledge base; status of the signed-in citizen's requests.

## Demo accounts

| Taxpayer no. (رقم المكلّف) | Name | Password |
| --- | --- | --- |
| 10293 | جنان الحسن | `Btj@10293` |
| 10457 | وداد الحسن | `Btj@10457` |
| 10881 | جهاد الحسن | not activated — activate with code `M8D-5146` |

Any 6 digits work as the OTP. Five wrong passwords lock the account in the demo.

## Stack

React 19, Tailwind CSS v4, bundled with esbuild into a single `index.html`.

## Build

```bash
npm i react react-dom react-icons tailwindcss esbuild
# edit the NM path at the top of build.mjs to point at your node_modules
node build.mjs        # writes dist/index.html
cp dist/index.html index.html
```

## Files

- `src/App.jsx` — all components
- `src/data.js` — sample data and the assistant's knowledge base
- `src/styles.css` — theme tokens (light and dark) and Tailwind setup
- `build.mjs` — bundles JS and compiles Tailwind into one HTML file
- `index.html` — the built page served by GitHub Pages
