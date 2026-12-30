# Omega Flowey MV

An [UNDERTALE](https://undertale.com/) fan music video, filmed in code. Its 47 scenes run without a break from the cold open to the credits, 10 minutes and 25.511 seconds in all. Sprites, web elements and shaders meet on one WebGL 2 stage, and any frame or clip can be exported by its time.

This branch is the English version. The Chinese one is on [`main`](https://github.com/guiguisocute/flowey-mv-source/tree/main). Both films can be downloaded from [Releases](https://github.com/guiguisocute/flowey-mv-source/releases/latest). They contain flashing lights and disturbing images.

![Six souls and the red heart between a starry sky and the water, 364.602 seconds into the film](docs/six-souls.png)

## Render this picture

You need Node.js 22.12 or newer and a Chrome that supports WebGL 2 and CanvasDrawElement. The project uses only modules built into Node.js, so there are no npm packages to install. Tested on Windows with Node.js 24 and Chrome 159.

```sh
git clone -b en https://github.com/guiguisocute/flowey-mv-source.git
cd flowey-mv-source
npm start
```

This starts a headless Chrome of its own, writes `output/frame-364.602.png` and exits. If Chrome is installed somewhere unusual, point the environment variable `PV_CHROME` to its executable.

## Find a scene, export a clip

Times are in seconds from the first frame of the film. `npm run scenes` lists when each scene starts and ends, its id and its name (the names are in Chinese). The first fight, for example, starts at 81.023 seconds.

```sh
npm run scenes
npm run still -- --time 84 --width 1920
npm run clip -- --from 83 --to 85 --width 1280 --fps 60
```

Exporting MP4 also needs FFmpeg with libx264, either in your PATH or named by `PV_FFMPEG`. Files are written to `output/`. A file with the same times is overwritten.

| Option | What it does | Default |
| --- | --- | --- |
| `--time` | The moment of a PNG | 364.602 s |
| `--from`, `--to` | Start and end of a clip, the end not included | 1 s from the beginning |
| `--width` | Width of the picture, a multiple of 32 from 256 to 7680. The height follows at 16:9 | 1280 |
| `--fps` | Frame rate, a whole number from 1 to 120 | 60 |
| `--samples` | Samples for motion blur and depth of field. 4 is enough for a preview | still 48, clip 40 |
| `--audio` | A local mix that runs in step with the film | silent |

## Bring your own sound

The repository holds every picture needed for rendering, but not the music, the sound effects or the final mix. To export a clip with sound, use a local track you have the right to use. Its second 0 must be the start of the cold open. In the film the music enters at 32.431 seconds and pauses once for 24 seconds, so a file that starts on the first beat of the song will be out of step.

```sh
npm run clip -- --from 83 --to 85 --audio media/mix.wav
```

The tool takes the same two seconds out of the track. For the whole film use `--from 0 --to 625.511`. Render a short clip first to check speed and sync.

## Read the source

- [Scene order](src/scenes/index.js) lists all sections. In each of them `build` sets up the stage, `dom` runs once per frame, and `pose` moves objects and camera for every sample of the shutter.
- [Motion and beats](src/engine/anim.js) has easing, springs and the beat grid. [The pause](src/engine/pause.js) handles the break in the music. Inside a scene, zero is the start of the song. The command line converts to film time.
- [The stage](src/engine/stage.js) and [the shaders](src/engine/shaders.js) do lens, depth of field, exposure and finishing. [The parts](src/ui/) make up characters, particles and interfaces.
- [Assets](src/assets/) holds images and dot matrices, [scene data](src/data/) holds atlas coordinates, motion paths and model parameters.
- The Chinese lines in the scenes are not left over. They are the beats that motion hangs on. The English words are laid over them by `spread`, `over` and `words` in [`src/ui/pix.js`](src/ui/pix.js).

`npm test` checks scene order, animation boundaries and export options. It needs neither Chrome nor FFmpeg.

After changing pictures or assets, run `npm run test:frames`. It renders the middle of every scene in Chrome and checks scene ids and assets without writing files.

## Credits and license

Directed by guiguisocute. **UNDERTALE** and its music are by **Toby Fox**. The film uses the remix "g a r d e n" by **DM DOKURO**.

The program code is under the [GNU GPL, version 3](LICENSE) (`GPL-3.0-only`). Third-party art, fonts, trademarks and music remain the property of their owners. See [CREDITS](CREDITS.md) for sources and the full list of names.
