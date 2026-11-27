import Clutter from 'gi://Clutter';
import GLib from 'gi://GLib';
import Meta from 'gi://Meta';
import Shell from 'gi://Shell';
import St from 'gi://St';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';
import * as Volume from 'resource:///org/gnome/shell/ui/status/volume.js';
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

export default class AudioSwitcherPopupExtension extends Extension {
    enable() {
        this._control = Volume.getMixerControl();
        this._container = null;
        this._popup = null;
        this._timeoutId = null;
        this._initTimeoutId = null;

        // Keybinding to toggle the switcher popup
        this._settings = this.getSettings();
        Main.wm.addKeybinding(
            'show-audio-switcher',
            this._settings,
            Meta.KeyBindingFlags.IGNORE_AUTOREPEAT,
            Shell.ActionMode.NORMAL | Shell.ActionMode.OVERVIEW,
            () => this._togglePopup()
        );

        // Ignore device announcements during initial startup / enable
        this._initialized = false;
        this._initTimeoutId = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 2, () => {
            this._initialized = true;
            this._initTimeoutId = null;
            return GLib.SOURCE_REMOVE;
        });

        this._outputAddedId = this._control.connect('output-added', () => {
            if (!this._initialized)
                return;

            this._showPopup();
        });
    }

    _togglePopup() {
        if (this._container) {
            this._hidePopup();
        } else {
            this._showPopup();
        }
    }

    _showPopup() {
        this._hidePopup();

        const outputSlider = Main.panel.statusArea.quickSettings?._volumeOutput?._output;
        if (!outputSlider?._deviceItems || outputSlider._deviceItems.size === 0) {
            return;
        }

        const monitor = Main.layoutManager.primaryMonitor;
        if (!monitor)
            return;

        // Outer positioning bin (non-reactive so clicks outside pass through to normal windows)
        this._container = new St.Bin({
            name: 'AudioSwitcherPopupContainer',
            reactive: false,
            x_align: Clutter.ActorAlign.CENTER,
            y_align: Clutter.ActorAlign.START,
        });

        this._container.set_position(monitor.x, monitor.y + Main.panel.height + 12);
        this._container.set_size(monitor.width, monitor.height - Main.panel.height - 12);

        // The popup container
        this._popup = new St.BoxLayout({
            style_class: 'audio-popup-container',
            vertical: true,
            reactive: true,
        });

        // Header
        const header = new St.Label({
            text: 'Audio Output Switcher',
            style_class: 'audio-popup-header',
        });
        this._popup.add_child(header);

        // Device buttons
        for (const [id, menuItem] of outputSlider._deviceItems) {
            const device = this._control.lookup_output_id(id);
            if (!device)
                continue;

            const isActive = menuItem._ornament === PopupMenu.Ornament.CHECK;

            const button = new St.Button({
                style_class: isActive
                    ? 'audio-popup-button audio-popup-button-active'
                    : 'audio-popup-button',
                can_focus: true,
                x_expand: true,
            });

            const buttonBox = new St.BoxLayout({
                style_class: 'audio-popup-device-box',
                x_align: Clutter.ActorAlign.START,
                y_align: Clutter.ActorAlign.CENTER,
            });

            // Device icon
            const gicon = device.get_gicon?.();
            if (gicon) {
                const icon = new St.Icon({
                    gicon: gicon,
                    style_class: 'audio-popup-device-icon',
                    icon_size: 18,
                });
                buttonBox.add_child(icon);
            }

            // Device name
            const displayName = device.origin
                ? `${device.description} (${device.origin})`
                : device.description;

            const label = new St.Label({
                text: displayName + (isActive ? ' ✓' : ''),
                style_class: 'audio-popup-device-label',
                y_align: Clutter.ActorAlign.CENTER,
            });
            buttonBox.add_child(label);

            button.set_child(buttonBox);

            // Switch output on click
            button.connect('clicked', () => {
                this._control.change_output(device);
                this._hidePopup();
            });

            this._popup.add_child(button);
        }

        // Dismiss button
        const dismissButton = new St.Button({
            label: 'Dismiss',
            style_class: 'audio-popup-button audio-popup-dismiss-button',
            can_focus: true,
            x_expand: true,
        });
        dismissButton.connect('clicked', () => this._hidePopup());
        this._popup.add_child(dismissButton);

        this._container.set_child(this._popup);
        Main.layoutManager.uiGroup.add_child(this._container);

        // 15-second auto-dismiss window
        this._timeoutId = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 15, () => {
            this._timeoutId = null;
            this._hidePopup();
            return GLib.SOURCE_REMOVE;
        });
    }

    _hidePopup() {
        if (this._timeoutId) {
            GLib.source_remove(this._timeoutId);
            this._timeoutId = null;
        }

        if (this._container) {
            this._container.destroy();
            this._container = null;
            this._popup = null;
        }
    }

    disable() {
        this._hidePopup();

        // Unbind shortcut
        Main.wm.removeKeybinding('show-audio-switcher');
        this._settings = null;

        if (this._initTimeoutId) {
            GLib.source_remove(this._initTimeoutId);
            this._initTimeoutId = null;
        }

        if (this._outputAddedId && this._control) {
            this._control.disconnect(this._outputAddedId);
            this._outputAddedId = null;
        }

        this._control = null;
    }
}
