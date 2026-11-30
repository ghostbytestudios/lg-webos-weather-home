# Project Handover: LG webOS Weather-Reactive Custom Home Screen

**Date:** 2026-11-30  
**Owner:** GhostByte Studios (`ghostbytestudios`)  
**Repository:** https://github.com/ghostbytestudios/lg-webos-weather-home

## 1. Project Overview
Create a custom home screen for rooted LG webOS TVs that:
- Eliminates factory bloatware, ads, promotions, and telemetry
- Uses a minimal dark OLED-friendly layout (preferred Concept 3)
- Reacts to live local weather with ambient visual overlays
- Displays local weather (top-left) and a user-configurable stock carousel (top-right)
- Provides a clean bottom app dock that launches real webOS apps (Netflix, YouTube, Prime Video, etc.)
- Keeps the experience remote-friendly and reversible

**User intent:** Completely clean interface. No need for full Android replacement. Rooting + custom launcher is the correct path.

## 2. Visual Direction (Concept 3)
Minimal pure-black background.
- Top-left: compact weather widget
- Top-right: stock ticker/carousel
- Bottom: large rounded app icons

**Static reference:** `assets/concept3.jpg` (to be uploaded)

### Weather Overlay Concepts
Ambient effects that overlay the home screen based on real conditions:

| Condition     | Desired Effect                     | Concept Animation     |
|---------------|------------------------------------|-----------------------|
| Rain          | Water droplets falling & dripping  | `assets/rain.mp4`     |
| Sunny         | Warm glowing light rays / bloom    | `assets/sunny.mp4`    |
| Cloudy        | Soft mist and drifting shadows     | `assets/cloudy.mp4`   |
| Thunderstorm  | Lightning flashes + rain           | `assets/thunder.mp4`  |

These animations were generated as visual targets. Implement as CSS, Canvas, or WebGL overlays that stay subtle enough for the UI to remain readable.

## 3. Technical Approach
1. Root the target LG TV (verify compatibility at [cani.rootmy.tv](https://cani.rootmy.tv/)).
2. Install Homebrew Channel.
3. Build the launcher as a webOS web application (HTML/CSS/JS) that takes over the Home button.
4. Weather data: Open-Meteo (free, no API key).
5. Stocks: public endpoint or user-configured symbols.
6. App launching: use native webOS app IDs.
7. Effects: switch overlay based on current weather code.
8. Debloat layer (optional but desired): stop ad/telemetry services, block domains.
9. Package as IPK installable via Homebrew Channel. Keep changes as reversible as possible.

**Recommended bases:**
- CleanYourTV for webOS
- Glasshouse custom home
- Or a minimal webOS IPK template

## 4. Deliverables in This Repo
- `README.md` — project summary
- `HANDOVER.md` — this document
- `assets/README.md` — asset inventory
- Concept artwork and weather animations (upload binaries into `assets/` if not already present)

## 5. Immediate Next Steps for Agents
- [ ] Obtain exact TV model + firmware and confirm root method
- [ ] Prototype Home replacement launcher
- [ ] Implement weather widget
- [ ] Implement stock carousel
- [ ] Build weather-effect system (start simple, refine to match concepts)
- [ ] Wire app dock to real webOS apps
- [ ] Add debloat/ad-blocking
- [ ] Create installable IPK + persistence notes
- [ ] Test on hardware

## 6. Risks
- Rooting is unsupported, firmware-specific, and carries soft-brick risk
- Full OS replacement with Android is not feasible (secure boot + proprietary panel drivers)
- Effects must not obscure the UI or hurt remote navigation
- Firmware updates can remove root — plan to block or warn

## 7. Context from User
User wants to completely remove factory bloat and ads. They do not use standard LG smart features. Preferred visual is the minimal Concept 3 layout with reactive weather overlays. Official streaming apps should remain launchable.

---
Handover complete. Agents can start from the visual targets and technical notes above.
