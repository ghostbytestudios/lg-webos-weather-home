# Weather Home for LG webOS

An ad-free home screen for LG webOS TVs. The background follows the real local
weather and time of day, with stock tiles and an app dock on top.


## What's on screen
- **Weather** (top left): current conditions from [Open-Meteo](https://open-meteo.com) (no API key).
- **Stocks** (top right): NVDA, ANT, SPCX and the S&P 500 from Yahoo Finance. Tiles glow
  green when up and red when down.
- **App dock** (bottom): YouTube, Prime Video, Netflix, HBO Max, Apple TV, Hulu, in "Aura"
  style with each brand's colour glowing.
- **Animated weather**: rain on the glass, sun rays, drifting clouds, thunder and lightning.
- **Sky**: a gradient that follows the sun through dawn, day, dusk and night.
- **Clear nights**: a realistic sky for your location. Real stars and constellations, the
  Milky Way, the ecliptic and zodiac, the Moon with its current phase, and the visible
  planets, all turning with the Earth in real time. Occasional meteors.

## How it works
| Part | What it is |
|---|---|
| [`app/`](app) | webOS web app (`com.ghostbyte.weatherhome`), drawn on a 1920×1080 stage |
| [`service/`](service) | Small Node Luna service that fetches stock quotes (avoids CORS) |
| [`app/js/astro.js`](app/js/astro.js), [`stars.js`](app/js/stars.js), [`effects/night.js`](app/js/effects/night.js) | Sun, Moon and planet positions, star catalogue and night-sky renderer |
| [`app/js/effects/`](app/js/effects) | Canvas weather effects (rain, sunny, cloudy, thunder, night) |
| [`tv/`](tv) | Scripts for a rooted TV: open at boot, Home button mapping |

## Settings
Edit [`app/js/config.js`](app/js/config.js): tickers, dock apps, tile style, effect strength.

Your location goes in `app/js/config.local.js`, which is git-ignored so it stays private.
Copy [`config.local.example.js`](app/js/config.local.example.js) to start.

**Adding an app to the dock:** install it from the LG Content Store, then add a line to
`dock` in `config.js` (label, icon, app id) and rebuild.

## Install
- **Any TV, no root:** Developer Mode. See [docs/INSTALL.md](docs/INSTALL.md).
- **Rooted TV, as the real home screen** (opens at boot, Home button goes straight to it):
  see [docs/ROOTED-HOME.md](docs/ROOTED-HOME.md).

Build the package with `./scripts/package.sh` (needs `@webos-tools/cli`).

## Remote
| Button | Action |
|---|---|
| ◀ ▶ / OK | Move through the dock / open an app |
| Red / Green / Yellow / Blue (or 1–4) | Preview rain / sunny / cloudy / thunder |
| 5 | Preview the clear night sky |
| Same button again, or 0 | Back to live weather |
| Home | Weather Home (on a rooted TV set up per ROOTED-HOME.md) |
| Settings / Input | Work as normal |

## Preview in a browser
Open `app/index.html?demo` for sample data, and add `&fx=rain|sunny|cloudy|thunder|night`
to force an effect.

## Related projects
- [webOS Homebrew Channel](https://github.com/webosbrew/webos-homebrew-channel)
- [LG Input Hook](https://github.com/Simon34545/lginputhook)
- [CleanYourTV for webOS](https://github.com/lasharor/cleanyourtv-WebOS)
