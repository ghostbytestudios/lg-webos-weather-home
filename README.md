# LG webOS Weather-Reactive Home Screen

Custom minimal home launcher for rooted LG webOS TVs with live weather overlays.

## Vision
A clean, ad-free home screen (Concept 3 style) that reacts to real local weather:
- Rain → water droplets and dripping effect
- Sunny → warm glowing light rays
- Cloudy → soft drifting mist and shadows
- Thunderstorm → lightning flashes + rain

Top-left: local weather widget  
Top-right: stock carousel  
Bottom: app dock (Netflix, YouTube, Prime, etc.)

## Status
v0.1.0 launcher built (`app/` + `service/`). Installs via LG Developer Mode (no root): see
[`docs/INSTALL.md`](docs/INSTALL.md). Settings (location, tickers, dock apps, effect strength)
live in [`app/js/config.js`](app/js/config.js).

Preview in a desktop browser: open `app/index.html?demo` (sample data) and add
`&fx=rain|sunny|cloudy|thunder` to force an effect.

Defaults: weather for your location (config.local.js); stocks NVDA, ANT, SPCX, S&P 500.

## Related Projects
- [CleanYourTV for webOS](https://github.com/lasharor/cleanyourtv-WebOS)
- [Glasshouse](https://github.com/rorygallagher2024/glasshouse)
- webOS Homebrew Channel

## Next Steps
See HANDOVER.md
