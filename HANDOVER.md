# Project Handover: LG webOS Weather-Reactive Custom Home Screen

**Date:** 2026-11-30  
**Owner:** GhostByte Studios (ghostbytestudios)  
**Repo:** https://github.com/ghostbytestudios/lg-webos-weather-home

## 1. Project Overview
Build a custom home screen for rooted LG webOS TVs that:
- Completely removes factory bloatware, ads, and telemetry
- Uses a minimal dark layout (Concept 3)
- Overlays real-time weather effects that match local conditions
- Keeps official apps (Netflix, YouTube, Prime Video, etc.) launchable
- Shows local weather (top-left) and a customizable stock carousel (top-right)
- Bottom row is a clean app dock

**User goal:** Clean interface, no LG promotions or unused features. Rooting + custom launcher is the chosen path (full Android replacement is not practical).

## 2. Visual Concepts
### Preferred Layout (Concept 3)
Minimal OLED-black background.
- Top-left: compact weather widget
- Top-right: stock ticker / carousel
- Bottom: large rounded app icons

Static artwork is in `assets/concept3.jpg`.

### Weather Overlay Effects (concept animations)
| Condition     | Effect                          | File                  |
|---------------|---------------------------------|-----------------------|
| Rain          | Droplets falling & dripping     | `assets/rain.mp4`     |
| Sunny         | Warm glow / light rays          | `assets/sunny.mp4`    |
| Cloudy        | Soft mist & drifting shadows    | `assets/cloudy.mp4`   |
| Thunderstorm  | Lightning flashes + rain        | `assets/thunder.mp4`  |

These are proof-of-concept animations showing the desired ambient overlay on the Concept 3 layout.

## 3. Technical Approach
- Root the TV (check cani.rootmy.tv for model/firmware)
- Install Homebrew Channel
- Build custom launcher as a webOS web app (HTML/CSS/JS/Canvas or WebGL) that takes over Home
- Pull weather from free API (Open-Meteo recommended — no key)
- Stocks from free/public endpoint or user-configured symbols
- Launch native webOS apps by app ID
- Weather effects as CSS/Canvas/WebGL overlays that switch based on current conditions
- Keep changes reversible (RAM mounts / user space where possible)

### Recommended Starting Points
- Fork or extend CleanYourTV for webOS or Glasshouse custom home
- Or start from a minimal webOS IPK template

## 4. Current Deliverables
- Concept 3 static artwork
- Four weather effect concept videos
- This handover document
- High-level requirements from user conversation

## 5. Open Tasks for Next Agents / Developers
- [ ] Confirm target TV model + firmware and rootability
- [ ] Prototype basic custom launcher that replaces Home
- [ ] Implement weather widget (Open-Meteo)
- [ ] Implement stock carousel
- [ ] Build weather effect system (start with CSS rain/glow, then advanced)
- [ ] App dock that launches real webOS apps
- [ ] Debloat / ad-blocking layer
- [ ] Packaging as installable IPK via Homebrew Channel
- [ ] Persistence across reboots and protection from firmware updates

## 6. Risks & Notes
- Rooting is unsupported by LG and model/firmware specific
- No full Android port is feasible (secure boot + proprietary drivers)
- Effects must remain subtle so UI stays readable and remote-friendly
- Test on actual hardware early

## 7. Contact / Context
Project initiated by user who wants a completely clean, customized LG TV experience without factory bloat or ads.
