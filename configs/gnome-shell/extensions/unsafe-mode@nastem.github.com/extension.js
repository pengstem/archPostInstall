// Turns on GNOME Shell's unsafe mode, which lets any process in the session
// call org.gnome.Shell.Eval and the Screenshot interface without an
// allowlist. Without session-modes the extension only runs in the 'user'
// mode, so Shell disables it, and unsafe mode with it, while the screen is
// locked.
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

export default class UnsafeModeExtension extends Extension {
    enable() {
        global.context.unsafe_mode = true;
    }

    disable() {
        global.context.unsafe_mode = false;
    }
}
