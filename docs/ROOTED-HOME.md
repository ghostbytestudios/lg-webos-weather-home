# Making Weather Home the real home screen (rooted TV)

This is what we did to turn Weather Home into the TV's actual home screen once
the TV was rooted. Tested on an LG UA7050 series TV, webOS 25 (10.3.x).

End result:
- Weather Home opens by itself after the TV boots.
- The remote's **Home** button opens Weather Home directly, with no flash of LG's home.
- **Settings** and **Input** buttons still work as normal.

All commands run in a root shell on the TV (SSH or telnet from Homebrew Channel,
for example with PuTTY). The ready-made files are in [`tv/`](../tv).

## 1. Root and Homebrew Channel
1. Root the TV (we used SlopBro, see <https://cani.rootmy.tv>). Turn **automatic
   firmware updates off**, since updates close root holes.
2. Homebrew Channel installs as part of rooting. In its Settings check that
   **Root status** says ok, and turn on **SSH server**.
3. Do a full cold reboot (unplug for 30 s) and confirm root is still ok.

## 2. Install Weather Home
Build the IPK (`./scripts/package.sh`), copy it to the TV, then:
```sh
luna-send-pub -i 'luna://com.webos.appInstallService/dev/install' '{"id":"com.ares.defaultName","ipkUrl":"/tmp/com.ghostbyte.weatherhome_0.4.0_all.ipk","subscribe":true}'
```
Wait for `"state":"installed"`, then press Ctrl+C. Installing through Developer
Mode with `ares-install` (see [INSTALL.md](INSTALL.md)) also works.

## 3. Open it at boot
Homebrew Channel runs every script in `/var/lib/webosbrew/init.d/` at boot.
Copy [`tv/90weatherhome`](../tv/90weatherhome) there:
```sh
cp 90weatherhome /var/lib/webosbrew/init.d/90weatherhome
chmod 755 /var/lib/webosbrew/init.d/90weatherhome
```
Test without rebooting: `sh /var/lib/webosbrew/init.d/90weatherhome` (opens after 25 s).

## 4. Point the Home button at Weather Home
Install **LG Input Hook** (`org.webosbrew.inputhook`) from Homebrew Channel. Its
on-screen page isn't needed; it reads its settings from a file.

On LG remotes the Home button sends id **773**. Write the binding and start the hook:
```sh
echo '{"773":{"action":"launch","id":"com.ghostbyte.weatherhome"}}' > /home/root/.config/lginputhook/keybinds.json
luna-send -n 1 'luna://org.webosbrew.inputhook.service/autostart' '{}'
ls /tmp | grep lginput
```
The last line should list `lginput-hook-*.log` files, which means the hook is
attached. The `autostart` call also makes Input Hook start at every boot.

If Home still opens LG's home, press Home and run `cat /tmp/lginput-hook-*.log`.
The number after `id =>` is what your remote sends. Use it instead of 773.

## 5. Backup: reopen Weather Home if LG's home appears
[`tv/91homewatch`](../tv/91homewatch) watches the foreground app and reopens
Weather Home whenever LG's home (`com.webos.app.home`) comes up, for example if
Input Hook isn't running. LG's home flashes briefly in that case.
It leaves LG's home alone when you arrive there from Weather Home, which is how the
dock's **TV Home** button gets you out to the stock home screen.
```sh
cp 91homewatch /var/lib/webosbrew/init.d/91homewatch
chmod 755 /var/lib/webosbrew/init.d/91homewatch
sh /var/lib/webosbrew/init.d/91homewatch
```

## 6. Tidy up
- Turn **Telnet** off in Homebrew Channel settings (it has no password). Keep SSH.
- Keep automatic firmware updates off.

## Undo
| To undo | Run |
|---|---|
| Home button mapping | `echo '{}' > /home/root/.config/lginputhook/keybinds.json` |
| Boot launch | `rm /var/lib/webosbrew/init.d/90weatherhome` |
| Home watcher | `rm /var/lib/webosbrew/init.d/91homewatch`, then restart the TV |
| Weather Home itself | Remove it from the app list like any app |

## Useful facts
- LG's stock home app id: `com.webos.app.home`.
- See which app is in front (live, Ctrl+C to stop):
  `luna-send -i 'luna://com.webos.applicationManager/getForegroundAppInfo' '{"subscribe":true}'`
- Open Weather Home by hand:
  `luna-send-pub -n 1 'luna://com.webos.applicationManager/launch' '{"id":"com.ghostbyte.weatherhome"}'`
