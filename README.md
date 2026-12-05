# Skating — 3D

A static, browser-based 3D skateboarding prototype powered by Three.js. No build step is needed.

## Publish with GitHub Pages

1. Upload every file and folder in this project to the root of a GitHub repository.
2. Use `main` as the default branch.
3. In **Settings → Pages**, choose **GitHub Actions** as the source.
4. Push to `main`. The included workflow deploys the static site.

## Add to iPad Home Screen

Open the deployed HTTPS URL in Safari → Share → Add to Home Screen. The manifest sets the app name to **Skating** and requests standalone display.

## Controls

- Hold PUSH to accelerate.
- Hold BRAKE to slow down.
- Hold left/right to carve.
- Tap OLLIE to jump and score.
- Pause button or Escape to pause.
- Keyboard: W/↑ push, S/↓ brake, A/D steer, Space ollie.

## Technical notes

- Real-time 3D scene, perspective camera, lighting, shadows, geometry, and a procedural skater model.
- Three.js is loaded from jsDelivr, so the first launch needs an internet connection. The service worker caches local app files; the Three.js CDN module itself may still need network access after cache eviction.
- iPad Safari supports WebGL. Performance varies by device; the renderer caps pixel ratio to help performance.
- This is an original prototype and is not affiliated with EA or the Skate franchise.
