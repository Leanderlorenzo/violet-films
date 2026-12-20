> **Not the final film.** The final one is in [FINAL-FILM](../../../FINAL-FILM/).

# Cut 10

This cut runs 81.5 seconds, with 1,956 frames at 24 fps. The first frame is zero. Each timecode ends with a frame number.

## Review

Open `film-page.html` with `delivery/film.mp4` beside it in the delivery folder. Choose a scene to play it with sound, or select one of the 112 drawings to pause at its frame. Use the arrow keys or frame buttons to step through a cut. The speed button toggles between normal and half speed.

## Edit points

| Frame | Timecode | File in animation | Action |
| --- | --- | --- | --- |
| 321 | 00:13:09 | act1.js | The center of the stem is at the center of the screen. |
| 354–357 | 00:14:18 | act1.js, act2.js | Last close drawing, cut to the extreme wide at 355, first bounce at 357. |
| 804–929 | 00:33:12 | act2.js, act3.js, rocketeer.js | Banks, rider counterbalance and travel across the frame. |
| 930 | 00:38:18 | act3.js | Cut to a fixed wide. The last violet anchors the line at 950. |
| 997 | 00:41:13 | act3.js | The line snaps, the rocket recoils and the rider leaves. Cut to flight at 1003. |
| 1032 | 00:43:00 | act3.js | First impact. The phone slips out of his hand and tumbles up. |
| 1194–1241 | 00:49:18 | act3.js | He jumps back into the drawings. Closer framing at 1222 shows his grip. |
| 1242–1244 | 00:51:18 | act3.js | Two smears lead into the stretched wall at 1244. The wall springs back at 1308. |
| 1429 | 00:59:13 | act4.js | The second figure takes the phone from the floor. |
| 1656–1741 | 01:09:00 | act4.js | The figures brace on either side. The phone spirals into the knot and bursts free. |
| 1824–1955 | 01:16:00 | act4.js | The pen writes the headline, then the address. The figure flicks the line, hops and nods back at the violet. |

## Sound

`mix10.wav` is the complete stereo mix. `score10.wav` is the music on its own. `effects10.wav` is the isolated effects track. All three start at frame zero. The music is independently normalized. The complete mix includes stereo compression.

The piano, guitar, muted bass and percussion use the installed Logic sound library in `/Library/Application Support/Logic`. The archive includes the rendered audio. Regenerating the instruments from the notes in `sound/score.mjs` requires that library.

```sh
node sound/score.mjs mix10.wav score10.wav effects10.wav
```

## Render

Use Node 22, FFmpeg and Chrome. Set `CHROME_PATH` if Chrome is installed outside the standard macOS Applications folder. Run these commands from the unzipped project folder. The included mix lets you render without the instrument library.

```sh
mkdir -p delivery
node tools/animation-render.mjs delivery/film.mp4 --crf 17 --sound mix10.wav
node tools/animation-film-page.mjs
```

To check the action before rendering the entire film, generate a sheet of key frames.

```sh
node tools/animation-cut.mjs film 321,354,355,357,360,930,996,997,1003,1031,1032,1241-1244,1429,1726,1739,1741,1925 review.jpg --cols 4 --scale .25
```
