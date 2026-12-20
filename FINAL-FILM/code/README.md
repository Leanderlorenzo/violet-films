# The code of the final film

Every picture is drawn and every sound is made by this code. No image, video, voice or music models.

Needs a Mac with [Node.js](https://nodejs.org) 22 or newer, Google Chrome and FFmpeg. No packages to install.

```sh
npm run serve
```

Then open [the film, drawn live](http://127.0.0.1:4470/animation/film.html) (silent), or [one picture of it](http://127.0.0.1:4470/animation/film.html?still=1282).

To make the whole film with its sound:

```sh
mkdir -p delivery
node sound/score.mjs delivery/final-film.wav
node tools/animation-render.mjs delivery/film.mp4 --crf 17 --sound delivery/final-film.wav
```

## What is where

- `animation/film.js`: the list of shots and how long each one is
- `animation/act1.js` to `act4.js`: the four parts of the film, poses, paths and cameras
- `animation/engine/`: the pens and paints, the body, the things he builds
- `animation/kit.js`, `rocketeer.js`, `chat.js`, `side.js`: poses, the rocket ride, his talking, the second world
- `sound/score.mjs`: the music and all noises, timed to the picture numbers. Some noises are taken from the sound effects that come with iMovie, so it needs iMovie on the Mac
- `tools/`: render the film, or a sheet of single pictures: `node tools/animation-cut.mjs film 349-357 sheet.jpg --cols 3 --scale .3`

The font in `storyboard/fonts/` is Space Grotesk, under the SIL Open Font License.
