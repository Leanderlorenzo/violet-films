> **Not the final film.** The final one is in [FINAL-FILM](../../../FINAL-FILM/).

# Cut 09

An 81.5-second film at 24 fps. The first picture is frame zero. The last is 1955.

## Review

Open `film-page.html` with the `delivery` folder beside it. The player reads `delivery/film.mp4`. Scene names start playback with sound. Select a drawing to pause there, then use the frame arrows or half speed. The last two digits on each timecode count frames.

## Edit points

| Frames | File | Action |
| --- | --- | --- |
| 0–35, 345–359 | `animation/act1.js` | Phone aligned with the head. The flower launches and the camera follows him into the wide view. |
| 768–899 | `animation/act2.js` | The path in `hipF` sets the pitch of the rocket. The cable follows a delayed sample of that path. `scenery` grows the violets. |
| 930–1031 | `animation/act3.js` | The anchor stops at 950, the rocket catches at 988 and the line snaps at 992. The close shot begins at 1008. |
| 1188–1343 | `animation/act3.js` | `sqW` compresses the landscape. He turns, lifts a knee, pushes off at 1242 and hits at 1248. `reach` sets the limb lengths until the wall springs back. |
| 1381–1436, 1656–1955 | `animation/act4.js` | The phone lands on the floor and he picks it up. Two figures brace against the swelling knot. The phone bursts free at 1740, crests at 1772 and falls into the wide shot. |
| All | `tools/animation-film-page.mjs` | Captions and 101 stills from the finished film. |

## Sound

The source archive includes `mix9.wav` for rendering the film and `effects9.wav` for changing the music. The standalone music track and effects track start at frame zero and run the length of the picture. The music track is independently normalized and the final mix has stereo compression.

The new score in `sound/score.mjs` uses picture numbers for timing. `sound/instruments9.mjs` reads the Steinway piano, acoustic guitar, SoCal kit, sticks and muted bass from the installed Logic sound library in `/Library/Application Support/Logic`. The sample recordings stay on this Mac. With the same library installed you can regenerate the mix and both tracks.

```sh
node sound/score.mjs mix9.wav score9.wav effects9.wav
```

## Render

Use Node 22, FFmpeg and Chrome. Set `CHROME_PATH` if the browser lives outside the standard macOS Applications folder. The included mix is sufficient for the following commands.

```sh
mkdir -p delivery
node tools/animation-render.mjs delivery/film.mp4 --crf 17 --sound mix9.wav
node tools/animation-film-page.mjs
```

To review a few frames before rendering the film, run the contact sheet tool.

```sh
node tools/animation-cut.mjs film 0,352,359,844,950,988,992,997,1013,1230,1244,1305,1429,1733,1955 review.jpg --cols 3 --scale .3
```
