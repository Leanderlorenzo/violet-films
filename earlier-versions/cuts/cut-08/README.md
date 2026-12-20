> **Not the final film.** The final one is in [FINAL-FILM](../../../FINAL-FILM/).

# Cut 08

The 81.5-second film runs at 24 fps. The 20 shots contain 1,956 frames. All frame numbers in the source start at zero.

## Watch and inspect

Keep `film-page.html` next to the `delivery` folder containing `film.mp4`. Open the HTML file locally. A scene name starts playback. A drawing pauses the film at its timecode, so you can step one frame at a time. The final two digits in a timecode count frames.

## Edit

- `animation/act1.js` sets the wide opening and the first impact.
- `animation/act2.js` contains the catapult path in `hipF`, camera movement in `camF`, and the passing drawings in `scenery`. Horizontal travel stays above 115 drawing units per frame after release. The engine lights at frame 786.
- `animation/act3.js` sets the fixed pin at frame 980 and the recoil at 994. The rider retains 148 drawing units of forward travel per frame. The throw starts with a close shot at 1208, cuts to full extension at 1242 and hits the wall at 1248.
- `animation/act4.js` lands the phone on the floor at 1381 and brings the hand to it at 1429. The grip and lift share a wrist position.
- `sound/score.mjs` contains the cue handlers followed by the score. The ink and plunger instruments come from the More Legs sessions. The violin, bass, keys and bandoneon come from Takes Two. The tune and arrangement are new. All sounds are generated in code.
- `tools/animation-film-page.mjs` contains the board frame numbers and captions.

## Render a fresh copy

Run from the source folder with Node 22, FFmpeg with libx264, and Chrome. On systems outside macOS, set `CHROME_PATH` to the browser executable. The source archive omits the already delivered video. The commands below build it.

```sh
mkdir -p delivery
node sound/score.mjs mix.wav score.wav
node tools/animation-render.mjs delivery/film.mp4 --crf 17 --sound mix.wav
node tools/animation-film-page.mjs
```

To check selected frames from the editable animation, run the following command.

```sh
node tools/animation-cut.mjs film 980,990,994,998,1004,1008,1240,1244,1429 review.jpg --cols 3 --scale .3
```

The live drawing can also run silently through `node tools/serve.mjs 4470` at `http://127.0.0.1:4470/animation/film.html`. For real-time playback with sound, use the encoded film.
