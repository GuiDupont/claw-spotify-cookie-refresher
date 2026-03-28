# claw-spotify-cookie-refresher

A Puppeteer-based Docker container that logs into Spotify and extracts the `sp_dc` and `sp_t` cookies, writing them to a JSON file.

These cookies are used by tools like [spogo](https://github.com/Rigellute/spogo) to authenticate with Spotify's internal API.

## Usage

### Docker

```bash
docker run --rm -v $(pwd)/output:/output \
  -e SPOTIFY_EMAIL=your@email.com \
  -e SPOTIFY_PASSWORD=yourpassword \
  ghcr.io/guidupont/claw-spotify-cookie-refresher:latest
```

The cookies will be written to `./output/cookies.json`.

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `SPOTIFY_EMAIL` | ✅ | — | Your Spotify account email |
| `SPOTIFY_PASSWORD` | ✅ | — | Your Spotify account password |
| `OUTPUT_PATH` | ❌ | `/output/cookies.json` | Path to write the output JSON file |
| `PUPPETEER_EXECUTABLE_PATH` | ❌ | `/usr/bin/chromium` | Path to Chromium executable |

### Output Format

```json
{
  "sp_dc": "AQ...",
  "sp_t": "..."
}
```

## Building Locally

```bash
docker build -t claw-spotify-cookie-refresher .
docker run --rm -v $(pwd)/output:/output \
  -e SPOTIFY_EMAIL=your@email.com \
  -e SPOTIFY_PASSWORD=yourpassword \
  claw-spotify-cookie-refresher
```

## Notes

- Uses system Chromium (`/usr/bin/chromium`) to avoid downloading a bundled browser
- Runs in headless mode with `--no-sandbox` for container compatibility
- Exits with code `0` on success, `1` on failure
