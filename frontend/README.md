# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## CleanMon GO demo missions

The Missions page tracks simulated daily and weekly objectives from map marker views, scanner samples, successful virtual encounters, civic demo report submissions, and completed educational questions. Rewards update the demo ranger's XP in the shared game-progress context. Mission activity and claimed rewards exist only in the current browser session and reset on reload; they are not saved to a server. Civic missions do not verify cleanup.

## Multiplayer demo

The Guild page uses fictional profiles, teams, requests, notifications, and Trash Titan raid state. Squad challenge progress is derived from the signed-in demo ranger's existing in-session game activities. The leaderboard's weekly XP view uses this session's recorded XP for the current demo player and clearly labelled sample scores for other fictional profiles. This repository has no `docs/API_CONTRACT.md`, backend service, or multiplayer API integration, so no social actions, presence, raid rewards, or rankings are server-backed. All demo multiplayer state resets when the app reloads.

## Civic reporting demo

The Reports page creates local, simulated civic reports with an optional image, a one-time browser location or manual location, a session-only history, and a clearly marked simulated status timeline. Reports are not sent to municipal services; responsible-authority information is unavailable. The daily report mission can be claimed once per day through the existing demo mission reward flow. Reports with coordinates appear as yellow demo markers on Explore, separate from restored zones and cleanup verification. All reports and attached image previews reset when the app reloads.

## Cleanup verification demo

The Cleanup page accepts a new after-cleanup image and note for eligible reports with a before photo. Suspected hazardous waste is excluded and remains remote-report only. Submissions use an explicit simulated outcome; no image comparison, AI verification, or authority review occurs. Only a demo outcome marked Verified resolves the associated report, changes its Explore marker to restored, and awards 100 demo XP once. Pending, not-verified, and manual-review outcomes leave the report active. One submission is allowed per report, and reports, images, verification history, and rewards are held only in shared in-memory frontend state and reset on reload. Cleanup evidence must describe work performed by authorized people; the feature does not instruct users to handle waste or visit a site.

## Advanced game mechanics demo

Collection rarity is fictional demo data. Evolution progress is earned through successful virtual encounters for the same monster and matching simulated scanner categories; evolution consumes the current progress window and grants a one-time demo XP reward for each stage. Toxigon remains remote-report-only and cannot evolve. Profile achievements unlock only from recorded in-session activities, team membership, joined raid completion, submitted local reports, and verified cleanup demo rewards. The Trash Titan raid has three solo demo stages; completing it once awards 250 demo XP and the Raid Champion badge. No multiplayer participants are implied, and captures or raid completion never mark real waste as cleaned. All progression resets when the app reloads.
