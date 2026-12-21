#!/usr/bin/env python3
"""Síntesis propia (numpy) de música y efectos para el episodio de la Creación + mezcla con la voz (sin tocarla)."""
import numpy as np, subprocess, wave, json, sys
SR = 44100; DUR = 61.0; N = int(SR * DUR)
rs = np.random.RandomState(7)
t_all = np.arange(N) / SR
mus = np.zeros(N); sfx = np.zeros(N)

def add(buf, x, t0):
    i = int(t0 * SR); 
    if i >= N: return
    x = x[: N - i]; buf[i:i + len(x)] += x
def env(n, atk, rel, curve=1.0):
    e = np.ones(n); a = int(atk * SR); r = int(rel * SR)
    if a > 0: e[:a] = np.linspace(0, 1, a) ** curve
    if r > 0: e[-r:] *= np.linspace(1, 0, r) ** curve
    return e
def pad(freqs, dur, amp, atk=1.5, rel=1.5, trem=0.25):
    t = np.arange(int(dur * SR)) / SR; y = 0
    for k, f in enumerate(freqs):
        for d, a in ((0, 1.0), (0.4, 0.6), (-0.5, 0.6)):
            ph = rs.rand() * 6.28
            y = y + a * np.sin(2 * np.pi * (f + d) * t + ph + 0.3 * np.sin(2 * np.pi * 0.17 * t + k))
        y = y + 0.18 * np.sin(2 * np.pi * 2 * f * t + k) + 0.08 * np.sin(2 * np.pi * 3 * f * t)
    y = y / max(1, len(freqs)) * amp * (1 + trem * np.sin(2 * np.pi * 0.11 * t))
    return y * env(len(t), atk, rel, 1.5)
def bell(f, amp, dec=2.2, dur=None):
    dur = dur or dec * 1.6; t = np.arange(int(dur * SR)) / SR
    y = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * (1.6 + 1.4 * m) / dec) for m, a in ((1, 1), (2.76, 0.35), (5.4, 0.15)))
    return y * amp * np.minimum(1, t * 400)
def pluck(f, amp, dur=1.4):
    t = np.arange(int(dur * SR)) / SR
    y = (np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 6) + 0.2 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 9)) * np.exp(-t * 3.2)
    return y * amp * np.minimum(1, t * 300)
def lp(x, w): return np.convolve(x, np.ones(w) / w, mode="same")
def whoosh(dur, amp, f0=300, f1=3200):
    n = int(dur * SR); t = np.arange(n) / SR; x = rs.randn(n)
    sw = lp(x, 14) * (np.sin(np.pi * t / dur) ** 2)
    ch = np.sin(2 * np.pi * (f0 * t + (f1 - f0) * t * t / (2 * dur))) * (np.sin(np.pi * t / dur) ** 3) * 0.25
    return (sw * 1.8 + ch) * amp
def splash(amp=0.5, dur=0.55):
    n = int(dur * SR); t = np.arange(n) / SR; x = rs.randn(n)
    hp = x - lp(x, 5); return lp(hp, 3) * np.exp(-t * 7) * amp
def chirp(t0, amp=0.05):
    n = int(0.11 * SR); t = np.arange(n) / SR; f = 2600 + 1400 * np.sin(2 * np.pi * (9 + rs.rand() * 5) * t) + rs.rand() * 600
    ph = 2 * np.pi * np.cumsum(f) / SR; return np.sin(ph) * np.sin(np.pi * t / 0.11) ** 2 * amp
def water(dur, amp):
    n = int(dur * SR); t = np.arange(n) / SR; x = lp(rs.randn(n), 40) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.35 * t + 1)) ** 1.5
    return x * amp * 6

D = {"D1": 36.7, "A1": 55, "D2": 73.4, "A2": 110, "E3": 164.8, "D3": 146.8, "F#3": 185, "A3": 220, "D4": 293.7, "A4": 440, "F#5": 740, "G2": 98, "B2": 123.5, "B3": 246.9, "G3": 196, "C#4": 277.2, "F#2": 92.5, "E4": 329.6, "C#3": 138.6}
# --- 0–9.4 vacío y principio: bordón oscuro + brillos
add(mus, pad([D["D2"], D["A2"], D["E3"]], 10.5, 0.5, 2.5, 2.0), 0); add(mus, pad([D["D1"] * 2], 10.5, 0.4, 2.0, 2.0), 0)
for t0, f in ((1.3, 1760), (2.9, 2349), (4.6, 1568), (5.1, 2093), (7.2, 1760), (8.4, 2637)): add(mus, bell(f, 0.06, 2.6), t0)
add(sfx, lp(rs.randn(int(8 * SR)), 300) * 1.2 * np.sin(np.linspace(0, np.pi, int(8 * SR))) ** 2 * 0.08, 0.3)
# --- 9.4–17 océano oscuro
add(mus, pad([D["D1"], D["A1"], D["D2"]], 8.2, 0.6, 1.5, 1.0), 9.2); add(sfx, water(8, 0.05), 9.4)
for t0 in (10.6, 11.4, 12.9, 13.6): add(mus, bell(660 + 110 * (t0 % 3), 0.035, 2.0), t0)
# riser + estallido
n = int(1.7 * SR); tt = np.arange(n) / SR; fr = 150 * np.exp(tt / 1.7 * np.log(12))
rise = (np.sin(2 * np.pi * np.cumsum(fr) / SR) * 0.35 + lp(rs.randn(n), 8) * 0.9 * (tt / 1.7)) * (tt / 1.7) ** 2
add(sfx, rise * 0.55, 15.35)
n = int(2.6 * SR); tt = np.arange(n) / SR; boom = np.sin(2 * np.pi * np.cumsum(40 + 90 * np.exp(-tt * 5)) / SR) * np.exp(-tt * 1.8)
add(sfx, boom * 1.2 + (rs.randn(n) - lp(rs.randn(n), 4)) * np.exp(-tt * 3) * 0.3, 17.0)
add(mus, pad([D["D3"], D["F#3"], D["A3"], D["D4"], D["A4"]], 6.5, 0.9, 0.35, 2.5), 17.0)
for i, f in enumerate((587, 740, 880, 1175, 1480)): add(mus, bell(f, 0.09, 3.0), 17.05 + i * 0.07)
# --- 19.2–55 progresión
prog = [("D", [D["D3"], D["F#3"], D["A3"], D["A4"] / 2 * 2]), ("G", [D["G2"] * 2, D["D3"], D["B3"]]), ("Bm", [D["B2"] * 2, D["F#3"], D["D4"]]), ("A", [D["A2"] * 2, D["E3"], D["C#4"]])]
t = 19.0; k = 0
while t < 55.0:
    ch = prog[k % 4][1]; add(mus, pad(ch, 6.4, 0.55, 1.4, 1.6), t); add(mus, pad([ch[0] / 2], 6.4, 0.4, 1.4, 1.6), t); t += 5.9; k += 1
pent = [293.7, 330, 370, 440, 494, 587, 740]
t = 26.0
while t < 50.4:
    add(mus, pluck(pent[rs.randint(0, 7)] * (1 if rs.rand() < 0.7 else 2), 0.10), t); t += 0.42 if t < 44 else 0.55
t = 50.6
while t < 54.5: add(mus, pluck(pent[rs.randint(2, 7)] * 2, 0.08), t); t += 0.36
# --- efectos por escena
SCENES = [5.74, 9.4, 19.18, 22.88, 26.0, 31.96, 35.66, 39.58, 42.44, 44.86, 48.46, 50.44, 54.62]
for s0 in SCENES: add(sfx, whoosh(0.9, 0.22), s0); add(mus, bell(1175 + 90 * (s0 % 3), 0.07, 2.0), s0 + 0.55)
for i, (a) in enumerate((19.8, 20.4, 21.1)): add(mus, bell(990 + 80 * i, 0.05, 1.8), a)
add(sfx, water(5, 0.05), 22.9); add(sfx, water(5, 0.06), 26.0)
for t0 in (26.7, 27.1, 27.5, 28.0): add(sfx, splash(0.35), t0)
for t0 in (30.4, 30.7, 31.0, 31.25): add(mus, bell(880 + (t0 % 1) * 500, 0.07, 1.4), t0 + 0.3)
for t0 in (31.5, 31.65, 31.8, 31.95, 32.1): add(mus, bell(1320 + (t0 % 1) * 500, 0.05, 1.0), t0)
add(mus, pad([D["D3"], D["A3"], D["F#3"] * 2], 2.0, 0.5, 0.6, 0), 33.0); add(mus, bell(392, 0.08, 3.0), 34.34)
for i in range(7): add(mus, bell(1760 + i * 220, 0.05, 1.2), 35.1 + i * 0.09)
for t0 in (36.3, 36.75, 37.25, 37.7, 38.1, 38.55, 39.0, 39.4):
    add(sfx, splash(0.4), t0); add(sfx, splash(0.3), t0 + 1.0)
t = 38.3
while t < 42.5: add(sfx, chirp(0, 0.05 + 0.03 * rs.rand()), t); t += 0.17 + 0.25 * rs.rand()
add(sfx, water(8, 0.04), 36.0)
for t0 in (51.0, 52.0, 53.1): add(sfx, splash(0.3), t0); add(sfx, splash(0.25), t0 + 1.0)
t = 50.8
while t < 54.5: add(sfx, chirp(0, 0.04), t); t += 0.3 + 0.4 * rs.rand()
# humanos: coro cálido + centelleos
add(mus, pad([D["D3"], D["A3"], D["D4"], D["F#5"] / 2], 6.5, 0.7, 1.2, 1.2), 45.2)
for i in range(9): add(mus, bell(1568 + i * 130, 0.06, 1.6), 45.6 + i * 0.12)
add(mus, bell(1175, 0.12, 3.0), 47.28)
# "bueno": floración
for i, f in enumerate((587, 880, 1175, 1760)): add(mus, bell(f, 0.13, 3.4), 53.3 + i * 0.06)
add(mus, pad([D["D3"], D["F#3"], D["A3"], D["D4"], D["A4"], D["F#5"]], 3.5, 0.8, 0.2, 2.0), 53.3)
# cierre
add(mus, pad([D["D2"], D["A2"], D["D3"], D["F#3"], D["A3"], D["D4"]], 6.8, 0.8, 1.5, 3.0), 55.0); add(mus, bell(2349, 0.1, 3.5), 59.92); add(mus, bell(1175, 0.12, 4.0), 59.92)

# --- voz
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "audio/voz.mp3", "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True).stdout
voice = np.frombuffer(raw, dtype=np.float32).astype(np.float64); vz = np.zeros(N); vz[: min(N, len(voice))] = voice[:N]
e = np.sqrt(lp(vz ** 2, 2200)); e = lp(e, 4000); e = e / (np.percentile(e, 98) + 1e-9)
duck = 1 - 0.4 * np.clip(e, 0, 1)
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
def fade(x): return x * env(N, 0.8, 1.6, 1.0)
m = fade(mus) * duck; s = sfx * duck
vr = rms_db(vz)
m *= 10 ** ((vr - 15 - rms_db(m)) / 20); s *= 10 ** ((vr - 17 - rms_db(s)) / 20)   # música −15 dB, efectos −17 dB bajo la voz
mix = vz + m + s
pk = np.max(np.abs(mix)); 
if pk > 0.97: mix *= 0.97 / pk
def wr(name, x):
    with wave.open(name, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
wr("audio/mezcla.wav", mix); wr("audio/solo_voz.wav", vz); wr("audio/musica_sfx.wav", (m + s) / max(1, pk / 0.97))
print("voz dB", round(vr, 1), "música", round(rms_db(m), 1), "sfx", round(rms_db(s), 1), "pico mezcla", round(pk, 2))
