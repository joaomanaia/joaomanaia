# Website deployment

This Astro site is built as static files and served from a Cloudflare Worker. The Worker also forwards the existing same-origin Umami routes to the Umami deployment, so analytics continue to use the website hostname:

- `/orange.js` → `https://umami.joaomanaia.dev/script.js`
- `/yellow.js` → `https://umami.joaomanaia.dev/recorder.js`
- `/api/send` → `https://umami.joaomanaia.dev/api/send`
- `/api/record` → `https://umami.joaomanaia.dev/api/record`
- `/api/websites/<website-id>/recorder` → the same recorder-settings endpoint on Umami

The Umami origin can be changed in `wrangler.toml` if its custom hostname changes. The public website hostname remains `joaomanaia.dev`.

## Local development and checks

From this directory:

```sh
bun install --frozen-lockfile
bun run dev
bun run build
bun run test
```

To preview the built site and Worker locally, build first, then run:

```sh
bunx wrangler dev
```

`bun run check` is not included here because this repository does not currently install Astro's optional `@astrojs/check` dependency.
