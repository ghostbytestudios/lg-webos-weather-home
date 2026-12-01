# Installing Weather Home on the TV (Developer Mode, no root)

Target: LG 65UA7050PUB, webOS 25, firmware 33.31.80.
CanI.RootMy.TV lists both root methods (SlopBro, DangBro) as *possibly patched*
on 33.31.80 (last known rootable: 33.31.61), so this guide uses LG's official
Developer Mode, which needs no root.

## What Developer Mode can and can't do
- ✅ Install and run this launcher, including its background stock service.
- ✅ Launch Netflix, YouTube, Prime Video, HDMI inputs and Settings from the dock.
- ❌ Replace the Home button. Home still opens LG's launcher; open Weather Home from
  the app list (you can move it to the front of the app row).
- ❌ Debloat/ad-blocking at the system level. That needs root.
- ⚠️ The Developer Mode session lasts about 50 hours at a time. Open the
  **Developer Mode** app on the TV and press **Extend** before it runs out, or
  sideloaded apps can be removed when it expires.

## 1. On the TV
1. Create a free LG developer account at <https://webostv.developer.lge.com>.
2. On the TV, open the LG Content Store, install **Developer Mode**, and sign in.
3. Turn **Dev Mode Status** on (the TV reboots), then open the app again and turn
   **Key Server** on. Note the TV's IP address shown there.

## 2. On a computer on the same network
```bash
npm install -g @webos-tools/cli

# register the TV (user: prisoner, port: 9922, use the IP from the Dev Mode app)
ares-setup-device --add tv --info "{'host':'<TV-IP>','port':'9922','username':'prisoner'}"

# fetch the SSH key; enter the passphrase shown in the Dev Mode app
ares-novacom --device tv --getkey

# build and install
./scripts/package.sh
ares-install --device tv dist/com.ghostbyte.weatherhome_0.1.0_all.ipk
ares-launch  --device tv com.ghostbyte.weatherhome
```

Debugging: `ares-inspect --device tv --app com.ghostbyte.weatherhome --open`
opens Chrome DevTools against the running app.

## 3. Using it
| Remote button | Action |
|---|---|
| ◀ ▶ / OK | Move through the dock / open the app |
| Red / Green / Yellow / Blue (or 1–4) | Preview rain / sunny / cloudy / thunder |
| Same colour again, or 0 | Back to live weather |
| Back | Ignored, so you stay on the home screen |
| Settings (gear) / Input buttons | Handled by the TV itself, so they work as usual on top of the launcher |

## Adding more apps
1. Install the app on the TV from the LG Content Store as usual.
2. Add a line for it to `dock` in `app/js/config.js` (label, icon, id). If you don't know
   the app id, give a `match` with part of its name and the launcher finds it.
3. Rebuild and reinstall (`./scripts/package.sh`, then `ares-install`).

## If root becomes available later
If a future root method works on this firmware, the same IPK installs through
Homebrew Channel. With root, a startup script in `/var/lib/webosbrew/init.d/` can
launch Weather Home at boot, and a remote-remapping homebrew app can point the
Home button at `com.ghostbyte.weatherhome`. Keep automatic firmware updates off
in the meantime, since updates close root holes.
