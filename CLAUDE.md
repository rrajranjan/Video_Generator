# Instructions for Claude: turn the user's storyline into a sketch-style video

The user gives you a storyline (and maybe brand colours, a contact line, a length). You produce an MP4 with a
narrated, hand-drawn explainer. The files `script/story.json` and `src/storyScenes.tsx` currently hold a made-up
bakery example: **replace them completely**, do not keep any of it.

## 1. Ask once, briefly, if missing
Audience, the story or the points to cover, target length (default 4 to 5 minutes, about 140 words per minute,
so about 600 to 700 words), brand colours or website, call to action or contact email, and voice
(free macOS voice for a draft, ElevenLabs for the final). Do not ask what you can decide yourself.

## 2. Write the story (`script/story.json`)
- JSON array of `{ "id": "s1", "text": "..." }`, ids in order `s1..sN`, one scene per entry, 8 to 40 seconds of speech each.
- Tell a story, not a feature list: a hook with a character and a problem, who the company is, the product as the answer,
  the features as short scenes, what is coming next, a call to action with the contact line.
- Write for the ear: short sentences, contractions, a little humour. Spell names the way they should sound
  (for example "breeze guard" for "breezGuard"). Digits and symbols may be misread, so say "info at example dot com".
- Truthfulness: claim only what the user says is real. Label roadmap items "coming next". Label invented numbers "(sample data)".
  Quote statistics only with a source the user gave you.
- If the user gave a website, read it for tone, colours and facts. Do not put office addresses or personal data in the video unless asked.

## 3. Voice-over
- `npm run audio` makes a free draft (macOS `say`, works only on macOS). `npm run audio:eleven` uses ElevenLabs.
- ElevenLabs needs `ELEVENLABS_API_KEY` and `ELEVEN_VOICE_ID` in `.env.local` (copy `.env.local.example`). The user creates that file
  themselves. **Never ask the user to paste a key in chat, never print, log, commit or echo a key, never type it anywhere for them.**
  The free ElevenLabs plan cannot use Voice Library voices through the API, only the user's own and premade voices.
- `ONLY=s3,s7 npm run audio:eleven` re-records just those scenes and keeps the rest of `src/timing2.json`.
- Audio runs write `public/audio2/*.wav` (git-ignored) and `src/timing2.json` (committed). Each scene lasts its audio length plus 0.8 s.

Background music: `public/music/bg.wav` loops under the voice at `MUSIC_VOLUME` (`src/StoryVideo.tsx`, default 0.1, 0 = off).
To change the mood edit `scripts/make-music.py` (tempo, chords) and run it, or use the user's own licensed track. Keep it quiet so the voice stays clear.

## 4. Draw the scenes (`src/storyScenes.tsx`)
Export `S1..SN` (same count and order as story.json) and `SCENES = [S1, ..., SN]`. Canvas is 1920x1080, floor line at y=930.
Every scene is `<Sketch>...</Sketch>` containing SVG parts from `src/sketch.tsx`:

| Part | Use |
|---|---|
| `Txt` | hand-written text (`font={MARKER}` for headlines), `\n` for line breaks |
| `Pop` | springs a group in at a beat; wrap any custom SVG (`<path>`, `<rect>`) in it |
| `Stroke`, `Underline` | draw-on lines |
| `Person`, `Guard`, `Thief` | characters (moods, poses, hair, walk); `Guard` is a friendly doorman |
| `Door` | door with plaque text via `label` |
| `Bubble` | speech bubble |
| icons | `Check`, `Cross`, `Shield`, `Phone`, `Lock`, `Fingerprint`, `Envelope`, `Clock`, `Robot`, `Sun` |
| helpers | `rr` rounded rectangle path, `circ`, `arc`, `K` palette, `useAt` |

- Time beats with `const at = useAt(); ... at={at(0.3)}` (0.3 = 30% into the scene), so drawings land with the words.
  Spread beats across the whole scene, following the narration order.
- Need a new object (a shop, a laptop, a chart, a truck)? Draw it as SVG paths inside `Pop`, stroke `K.ink`, width 5 to 7, flat fills.
  Add reusable ones to `sketch.tsx`.
- Brand colours: edit `K` at the top of `sketch.tsx` (`navy` is the main brand colour, `sun` the accent). Keep the paper background light.
- Keep text at 44px or larger, at most about 40 characters per line at 60px, and never put text over characters or icons.
- Do not make the drawing wobble: the rough filter uses a fixed seed on purpose (a changing seed or idle bobbing reads as shaking).
- Do not rename `Story` in `Root.tsx` unless you also change the `render` script.

## 5. Check before the long render
1. `npx tsc --noEmit` must pass.
2. For each scene render a still near its end and one near the middle and **look at it**:
   `npx remotion still Story out/check.png --frame=N`. Scene k starts at the sum of the earlier `ceil((seconds+0.8)*30)` frames.
   Fix overlaps, text running off the screen and empty areas. Render stills one at a time, not in parallel.
3. Only then `npm run render` (about 40 minutes per 5 minutes of video; it is slow because every frame is filtered). Run it in the background
   and tell the user how long it will take. Output: `out/video.mp4`.
4. Verify the file with `afinfo out/video.mp4` (duration, audio track) before saying it is done.

## Rules
- Do not commit or push unless the user asks. Never commit `.env.local`, `out/`, or audio.
- Remotion needs a company licence for larger companies (free up to 3 people): mention it once when relevant.
