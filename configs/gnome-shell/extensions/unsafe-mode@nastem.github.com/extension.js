// Turns on GNOME Shell's unsafe mode, which lets any process in the session
// call org.gnome.Shell.Eval and the Screenshot interface without an
// allowlist. Without session-modes the extension only runs in the 'user'
// mode, so Shell disables it, and unsafe mode with it, while the screen is
// locked. Also hides the top-bar icon Shell shows while unsafe mode is on.
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

export default class UnsafeModeExtension extends Extension {
    enable() {
        // QuickSettings._unsafeMode (ui/panel.js) binds its icon's visible
        // property to unsafe-mode one way, so hiding the icon sticks until the
        // binding fires again; re-hide it whenever that happens.
        this._icon = Main.panel.statusArea.quickSettings._unsafeMode?._indicator;
        this._visibleId = this._icon?.connect('notify::visible', () => this._icon.hide());
        global.context.unsafe_mode = true;
        this._icon?.hide();
    }

    disable() {
        global.context.unsafe_mode = false;
        if (this._visibleId)
            this._icon.disconnect(this._visibleId);
        this._icon = null;
        this._visibleId = null;
    }
}
