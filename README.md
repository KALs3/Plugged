# Plugged

> **A smart, non-intrusive audio output switcher popup for GNOME Shell on Wayland & X11.**

Automatically pops up when headphones, Bluetooth headsets, external DACs, or USB audio devices are connected, giving you an instant menu to choose your desired audio output. Automatically dismisses itself after 15 seconds, or on demand via a customizable keyboard shortcut.

---

## ✨ Features

* 🎧 **Automatic Hardware Detection:** Seamlessly detects newly connected audio devices (Bluetooth, USB, 3.5mm, HDMI/DisplayPort) via PipeWire & PulseAudio.
* ⏱️ **15-Second Auto-Dismiss:** Disappears automatically after 15 seconds if unhandled, preventing unnecessary clutter.
* ⌨️ **Quick Shortcut Toggle:** Press <kbd>Super</kbd> + <kbd>Shift</kbd> + <kbd>A</kbd> at any time to manually open or close the output switcher.
* 🌊 **Wayland-Native & Non-Intrusive:** Floating top-center card that lets background clicks pass through without stealing keyboard focus or interrupting full-screen games/videos.
* 🎯 **Active Device Indicators:** Clearly highlights your current default sound output device with icons and active states.
* 🧼 **Clean GNOME 45+ Architecture:** Built using modern ES modules with strict lifecycle cleanup—no memory leaks or orphan processes.

---

## 💻 Compatibility

Supports GNOME Shell **45, 46, 47, 48, 49, and 50+** on both **Wayland** and **X11**.

---

## 🚀 Installation

### Option 1: Manual Installation (from Source)

1. Clone this repository into your GNOME Shell extensions directory:
   ```bash
   git clone https://github.com/KALs3/Plugged.git ~/.local/share/gnome-shell/extensions/Plugged@KAl
   ```

2. Compile the GSettings schema:
   ```bash
   glib-compile-schemas ~/.local/share/gnome-shell/extensions/Plugged@KAl/schemas
   ```

3. Enable the extension:
   * **Wayland:** If this is the first time registering the extension, log out and log back in once, then run:
     ```bash
     gnome-extensions enable Plugged@KAl
     ```
   * **X11:** Restart GNOME Shell (<kbd>Alt</kbd> + <kbd>F2</kbd>, type `r`, and press <kbd>Enter</kbd>), then enable via the Extensions app or command line:
     ```bash
     gnome-extensions enable Plugged@KAl
     ```

---

## ⌨️ Customizing the Shortcut

The default shortcut is **<kbd>Super</kbd> + <kbd>Shift</kbd> + <kbd>A</kbd>**.

You can customize this keybinding at any time from your terminal without restarting:

```bash
# Example: Change to Super + Y
gsettings --schemadir ~/.local/share/gnome-shell/extensions/Plugged@KAl/schemas \
  set org.gnome.shell.extensions.plugged show-audio-switcher "['<Super>y']"

# Example: Change to Ctrl + Alt + A
gsettings --schemadir ~/.local/share/gnome-shell/extensions/Plugged@KAl/schemas \
  set org.gnome.shell.extensions.plugged show-audio-switcher "['<Ctrl><Alt>a']"
```

---

## 📦 Building and Packaging for Distribution

To create a release bundle ready for upload to [extensions.gnome.org (EGO)](https://extensions.gnome.org/upload/):

```bash
gnome-extensions pack --force --extra-source=stylesheet.css
```

This will generate `Plugged@KAl.shell-extension.zip` in your current directory.

### Submitting to extensions.gnome.org

1. Go to [extensions.gnome.org/upload](https://extensions.gnome.org/upload/).
2. Upload `Plugged@KAl.shell-extension.zip`.
3. Provide a brief description and submit for review.

---

## 🛠️ Development & Debugging

To reload changes during development on Wayland:
```bash
gnome-extensions disable Plugged@KAl && gnome-extensions enable Plugged@KAl
```

To view live GNOME Shell logs:
```bash
journalctl -f -o cat /usr/bin/gnome-shell
```

---

## 📄 License

This project is licensed under the [GNU General Public License v3.0](LICENSE).
