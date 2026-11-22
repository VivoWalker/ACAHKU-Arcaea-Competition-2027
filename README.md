# ACAHKU Arcaea Competition 2027

[繁體中文](README.zh-Hant.md)

Broadcast workspace for the 2027 ACAHKU Arcaea tournament. The first rehearsal checks the connection between the local server and OBS using a standby screen. Scoring and tournament progression are pending confirmation of the event rules.

## Run locally

With Node.js 24.2 or later in the 24.x series installed, run these commands from the repository root.

```sh
npm ci
npm start
```

Open the [broadcast home page](http://127.0.0.1:3000/) on the production computer. In OBS, add a **Browser Source**, set its URL to `http://127.0.0.1:3000/overlay/`, and set the source size to **1920 × 1080**. The program should show **Standby**.

The server listens on the local computer by default. To use OBS on another computer on the production LAN, set the server’s `HOST` environment variable to its LAN address and use that address in the Browser Source URL. Set `PORT` to change the default port of 3000.

## Verify

Run `npm test` to check the home page, standby screen and stylesheet. GitHub Actions runs the same check on pushes and pull requests.
