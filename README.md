# AR Prototype phases

A small **Zappar + Three.js** prototype that uses **instant world tracking**: the device camera fills the background, a **glTF Avocado** (Draco-compressed) floats in front of you as a preview, and when you tap **“Tap here to place the object”** the anchor locks so the model stays fixed in the room while you move around.

---

## Requirements

- [Node.js](https://nodejs.org/) (LTS recommended)
- A browser with WebGL and camera access (mobile Safari or Chrome works well for AR-style testing)

---

## Run in development

From this project folder:

```bash
npm install
npm run dev
```

Wait until the terminal prints **“compiled successfully”** and the dev server URLs.

If you **renamed or moved** this folder, stop the dev server (Ctrl+C), run **`rm -rf node_modules/.cache`**, then start **`npm run dev` again from the new path**. Old processes still point at the previous directory and will throw “could not load favicon” / “Can't resolve ./src/index.ts”.

---

## URL, port, and SSL

- **Port:** Webpack dev server uses **8080** by default (not 3000).
- **On your computer:** open **`https://localhost:8080`** — look for the line labeled **Loopback** in the terminal.
- **HTTPS:** the dev server uses HTTPS so camera access works reliably, including when you open the app from your phone using your machine’s LAN address.

**Certificate warning:** the first time you open the site, the browser may show a warning because the certificate is **self-signed** (generated locally for development only). Choose **Advanced** → **Proceed to localhost** (or the equivalent on your OS/browser). This is expected and safe for local testing only.

---

## Test on a phone

1. Keep `npm run dev` running on your computer.
2. Connect your phone to the **same Wi‑Fi** as the computer.
3. In the terminal, find **“On Your Network (IPv4)”** — it looks like `https://192.168.x.x:8080/`.
4. On the phone, open that **HTTPS** URL in the browser.
5. Accept the **certificate warning** for that IP if prompted (same self-signed situation as on desktop).
6. Allow **camera** access when asked, then use **“Tap here to place the object”** to lock the model in space.

---

## 3D model (Avocado)

The app loads **`/avocado/Avocado.gltf`**, with **`Avocado.bin`**, **`Avocado_baseColor.png`**, **`Avocado_roughnessMetallic.png`**, and **`Avocado_normal.png`** in the same folder. Source files live in **`src/assets/models/avocado/`** and are copied to **`dist/avocado/`** on build (see `copy-webpack-plugin` in `webpack.config.js`).

The mesh uses **KHR_draco_mesh_compression**; the browser fetches Google’s **Draco decoder** WASM from `gstatic` the first time (internet required for that step unless you self-host decoders).

To use your own export: replace those files in **`src/assets/models/avocado/`** and keep the same relative `uri` paths inside your **`Avocado.gltf`** (or change `AVOCADO_GLTF_PATH` / filenames in `src/content/loadAvocadoAnchor.ts`).

---

## Known issues — Prototype 1

### Model shrinks and disappears after going out of frame

**Observed behaviour:** After placement, if you move the camera so the model goes out of frame and then pan back, the model appears slightly smaller. Repeating this several times causes the model to keep shrinking until it effectively vanishes.

**Root cause:** Zappar's `InstantWorldTracker` uses a pure camera-pose-based anchor — there is no surface detection or depth understanding (unlike ARKit, which scans the room first to lock objects to real surfaces). When the model goes off-screen, Zappar's tracking confidence drops. Each time tracking is re-established, the anchor pose accumulates small positional drift corrections, moving the anchor slightly further away from the camera in world space. This is not a scale change — the model's `scale` property is unchanged — but the effective on-screen size shrinks because the object has drifted further along the Z axis with each tracking loss/recovery cycle.

**Additional contributing factor:** The bounding-box scale calculation in `loadAvocadoAnchor.ts` is run before the model is added to `trackerGroup`, so the scale is computed without the tracker group's world transform factored in. This makes the initial sizing slightly inconsistent with the scene graph, which can compound the drift effect.

**Status:** Known limitation of this prototype. To be addressed in a future phase.

---

## Credits

Built with **[Zappar](https://www.zappar.com/)** (`@zappar/zappar-threejs`) and [Three.js](https://threejs.org/). SDK, samples, and documentation: [zappar.com](https://www.zappar.com/).
