// Usage: npm run audio                 -> macOS "say" voice (free draft)
//        npm run audio:eleven          -> ElevenLabs (needs ELEVENLABS_API_KEY + ELEVEN_VOICE_ID in .env.local)
//        ONLY=s2,s15 npm run audio:eleven -> regenerate just those scenes (saves credits)
import {existsSync, readFileSync, writeFileSync, mkdirSync, unlinkSync} from 'node:fs';
import {execFileSync} from 'node:child_process';

// Optional: .env.local with ELEVENLABS_API_KEY=... and ELEVEN_VOICE_ID=... (never printed)
if (existsSync('.env.local')) {
  for (const l of readFileSync('.env.local', 'utf8').split('\n')) {
    const m = /^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/.exec(l);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}
const scenes = JSON.parse(readFileSync('script/story.json', 'utf8'));
const out = 'public/audio2';
mkdirSync(out, {recursive: true});
const eleven = process.env.VOICE === 'eleven';
const key = process.env.ELEVENLABS_API_KEY;
if (eleven && (!key || !process.env.ELEVEN_VOICE_ID)) {
  console.error('Set ELEVENLABS_API_KEY and ELEVEN_VOICE_ID first.');
  process.exit(1);
}
// ONLY=s15,s2 regenerates just those scenes (saves ElevenLabs credits); other timings are kept.
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const timingFile = 'src/timing2.json';
const timing = only && existsSync(timingFile) ? JSON.parse(readFileSync(timingFile, 'utf8')) : {};
for (const s of scenes) {
  if (only && !only.includes(s.id)) continue;
  const wav = `${out}/${s.id}.wav`;
  if (eleven) {
    const res = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${process.env.ELEVEN_VOICE_ID}?output_format=mp3_44100_128`,
      {
        method: 'POST',
        headers: {'xi-api-key': key, 'Content-Type': 'application/json'},
        body: JSON.stringify({
          text: s.text,
          model_id: process.env.ELEVEN_MODEL || 'eleven_multilingual_v2',
          voice_settings: {stability: 0.3, similarity_boost: 0.75, style: 0.65, use_speaker_boost: true},
        }),
      },
    );
    if (!res.ok) {
      console.error(s.id, 'ElevenLabs error', res.status, (await res.text()).slice(0, 200));
      process.exit(1);
    }
    const mp3 = `${out}/${s.id}.mp3`;
    writeFileSync(mp3, Buffer.from(await res.arrayBuffer()));
    execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16@44100', mp3, wav]);
    unlinkSync(mp3);
  } else {
    const aiff = `${out}/${s.id}.aiff`;
    execFileSync('say', ['-v', 'Tara (English (India))', '-r', '175', '-o', aiff, s.text]);
    execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16@44100', aiff, wav]);
    unlinkSync(aiff);
  }
  const info = execFileSync('afinfo', [wav]).toString();
  timing[s.id] = parseFloat(/estimated duration: ([\d.]+)/.exec(info)[1]);
  console.log(s.id, timing[s.id].toFixed(1), 's');
}
writeFileSync(timingFile, JSON.stringify(timing, null, 1));
console.log('total', Object.values(timing).reduce((a, b) => a + b, 0).toFixed(0), 's');
