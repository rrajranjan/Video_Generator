#!/usr/bin/env python3
"""Generates a royalty-free, seamlessly looping background track (public/music/bg.wav).
No samples or downloads: it synthesises a warm, upbeat acoustic-style loop. Needs numpy.
Tweak BPM / chords / the pluck pattern below, or replace public/music/bg.wav with your own track."""
import wave
import numpy as np

SR, BPM, BARS = 44100, 100, 16
beat = 60 / BPM
N = int(SR * beat * 4 * BARS)
out = np.zeros(N)
rng = np.random.default_rng(1)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def add(buf, start, sig):  # wrap around the end so the loop is seamless
    idx = (start + np.arange(len(sig))) % N
    np.add.at(buf, idx, sig)

def pluck(m, dur, amp):
    t = np.arange(int(SR * dur)) / SR
    f = hz(m)
    s = sum(a * np.sin(2 * np.pi * f * k * t) for k, a in ((1, 1), (2, .4), (3, .18), (4, .08)))
    return amp * s * np.exp(-t * 5) * np.minimum(1, t * 400)

def pad(ms, dur, amp):
    t = np.arange(int(SR * dur)) / SR
    env = np.minimum(1, t / 0.35) * np.minimum(1, (dur - t) / 0.5)
    s = sum(np.sin(2 * np.pi * hz(m) * t) + 0.3 * np.sin(2 * np.pi * hz(m) * 2.003 * t) for m in ms)
    return amp * env * s / len(ms)

def shaker(amp):
    t = np.arange(int(SR * 0.08)) / SR
    n = rng.standard_normal(len(t))
    n = np.diff(n, prepend=0)  # crude high-pass
    return amp * n * np.exp(-t * 60)

# C, G, Am, F in C major (MIDI roots, triad shapes)
prog = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (41, [60, 65, 69])]
arp = [0, 1, 2, 1, 2, 1, 2, 1]  # eighth-note pattern over chord tones
for bar in range(BARS):
    root, tri = prog[bar % 4]
    b0 = int(bar * 4 * beat * SR)
    add(out, b0, pad([root + 12] + tri, 4 * beat + 0.4, 0.10))
    for k in (0, 2):  # soft bass on beats 1 and 3
        add(out, b0 + int(k * beat * SR), pluck(root, beat * 1.8, 0.30))
    for e in range(8):
        note = tri[arp[e]] + (12 if (bar // 4) % 2 else 0)
        add(out, b0 + int(e * beat / 2 * SR), pluck(note, 0.5, 0.16))
        if e % 2:
            add(out, b0 + int(e * beat / 2 * SR), shaker(0.05))

out = out / np.max(np.abs(out)) * 0.8
pcm = (out * 32767).astype('<i2')
with wave.open('public/music/bg.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(f'wrote public/music/bg.wav, {N / SR:.1f} s loop')
