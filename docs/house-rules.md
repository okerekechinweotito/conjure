# Conjure house rules

Rules every app Conjure generates must follow, beyond the Crew docs. They come from the Conjure spec (`.kiro/specs/i-want-to-build-conjure/requirements.md`, Non-functional requirements and requirement 8). The Pact cites these sections.

## Secrets

Generated apps contain no secrets, tokens or credentials. Any secret is read at run time from app config or the environment.

## Placeholders

<!-- inquisitor-ignore: SEC-002 (this section names the markers it forbids) -->
Generated apps contain no placeholder text, `TODO` or `FIXME` markers, "lorem ipsum", or leftovers from the scaffold's `sample-agent` and `sample-skill`.

## Localhost binding

Standalone backends bind to `127.0.0.1` only, never `0.0.0.0` or all interfaces.

## Proxy header

The Crew gateway signs proxied requests with `X-KiroCrew-Proxy: <ts>:<hmac>` (the docs call it `X-Crew-Proxy`). The HMAC-SHA256 is over `<ts>:<METHOD>:<raw path and query>:<sha256 of body>` keyed by the `KIROCREW_PROXY_SECRET` environment variable, and the timestamp must be within 60 seconds. `kirocrew-client` is not published on PyPI, so backends verify this header with their own code.

## Agent tools

An agent can only do what its tools allow. If an agent's prompt tells it to call a gateway path such as `/api/sessions`, it must have a tool that makes HTTP requests: one of the app's own MCP servers (listed in `tools` as `@<server>`), or a built-in that fetches (`web_fetch`, `fetch`, `http_request`, `execute_bash`, `shell`). Crew's own tools cover the common needs without HTTP: `@kirocrew-core` has `list_sessions`, `get_chat_session` and `search_chat_history`, and `@kirocrew-cron` has `cron_list` (the calling session's own jobs). Prefer those, and drop `permissions.api` entries no code uses.

## App icon

Each generated app has its own icon: a picture of what the app does, never initials or a plain tile. The Conjurer draws it as `assets/icon.svg`, and Conjure renders that to `assets/icon.png` (512×512, transparent corners), which `iconPath` points at. The source follows this format so it renders the same everywhere:

- The root is `<svg viewBox="0 0 24 24">`.
- The first shape is the tile: `<rect width="24" height="24" rx="5.5" fill="#RRGGBB"/>`, a real colour, not grey.
- At least 3 more shapes draw the picture, mostly in a colour with at least 3:1 contrast against the tile.
- Only `g`, `path`, `circle`, `ellipse`, `rect`, `line`, `polyline`, `polygon`, `title` and `desc`, with plain paint attributes (`fill`, `stroke`, `stroke-width`, opacity). No `text`, `transform`, `style`, `class`, links, images, gradients or filters.
- The picture differs from every other app Conjure has built.

## README

`README.md` has these sections: What it does, Install, Use, Permissions.

## Review

Rules marked `review` are checked by the Conjurer and listed as "reviewed by the Conjurer" in the build report; code never counts them as passed.
