# Lights

A home lighting controller for my apartment: an Android app and a small Python server that talks to the [Shelly](https://www.shelly.com/) switches, dimmers and bulbs on my local network.

I built it because I wanted one place to control everything, with a proper "day" and "night" setup instead of juggling several vendor apps. The server runs on the LAN and does the real work, so the app stays thin and every connected client sees the same state in real time.

## Screenshots

|![Homescreen](https://github.com/user-attachments/assets/36f4cdfe-e702-4ac5-8fe7-a408815e8814)|![Devices](https://github.com/user-attachments/assets/36c63934-dc75-4ee5-a12f-038d932fa25a)|![Device settings](https://github.com/user-attachments/assets/ca5d1b72-cab2-4f85-bcbe-a6d6a4eae49b)|![Schedule screen](https://github.com/user-attachments/assets/68373a3e-f9a4-40b7-b84c-d014c8eae56f)|
|---|---|---|---|

## Features

- **Light groups.** A group is a named room or fixture with a *day* light and a *night* light, which can be different physical devices. For example, a wall switch during the day and a dimmed bulb at night.
- **Day / night mode.** Toggling the mode moves each group's state to the matching light. Night brightness is scaled globally with a single slider and capped per group.
- **Device types.** Relay switches, dimmers, color-temperature (CCT) lights and bulbs.
- **Live sync.** State changes are pushed to all clients over a WebSocket, so the app, wall switches and any HTTP triggers stay consistent.
- **Schedule.** Optionally switch back to day mode and/or turn everything off at a set time.
- **Editable setup.** Add, reorder, edit and delete groups from the app, and save the result back to the server config.
- **Auth.** The server requires a shared secret for the API and the WebSocket. The app stores it encrypted with an AES key held in the Android Keystore.

## Architecture

```
┌──────────────┐   REST + WebSocket   ┌────────────────┐   HTTP RPC   ┌────────────┐
│ Android app  │ ───────────────────> │ Python server  │ ───────────> │ Shelly     │
│ (Compose)    │ <─────────────────── │ (Sanic)        │              │ devices    │
└──────────────┘      state push      └────────────────┘              └────────────┘
```

**Server** (`server/`): async [Sanic](https://sanic.dev/) app. It keeps the group state in memory, queries devices with [httpx](https://www.python-httpx.org/) concurrently, and broadcasts changes to subscribers. Groups, schedule and credentials live in `config.json`. A background loop runs the schedule.

**App** (`app/`): Kotlin with Jetpack Compose and Material 3. A single `MainViewModel` holds UI state, Retrofit/OkHttp handles the REST calls, and a WebSocket client keeps the state live. The password is encrypted with the Android Keystore and persisted in DataStore.

## Tech stack

| Part | Technologies |
|---|---|
| Android | Kotlin, Jetpack Compose, Navigation, Retrofit, OkHttp, Gson, Coroutines |
| Server | Python 3, Sanic, httpx |
| Hardware | Shelly switches, dimmers, CCT lights and bulbs |

## Running it

### Server

```bash
cd server
pip install -r requirements.txt
python main.py
```

It listens on port `100` by default (change it at the bottom of `main.py`). Edit `config.json` to match your setup:

```jsonc
{
  "password": "choose-something",
  "shelly_user": "admin",             // login for the Shelly devices
  "shelly_password": "device-password",
  "webhook_password": "choose-another", // token used by wall switches
  "night_mode_ip": "192.168.0.203",   // device whose input reports night mode
  "schedule": { "hour": 5, "minute": 30, "all_off": false, "night_mode": false },
  "groups": [
    {
      "id": 0,
      "name": "Living Room",
      "day":   { "ip": "192.168.0.204", "type": "switch", "id": 1 },
      "night": { "ip": "192.168.0.201", "type": "bulb", "brightness": 100 }
    }
  ]
}
```

`type` is one of `switch`, `dimmer`, `cct` or `bulb`.

The REST API is under `/api`, and `/` serves static files from `server/web` if that folder exists. API requests send the Base64 encoded `password` in the `auth` header, and the WebSocket at `/api/subscribe` expects the same value as its first message. The web app sends the password only to log in, and then uses a signed `HttpOnly` cookie that expires 30 days after login and stops working when the password changes. The server creates the signing secret in `session.key` on first start. After 10 different wrong passwords or tokens within 5 minutes, an address is refused until they age out, though browsers that are already logged in keep working.

Wall switches and other HTTP triggers pass `webhook_password` in the URL instead:

```
http://<server>/api/toggle/<group id>?token=<webhook_password>
```

`/api/on` and `/api/off` work the same way.

#### As a service

The units in `server/deploy/` run the server as its own user with a sandbox, and add a timer that restarts the services when the public URL answers `503`:

```bash
sudo useradd --system --user-group --no-create-home --shell /usr/sbin/nologin lights
sudo mkdir -p /opt/lights
sudo cp -r server /opt/lights/
sudo chown -R lights:lights /opt/lights
sudo chmod 700 /opt/lights/server
sudo chmod 600 /opt/lights/server/config.json
sudo cp server/deploy/lights.service server/deploy/lights-checkup.service server/deploy/lights-checkup.timer server/deploy/shelly-updates.service server/deploy/shelly-updates.timer /etc/systemd/system/
sudo install -m 755 -o root -g root server/deploy/lights-checkup /usr/local/sbin/lights-checkup
sudo systemctl daemon-reload
sudo systemctl enable --now lights.service lights-checkup.timer shelly-updates.timer
```

`lights-checkup` runs as root, so it is installed root-owned outside `/opt/lights`. Do not run it from the app folder: the `lights` user owns that folder and could rewrite the script to get root. Edit the URL inside it for your own domain. `lights.service` only allows traffic to and from localhost and `192.168.30.0/24`; change `IPAddressAllow` if your LAN uses another range.

### Android app

Open `app/` in Android Studio, or build from the command line:

```bash
cd app
./gradlew assembleDebug
```

Requires Android 7.0+ (API 24). The server address is set as `BASE_URL` in `RestClient.kt` and `WS_URL` in `WebSocketClient.kt`; on first launch the app asks for the password. The app only connects over TLS (`https://` and `wss://`), while the server speaks plain HTTP, so put it behind a TLS-terminating reverse proxy that forwards WebSockets.

### Web app

A Svelte version of the Android app, showing all three screens side by side on wide displays. It builds into `server/web`, which the server serves from `/`:

```bash
cd web
npm ci
npm run build
```

The built files aren't committed: GitHub Actions builds `web/` on every push that changes it, and the update script below downloads that build. For development, `npm run dev` forwards `/api` to `http://localhost:100`, or to the address in `LIGHTS_SERVER`.

### Updating the server

With the repository cloned to `/opt/lights`, `update-lights` pulls, downloads the web build matching that code and restarts the service. Edit the download address in it for your own repository:

```bash
sudo install -m 755 -o root -g root /opt/lights/server/deploy/update-lights /usr/local/sbin/update-lights
sudo update-lights
```

## Project layout

```
app/      Android app (Compose UI, ViewModel, REST + WebSocket clients)
server/   Sanic server and config
web/      Web app (Svelte, Noph UI)
```

## Notes

This is a personal project, so some things are tailored to my setup (device addresses, the hardcoded server host, the webhook token in the URL, no built-in TLS). It's meant to show how it's put together, not to be a drop-in product.

## License

[TWAORPWB](LICENSE) applies.
