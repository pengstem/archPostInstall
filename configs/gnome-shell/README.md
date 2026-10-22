# GNOME Shell extensions

## shell-style@nastem.github.com

Own extension for personal GNOME Shell style tweaks. Put new shell CSS tweaks here instead of forking
an extension or editing the shell theme (both are replaced on update).

Each GNOME major release: add the new version to `shell-version` in `metadata.json`, then log out and back
in (Shell reads extension metadata only at login). No `version` key, so extensions.gnome.org never touches
it. After editing the stylesheet, reload with
`gnome-extensions disable shell-style@nastem.github.com && gnome-extensions enable shell-style@nastem.github.com`.

### Candidate window (kimpanel)

Restyles the Fcitx5 candidate window drawn by
[kimpanel@kde.org](https://extensions.gnome.org/extension/261/kimpanel/). kimpanel itself is the
unmodified extensions.gnome.org build, so it updates on its own; this extension depends only on its CSS
class names (`kimpanel-popup-boxpointer`, `kimpanel-popup-content`, `kimpanel-label`,
`kimpanel-candidate-item`) and its `kimpanel` status-area role. `manifest.tsv` links the directory.

- `stylesheet.css` (first part): frosted-glass candidate window. GNOME Shell loads the stylesheet of every enabled
  extension; each selector here carries one more class than kimpanel's own, so the result does not depend
  on load order.
- `extension.js`: hides kimpanel's top-bar indicator (the Fcitx tray icon already shows the state). It
  hides the status-area *container*, because kimpanel calls `show()` on the indicator button whenever
  input method properties change, and re-applies on `extension-state-changed` since kimpanel recreates
  the indicator when it is re-enabled.

Settings of kimpanel itself (`vertical`, `font`) live in dconf and are tracked in
`configs/dconf/shell-extensions.ini`.

### blur-my-shell popups

With blur-my-shell's popup style set to *transparent*, the stylesheet gives every blurred popup (menus,
quick settings, notification banners, dialogs, OSDs, switchers, the screenshot panel) the candidate
window's material: a 16% grey tint, a 1px 20%-white border, a soft text shadow, and 8%/20% white for
hovered/pressed menu items. The rules are prefixed with `#uiGroup.bms-popup-background-transparent`
(blur-my-shell puts its `bms-popup-*` classes on `uiGroup`), so the ID selector beats blur-my-shell's
`!important` backgrounds and the light/dark styles are left alone. Corner radii still come from
blur-my-shell's `*-corner-radius` settings. When the popup pipeline contains a Liquid Glass
(`refraction`) effect, blur-my-shell adds `bms-popup-liquid-glass` to each blurred target and the shader
draws the tint, edge refraction and rim light itself; a later rule of equal weight then drops the grey
tint and white border, which would otherwise sit on the glass as a milky film, and swaps the text shadow
for a lighter one, since the pipeline already darkens the backdrop. Quick-settings buttons get a 1px
inset rim (an `inset` box-shadow, since Orchis gives them `border: none` and split toggles are two
widgets) so each reads as its own piece of glass, as in macOS Control Center. blur-my-shell v75 added a
*preserve shell theme* switch that swaps those classes for `bms-popup-surface-*`; these rules only apply
with it off (the current setting).

The same block puts white text back on the parts Orchis draws as white cards with `!important` dark
text: quick-settings submenus (`.quick-toggle-menu`, e.g. Sound Output), expanded top-bar submenus
(`.popup-sub-menu`) and the `:checked` item that opens them. blur-my-shell removes the white card but
leaves the text color alone. The hover/pressed rule (8%/20%) differs from blur-my-shell v76's own 13%/10%, and is
needed anyway because blur-my-shell's three-part selector loses to Orchis's four-part submenu and
checked-item hover rules. Keyboard selection is the
`:selected` pseudo-class, not a `.selected` class.

The last part of `stylesheet.css` also clears shell-theme backgrounds that only show once blur-my-shell makes
the outer popup transparent. Orchis gives `.modal-dialog .modal-dialog-content-box` the same solid
`#2C2C2C` as the dialog, which left an opaque block behind the text of the log-out, power-off and run
dialogs. The rules are scoped to blur-my-shell's `bms-popup-*` classes on `uiGroup`, so they do nothing
when its popup blur is off.

### Liquid Glass pipelines

The panel, dock, popups and app folders each use their own blur-my-shell pipeline
(`pipeline_liquid_glass_{panel,dock,popup,folder}`, stored in `configs/dconf/shell-extensions.ini`),
built around a Liquid Glass effect and following Apple's clear Liquid Glass. The effect's internal blur
is low (1.5 on the panel and dock, 5 for app folders, 7 for popups: at 5, black text on a white page
behind a popup stayed readable and tangled with the popup's own labels; at 10 the glass no longer looked
clear), and its tint is a faint near-black (`tint_color` 0.04/0.04/0.06) instead of the default 20%
white, which reads as a milky film. Depth comes from a thick lens edge (`falloff` 2.8, `refraction_style`
0.5 for a sharper bend at the rim), mirrored edge sampling, and two highlights: the fresnel rim on the
side lit from the upper left (`fresnel_angle` -45) and the specular glare, which the shader draws on the
opposite side. Chromatic dispersion stays low (0.08).

Apple's glass adapts to what is behind it; blur-my-shell's does not, so white text on clear glass over a
white web page was unreadable. The panel, popup and app-folder pipelines therefore run a Luminosity
effect before the glass that compresses the backdrop's value: V' = (V - 0.15) * 0.55 + 0.15, so white
drops to about 0.62 while dark backdrops barely change and colourful ones dim a little, like the dimming
layer Apple puts under its clear variant. Saturation is raised to 1.2 for some of Apple's vibrancy.
Pipeline effects run in list order, so the Luminosity effect must come first.

The panel is nearly bare glass like the macOS Tahoe menu bar: an 8px bezel at 40% strength, no specular
or dispersion, because the 22px default bezel would refract a bar that thin from top to bottom. The dock
is a centred pill (dash-to-dock `extend-height=false`) with a 1px rim from `stylesheet.css`, because the
shader scales its rim light by backdrop brightness and the pill vanished on a dark wallpaper. The rim
needs dash-to-dock's `transparency-mode='DEFAULT'`: in `FIXED` mode dash-to-dock writes
`background-color` and `border-color` as an inline style, with the alpha of `background-opacity` (0
here), and St lets inline styles beat even `!important` rules. Panel mode is avoided because there the
glass spans the screen width while blur-my-shell's backdrop only covers the icons, and the mirrored
sampling repeated that strip across the rest of the bar. The overview, lock screen and screenshot
backgrounds keep the plain `pipeline_default` blur: they are full screen, where edge refraction only
distorts the screen border. Tune the values in blur-my-shell's preferences (Pipelines page), not in the
exported file.

### Candidate window and blur-my-shell

blur-my-shell (v74+) blurs every `popup-menu`/`popup-menu-content` actor, which includes the candidate
window, and sets its `border-radius` inline from the `menu-corner-radius` setting. The stylesheet is
built around that:
- The content box radius (20px) must equal blur-my-shell's `popup/menu-corner-radius`; candidate rows use
  the concentric 13px (20 - 1px border - 6px padding).
- The width follows the content: `min-width: 0` on the boxpointer and content box overrides the shell
  theme's `.popup-menu { min-width: 10em }` (the boxpointer carries `popup-menu`).
- blur-my-shell and the Orchis shell theme both style `.popup-menu-item` with `!important`, so the
  candidate rules use `!important` and extra classes to win.
- Since v76 blur-my-shell rounds dynamic blur itself (its unified pipeline backend), so the AUR
  `gnome-rounded-blur` library that v74/v75 needed is obsolete and was removed; the `rounded-blur-found`
  key is gone with it.
- v76 also has a separate `candidate-corner-radius` (default 12). It only matches GNOME's own IBus
  `candidate-popup-*` classes; kimpanel's window carries `popup-menu-content`, so `menu-corner-radius`
  still applies to it.

## unsafe-mode@nastem.github.com

Sets `global.context.unsafe_mode = true` in `enable()` and back to `false` in `disable()`. Unsafe mode
lifts the caller allowlist on `org.gnome.Shell.Eval` and `org.gnome.Shell.Screenshot`, so scripts (and
Claude Code) can list and activate windows, take screenshots and inject input through Clutter virtual
devices (`global.stage.get_context().get_backend().get_default_seat().create_virtual_device()`; GNOME 51
no longer has `Clutter.get_default_backend()`). It also lets *any* process in the session do the same,
so keep it disabled when not needed: `gnome-extensions disable unsafe-mode@nastem.github.com`.

It also hides Shell's `channel-insecure-symbolic` top-bar icon (`QuickSettings._unsafeMode._indicator` in
`ui/panel.js`). Shell binds the icon's `visible` to `unsafe-mode` one way, so the extension hides it and
re-hides it on `notify::visible`; after `disable()` the icon follows unsafe mode again. The transient
"System was put in unsafe mode" notification from `ui/main.js` is left alone, so each login and unlock
still says that unsafe mode came on.

`metadata.json` declares no `session-modes`, which GNOME Shell treats as `['user']`
(`ui/extensionSystem.js` in 51.1), so the extension is disabled while the screen is locked and unsafe
mode is off until the session is unlocked again. Bump `shell-version` on each GNOME major release, like
shell-style.
