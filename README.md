# claude_video_generator

Give [Claude Code](https://claude.com/claude-code) your storyline and get back a lively, hand-drawn explainer video
(MP4, 1080p, 4 to 5 minutes) with a narrated voice-over. Built on [Remotion](https://www.remotion.dev) (React video),
SVG sketch scenes and text-to-speech. The repo ships with a small made-up example (a bakery supplier) so you can see it work.

## The idea

```
you: "Make a 4 minute video about <your product>. Audience: ..., key points: ..., colours: ..., contact: ..."
 |
Claude (reads CLAUDE.md) writes   script/story.json     narration, one entry per scene
                                  src/storyScenes.tsx   one hand-drawn React scene per entry
 |  npm run audio / audio:eleven     voice-over + timings
 |  npm run render
 v
out/video.mp4
```

## Quick start

Needs Node 18.18+ or 20.9+. The free draft voice needs macOS; ElevenLabs works anywhere.

```bash
npm install
npm run audio      # free draft voice for the example story (macOS)
npm run dev        # live preview in Remotion Studio
npm run render     # out/video.mp4
```

Then open this folder in Claude Code and describe your own video. `CLAUDE.md` tells Claude how to write the story,
draw the scenes, check stills and render. You can also edit the two files by hand.

### What to tell Claude

- Who the video is for and what you want them to do afterwards.
- Your story or the main points; real facts only (it will label roadmap items "coming next" and made-up numbers "(sample data)").
- A website to take tone and colours from, or the colours themselves.
- Length (default 4 to 5 minutes) and a contact line (an email or URL).

## Better voice (ElevenLabs, optional)

1. Create an ElevenLabs account and an API key, pick a voice, copy its voice ID.
2. `cp .env.local.example .env.local` and fill in `ELEVENLABS_API_KEY` and `ELEVEN_VOICE_ID`
   (git-ignored; keep the key out of chat, code and commits).
3. `npm run audio:eleven`. Re-record some scenes only: `ONLY=s2,s4 npm run audio:eleven`.

The free plan has 10,000 credits a month (about 4,300 for a 5-minute video) and cannot use Voice Library voices through the API.

## Files

| Path | What |
|---|---|
| `script/story.json` | narration per scene (you or Claude write this) |
| `src/storyScenes.tsx` | scenes `S1..SN`, in the same order |
| `src/sketch.tsx` | drawing kit: people, door, icons, bubbles, text, hand-drawn look, colour palette `K` |
| `src/StoryVideo.tsx` | plays the scenes in order; each lasts its audio length plus 0.8 s |
| `scripts/make-audio.mjs` | narration to WAV and `src/timing2.json` |
| `scripts/make-music.py` | synthesises the royalty-free background loop `public/music/bg.wav` (needs numpy); or drop in your own track |
| `CLAUDE.md` | step-by-step instructions for Claude |

## Background music

A gentle looping track (`public/music/bg.wav`, generated, royalty-free) plays under the voice with a 2 s fade in and out.
Change `MUSIC_VOLUME` in `src/StoryVideo.tsx` (0 turns it off), regenerate with `python3 scripts/make-music.py`, or replace the file with your own licensed track.

## Notes

- Rendering is slow (about 40 minutes for 5 minutes of video) because every frame goes through a displacement filter.
- Remotion is free for individuals and teams of up to 3; larger companies need a [Remotion licence](https://www.remotion.pro).
- Check the terms of the TTS service you use. No licence file is included yet: add the one you want before publishing.
