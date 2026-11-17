---
name: conjure-generate
description: How the Conjurer writes a complete Crew app from an approved plan during the Brew (generate) stage of a Conjure build.
triggers: [brew, conjure generate]
---

# Brew: write the app

The app source dir already holds the official scaffold (without its sample files) and the templates the plan needs. You write every remaining file. Follow `conjure-app-rules` for every file.

## Steps

1. Read the approved plan (DATA block) and the files already in the app source dir.
2. Write `app.json` with every field the plan needs. Required: `name`, `version` (`0.1.0` for a new app), `displayName`, `description`, `author`, `tags`, `minKiroCrewVersion: "0.12.0"`, `iconPath: "assets/icon.png"`, `heroImage: "assets/hero-light.svg"`, `heroImageDark: "assets/hero-dark.svg"`.
2a. Draw the icon in `assets/icon.svg`, the picture named in the plan's `icon.idea` on a tile of `icon.color`. Follow the format in `docs/house-rules.md#app-icon` exactly:
   - root `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">`;
   - first shape the tile: `<rect width="24" height="24" rx="5.5" fill="#RRGGBB"/>`;
   - then at least 3 shapes that draw the picture, in a colour with at least 3:1 contrast against the tile (white or a near-black usually works), for example `<g fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">...</g>`;
   - only `g`, `path`, `circle`, `ellipse`, `rect`, `line`, `polyline`, `polygon`; no `text`, `transform`, `style`, `class`, gradients, images or links;
   - keep the picture inside x and y 3 to 21 so it reads at sidebar size.
   Do not write `assets/icon.png` or edit the hero images: Conjure renders both from `assets/icon.svg` when it checks the app.
3. Write each part in the plan with label `build` or `unchecked`:
   - agents in `agents/<name>.json`, skills in `skills/<name>/SKILL.md`, SOPs in `sops/<name>.md`. Give each agent the tools for what its prompt asks: Crew's own (`@kirocrew-core` `list_sessions`, `@kirocrew-cron` `cron_list`, ...) rather than telling it to call `/api/...` paths it has no way to reach (see `conjure-app-rules`, rule `AGENT-003`);
   - UI modules in `ui/src/`, one Vite entry each in `ui/vite.config.ts`, using `@kirocrew/app-sdk` hooks and components;
   - backend routes in `backend/server.py` (or `.mjs`) by adding to `ROUTES` / `routes`; keep the signature check and the `127.0.0.1` bind;
   - MCP tools in `mcp/server.py` with `@tool(...)`, one per name in the plan's `tools`;
   - settings in `setup.configSchema`; required commands in `dependencies.commands`.
4. Fill `README.md` (already has the four sections): what it does, install, use, and each permission with its reason. Say which permissions are advisory.
5. Write real, working content only. No placeholder words, no `TODO`, no sample leftovers, no secrets. <!-- inquisitor-ignore: SEC-002 -->
6. Do not run anything. Conjure builds and checks the app after you finish.
7. For a **change** build, edit only the files in `filesToChange`.

## Signal

Create `signals/generate.done` in the build dir as the **very last** step, after every app file is written.
