"""Builds media/demo.mp4 from the timeline written by scripts/record-demo.mjs.

Layout is 1920x1080: the phone on the left, the section title on the right, subtitles under it.
Audio is the narrator, the bystander's lines, the app's own voice and the metronome, each placed
at the moment it happened in the recording. App audio is ducked under the narrator.

Usage: python scripts/make-demo.py [out.mp4]
"""
import json
import math
import subprocess
import sys
import textwrap
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
DEMO = ROOT / '.superpowers' / 'demo'
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1] != '-' else ROOT / 'media' / 'demo.mp4'
FPS = 30
W, H = 1920, 1080
SR = 48000

# The app's own palette and typeface (src/styles.css): safety-sign green on a light plate.
BG = (237, 241, 239)
TEXT = (0, 0, 0)
MUTED = (75, 84, 80)
GREEN = (0, 117, 74)
RED = (200, 16, 46)

FONT_FILE = ROOT / 'node_modules' / '@fontsource-variable' / 'atkinson-hyperlegible-next' / 'files' / 'atkinson-hyperlegible-next-latin-wght-normal.woff2'
def font(weight, size):
    f = ImageFont.truetype(str(FONT_FILE), size)
    f.set_variation_by_axes([weight])
    return f
F_LABEL = font(700, 28)
F_TITLE = font(800, 76)
F_BODY = font(400, 36)
F_SUB = font(700, 38)
F_BRAND = font(800, 110)
F_CHIP = font(700, 28)
# Big numbers in Golos (the app's Cyrillic face): its zero has no slash, which reads better at 200 px.
F_STAT = ImageFont.truetype(str(ROOT / 'node_modules' / '@fontsource-variable' / 'golos-text' / 'files' / 'golos-text-latin-wght-normal.woff2'), 200)
F_STAT.set_variation_by_axes([800])

SECTIONS = {
    'intro': None,
    'voice': ('Voice', 'Say what happened.', 'Speech recognition opens the right protocol. Every step is read aloud.'),
    'call': ('Calling', 'Hold to call.', 'Two seconds, so a stray tap never dials. Test mode keeps calls off until you turn them on.'),
    'coach': ('CPR coach', 'It counts every compression.', 'Pose detection runs on the phone. Live rate, voice hints and a 110/min metronome.'),
    'scenarios': ('Nine emergencies', 'From choking to burns.', 'Steps follow the ERC and IFRC 2025 guidelines, with timers where time matters.'),
    'practice': ('Practice', 'One minute on a pillow.', 'Average rate, time in the 100–120 range and the longest pause.'),
    'anywhere': ('Anywhere', 'Eight languages. Works offline.', 'Ambulance numbers for 231 countries. No account, no tracking, nothing uploaded.'),
    'outro': None,
}

# The intro opens on the problem, one number per narration line (sources: README).
STATS = {
    'stat1': ('350,000', 'cardiac arrests a year outside hospital in the US.', 'American Heart Association, 2025'),
    'stat2': ('41 %', 'of them get CPR before the ambulance arrives.', 'American Heart Association, 2025'),
}
SECTIONS.update({k: None for k in STATS})

# ——— timeline ———
tl = json.loads((DEMO / 'timeline.json').read_text())
frames = tl['frames']
events = sorted(tl['events'], key=lambda e: e['t'])
T0 = frames[0]['t']
END = next(e['t'] for e in events if e['type'] == 'end')
starts = [e['t'] for e in events if e['type'] == 'cutStart']
ends = [e['t'] for e in events if e['type'] == 'cutEnd']
CUTS = list(zip(starts, ends))
CUT_AT = []  # output times of each cut, for the crossfade and the "later" chip


def to_out(t):
    """Absolute ms → output seconds, or None inside a cut."""
    out = t - T0
    for a, b in CUTS:
        if t >= b:
            out -= b - a
        elif t > a:
            return None
    return out / 1000


def to_src(s):
    """Output seconds → absolute ms."""
    t = T0 + s * 1000
    for a, b in CUTS:
        if t > a:
            t += b - a
    return t


for a, _ in CUTS:
    CUT_AT.append(to_out(a))
DURATION = to_out(END)
NF = int(DURATION * FPS)

# ——— static art ———
SCALE = 980 / 1688
SW, SH = round(780 * SCALE), 980
PX, PY = 250, 50


def rounded_mask(w, h, r):
    m = Image.new('L', (w, h), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), r, fill=255)
    return m


SCREEN_MASK = rounded_mask(SW, SH, 48)
base = Image.new('RGB', (W, H), BG)
# The phone is drawn per frame (phone_layer), so the camera can push in on it.
BZ = 14
PW, PH = SW + 2 * BZ, SH + 2 * BZ
PCX = PX + SW / 2
TOP0 = PY - BZ
MASKS = {}


def phone_layer(scr, z):
    w, h = round(PW * z), round(PH * z)
    sw, sh = round(SW * z), round(SH * z)
    if (sw, sh) not in MASKS:
        if len(MASKS) > 64:
            MASKS.clear()
        MASKS[(sw, sh)] = rounded_mask(sw, sh, round(48 * z))
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(layer).rounded_rectangle((0, 0, w - 1, h - 1), round(62 * z), fill=(0, 0, 0, 255))
    layer.paste(scr.resize((sw, sh), Image.LANCZOS), (round(BZ * z), round(BZ * z)), MASKS[(sw, sh)])
    return layer


def brand_mark(size):
    """The app icon (src/ui/icons.ts brandMark): a white cross on a green sign, at `size` px."""
    k = 4  # drawn large, then scaled down for smooth edges
    s = size * k / 48
    img = Image.new('RGBA', (size * k, size * k), (0, 0, 0, 0))
    dd = ImageDraw.Draw(img)
    dd.rounded_rectangle((0, 0, size * k - 1, size * k - 1), round(10 * s), fill=GREEN)
    cross = [(20, 9.5), (28, 9.5), (28, 20), (38.5, 20), (38.5, 28), (28, 28), (28, 38.5), (20, 38.5),
             (20, 28), (9.5, 28), (9.5, 20), (20, 20)]
    dd.polygon([(x * s, y * s) for x, y in cross], fill=(255, 255, 255))
    return img.resize((size, size), Image.LANCZOS)


def wrap(draw, text, fnt, width):
    words, lines, cur = text.split(), [], ''
    for w in words:
        test = (cur + ' ' + w).strip()
        if draw.textlength(test, font=fnt) <= width:
            cur = test
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


TX = 860
TW = 900


def panel(section):
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    dd = ImageDraw.Draw(img)
    spec = SECTIONS.get(section)
    if section in ('intro', 'outro'):
        mark = brand_mark(130)
        img.alpha_composite(mark, (TX, 260))
        dd.text((TX, 410), 'Bystander', font=F_BRAND, fill=TEXT)
        sub = 'First aid that talks you through it.' if section == 'intro' else 'Learn it today. Use it when it matters.'
        dd.text((TX + 4, 550), sub, font=F_BODY, fill=MUTED)
        if section == 'outro':
            dd.text((TX + 4, 610), 'blamy11-z.github.io/bystander', font=F_SUB, fill=GREEN)
            y = 690
            for line in ('Free, works offline, open source.', 'Eight languages. Guidance from ERC and IFRC 2025.', 'Not a replacement for emergency services.'):
                dd.text((TX + 4, y), line, font=F_LABEL, fill=MUTED)
                y += 44
        return img
    if section in STATS:
        big, line, src = STATS[section]
        dd.text((TX - 6, 270), big, font=F_STAT, fill=RED)
        y = 470
        for l in wrap(dd, line, F_TITLE, TW):
            dd.text((TX - 3, y), l, font=F_TITLE, fill=TEXT)
            y += 92
        dd.text((TX, y + 24), src, font=F_LABEL, fill=MUTED)
        return img
    label, title, body = spec
    y = 250
    dd.text((TX, y), label, font=F_LABEL, fill=GREEN)
    y += 56
    for line in wrap(dd, title, F_TITLE, TW):
        dd.text((TX - 3, y), line, font=F_TITLE, fill=TEXT)
        y += 92
    y += 18
    for line in wrap(dd, body, F_BODY, 760):
        dd.text((TX, y), line, font=F_BODY, fill=MUTED)
        y += 52
    return img


PANELS = {k: panel(k) for k in SECTIONS}
sections = [(to_out(e['t']), e['id']) for e in events if e['type'] == 'section']
sections[0] = (0.0, sections[0][1])
# Split the intro: a number under each of the first two lines, then the name.
_intro = [to_out(e['t']) for e in events if e['type'] == 'narr'][:3]
sections[1:1] = [(_intro[0] + 0.15, 'stat1'), (_intro[1] - 0.1, 'stat2'), (_intro[2] - 0.1, 'intro')]
sections[0] = (0.0, 'stat1')
sections.sort(key=lambda x: x[0])

# ——— close-ups ———
ZOOMS = [(to_out(e['t']), e['ms'] / 1000, e['z'], e['x'], e['y']) for e in events if e['type'] == 'zoom' and to_out(e['t']) is not None]


def ease(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def zoom_at(s):
    """(scale, focus x, focus y in css px) of the screen close-up at output time s."""
    for a, dur, z, x, y in ZOOMS:
        if a <= s < a + dur:
            k = min(ease((s - a) / 0.5), ease((a + dur - s) / 0.5))
            return 1 + (min(z, 1.6) - 1) * k, x, y
    return 1.0, 195, 422


def section_at(s):
    cur, since = sections[0][1], 0.0
    for t, sid in sections:
        if t is not None and t <= s:
            cur, since = sid, t
    prev = None
    for t, sid in sections:
        if t is not None and t <= s and sid != cur:
            prev = sid
    return cur, since, prev


PROBE = ImageDraw.Draw(Image.new('RGB', (1, 1)))


def fits(text):
    return len(wrap(PROBE, text, F_SUB, TW)) <= 2


def chunk(text):
    """Subtitle chunks of at most two lines, split at sentences, then commas, then evenly."""
    import re
    parts = []
    for sent in re.split(r'(?<=[.!?:])\s+', text):
        if fits(sent):
            parts.append(sent)
            continue
        pieces = re.split(r'(?<=,)\s+', sent)
        if not all(fits(p) for p in pieces):
            words = sent.split()
            half = len(words) // 2
            pieces = [' '.join(words[:half]), ' '.join(words[half:])]
        parts.extend(pieces)
    out = []
    for p in parts:
        if out and fits(out[-1] + ' ' + p):
            out[-1] += ' ' + p
        else:
            out.append(p)
    return out


# ——— subtitles ———
subs = []  # (start, end, text, colour)
for e in events:
    if e['type'] not in ('narr', 'user'):
        continue
    s = to_out(e['t'])
    if s is None:
        continue
    dur = e['ms'] / 1000
    text = e['text'] if e['type'] == 'narr' else f'“{e["text"]}”'
    colour = TEXT if e['type'] == 'narr' else RED
    chunks = chunk(text)
    total = sum(len(c) for c in chunks)
    speech = max(0.5, dur - 0.45)  # edge-tts clips end with ~0.45 s of silence
    t = s
    for c in chunks:
        span = speech * len(c) / total
        subs.append((t, t + span + (0.35 if c is chunks[-1] else 0), c, colour))
        t += span

touches = []  # (down, up, x, y) output seconds, css px
down = None
for e in events:
    if e['type'] == 'down':
        down = e
    elif e['type'] == 'up' and down:
        a, b = to_out(down['t']), to_out(e['t'])
        if a is not None and b is not None:
            touches.append((a, b, down['x'], down['y']))
        down = None

# ——— frames ———
frame_t = np.array([f['t'] for f in frames])
cache = {}


def screen_at(t_abs):
    i = max(0, int(np.searchsorted(frame_t, t_abs, side='right')) - 1)
    if i not in cache:
        cache.clear()
        im = Image.open(frames[i]['file']).convert('RGB')
        cache[i] = im
    return cache[i]


STATIC = {}


def static(section):
    """Background and the section's panel, composed once."""
    if section not in STATIC:
        im = base.convert('RGBA')
        im.alpha_composite(PANELS[section])
        STATIC[section] = im.convert('RGB')
    return STATIC[section]


def paste_layer(img, layer, x, y):
    img.paste(layer, (int(x), int(y)), layer)


def draw_frame(k):
    s = k / FPS
    cur, since, prev = section_at(s)
    al = min(1.0, (s - since) / 0.35) if since > 0 else 1.0
    img = static(cur).copy() if al >= 1 or not prev else Image.blend(static(prev), static(cur), al)
    scr = screen_at(to_src(s))
    for c in CUT_AT:  # 0.25 s crossfade across a cut
        if c is not None and c - 0.125 <= s < c + 0.125:
            a = screen_at(to_src(c - 0.04))
            b = screen_at(to_src(c + 0.01))
            scr = Image.blend(a, b, (s - (c - 0.125)) / 0.25)
    z, fx, fy = zoom_at(s)
    # Push in: the phone grows and slides so the focus sits near the middle of the frame,
    # never leaving a gap above or below it, and never reaching the text on the right.
    left = PCX - (z - 1) * 60 - PW * z / 2
    top = min(TOP0, max(TOP0 + PH - PH * z, H / 2 - (BZ + fy * 2 * SCALE) * z))
    paste_layer(img, phone_layer(scr, z), left, top)
    to_frame = lambda x, y: (left + (BZ + x * 2 * SCALE) * z, top + (BZ + y * 2 * SCALE) * z)
    for a, b, x, y in touches:
        if a <= s <= b + 0.3:
            fade = 1 if s <= b else 1 - (s - b) / 0.3
            r = 26 if s <= b else 26 + (s - b) * 40
            size = int(2 * r + 8)
            layer = Image.new('RGBA', (size, size), (0, 0, 0, 0))
            ImageDraw.Draw(layer).ellipse((4, 4, size - 4, size - 4), fill=(0, 0, 0, int(45 * fade)), outline=(0, 0, 0, int(170 * fade)), width=3)
            tx, ty = to_frame(x, y)
            paste_layer(img, layer, tx - size / 2, ty - size / 2)
    for c in CUT_AT:  # "60 seconds later" chip
        if c is not None and c <= s < c + 1.8:
            al2 = min(1, (s - c) / 0.2, (c + 1.8 - s) / 0.3)
            label = '60 seconds later'
            tw = int(PROBE.textlength(label, font=F_CHIP))
            layer = Image.new('RGBA', (tw + 48, 58), (0, 0, 0, 0))
            ld = ImageDraw.Draw(layer)
            ld.rounded_rectangle((2, 2, tw + 46, 56), 27, fill=(0, 0, 0, int(235 * al2)))
            ld.text((24, 10), label, font=F_CHIP, fill=(243, 243, 243, int(255 * al2)))
            paste_layer(img, layer, left + PW * z / 2 - (tw + 48) / 2, top + (BZ + SH - 143) * z - 29)
    ov = ImageDraw.Draw(img)
    for a, b, text, colour in subs:
        if a <= s < b:
            lines = wrap(ov, text, F_SUB, TW)
            y = 1000 - 52 * len(lines)
            for line in lines:
                ov.text((TX, y), line, font=F_SUB, fill=colour)
                y += 52
    return img


if len(sys.argv) > 2 and sys.argv[2] == '--stills':
    for sec in map(float, sys.argv[3].split(',')):
        draw_frame(int(sec * FPS)).save(DEMO / f'still-{sec:05.1f}.png')
    sys.exit(0)

# ——— audio ———
def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


N = int(DURATION * SR) + SR
narr = np.zeros(N, np.float32)
other = np.zeros(N, np.float32)


def place(buf, clip, s, gain):
    i = int(s * SR)
    j = min(N, i + len(clip))
    if i < N:
        buf[i:j] += clip[: j - i] * gain


def clip_until(e, until_ms):
    clip = load(e['file'])
    keep = int((until_ms - e['t']) / 1000 * SR)
    if keep < len(clip):
        clip = clip[:keep].copy()
        fade = min(len(clip), int(0.06 * SR))
        if fade:
            clip[-fade:] *= np.linspace(1, 0, fade)
    return clip


for idx, e in enumerate(events):
    s = to_out(e['t'])
    if s is None:
        continue
    cut_start = next((a for a, b in CUTS if a > e['t']), None)
    if e['type'] in ('narr', 'user'):
        place(narr, load(e['file']), s, 1.0 if e['type'] == 'narr' else 0.9)
    elif e['type'] == 'app':
        stop = next((x['t'] for x in events[idx + 1:] if x['type'] in ('appCancel', 'app')), e['t'] + e['ms'])
        stop = min(stop, e['t'] + e['ms'])
        if cut_start is not None:
            stop = min(stop, cut_start)
        played = stop - e['t']
        if played < e['ms'] - 50 and e['ms'] > 2500 and played < 1500:
            continue  # a step skipped by a quick tap: a half-word would sound broken
        place(other, clip_until(e, stop), s, 0.8)

def make_tick(accent):
    """The same woodblock "tok" as src/audio.ts: a sine falling in pitch plus a noise tap."""
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    f0, f1 = (1150, 640) if accent else (900, 500)
    freq = np.where(t < 0.03, f0 * (f1 / f0) ** (t / 0.03), f1)
    body = np.sin(2 * np.pi * np.cumsum(freq) / SR)
    env = np.minimum(t / 0.002, 1) * np.exp(-np.maximum(t - 0.002, 0) / 0.012)
    rng = np.random.default_rng(1)
    k = int(0.012 * SR)
    tap = np.zeros(n)
    tap[:k] = rng.uniform(-1, 1, k) * (1 - np.arange(k) / k)
    spec = np.fft.rfft(tap)
    fr = np.fft.rfftfreq(n, 1 / SR)
    spec *= 1 / (1 + ((fr - 2400) / 2000) ** 2)
    tap = np.fft.irfft(spec, n)
    return (body * env + tap * 0.35).astype(np.float32)


def music_bed():
    """A quiet, warm bed: slow chords and a soft pluck, 92 bpm. Silent while the metronome
    matters (coach and practice), so the only rhythm there is 110/min."""
    t = np.arange(N) / SR
    out = np.zeros(N, np.float32)
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    beat = 60 / 92
    bar = beat * 4
    chords = [[48, 55, 64, 67], [45, 52, 60, 64], [41, 48, 57, 64], [43, 50, 59, 62]]  # C Am F G
    for i in range(int(len(t) / SR / bar) + 1):
        ch = chords[i % 4]
        s0 = i * bar
        a, b = int(s0 * SR), min(N, int((s0 + bar + 1.2) * SR))
        if a >= N:
            break
        tt = t[a:b] - s0
        env = np.minimum(1, tt / 0.8) * np.exp(-np.maximum(0, tt - bar) / 0.5)
        for m in ch:
            out[a:b] += 0.03 * env * (np.sin(2 * np.pi * hz(m) * tt) + 0.25 * np.sin(2 * np.pi * hz(m) * 2.002 * tt))
        for k in range(4):
            m = ch[[1, 2, 3, 2][k]] + 12
            a0 = s0 + k * beat
            pa, pb = int(a0 * SR), min(N, int((a0 + 0.9) * SR))
            if pa >= N:
                break
            ta = t[pa:pb] - a0
            out[pa:pb] += 0.035 * np.exp(-ta / 0.3) * np.sin(2 * np.pi * hz(m) * ta)
    gain = np.ones(N, np.float32)
    quiet = [(s, nxt) for (s, sid), (nxt, _) in zip(sections, sections[1:] + [(DURATION, None)]) if sid in ('coach', 'practice')]
    for s, e in quiet:
        gain[int(s * SR):int(e * SR)] = 0
    gain = smooth(gain, int(1.2 * SR))
    fo = int(2.5 * SR)
    end = int(DURATION * SR)
    gain[end - fo:end] *= np.linspace(1, 0, fo)
    gain[end:] = 0
    return out * gain


ticks = {False: make_tick(False), True: make_tick(True)}
for e in events:
    if e['type'] != 'tick':
        continue
    s = to_out(e['t'])
    if s is None:
        continue
    place(other, ticks[bool(e['accent'])], s, 0.14)

# Duck everything under the narrator.
def smooth(x, win):
    c = np.cumsum(np.concatenate([np.zeros(win // 2 + 1), x, np.zeros(win // 2)]))
    return (c[win:] - c[:-win])[: len(x)] / win


win = int(0.25 * SR)
env = smooth(np.abs(narr), win)
duck = smooth(np.where(env > 0.005, 0.35, 1.0), win)
app_env = smooth(np.abs(other), win)
music_duck = smooth(np.where((env > 0.005) | (app_env > 0.01), 0.4, 1.0), int(0.5 * SR))
mix = narr + other * duck + music_bed() * music_duck * 0.45
mix = mix[: int(DURATION * SR)]
mix /= max(1e-6, np.abs(mix).max()) / 0.89
wav = DEMO / 'mix.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', str(wav)],
               input=mix.astype(np.float32).tobytes(), check=True)

# ——— encode ———
OUT.parent.mkdir(parents=True, exist_ok=True)
enc = subprocess.Popen([
    'ffmpeg', '-v', 'error', '-y',
    '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
    '-i', str(wav),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-tune', 'stillimage',
    '-c:a', 'aac', '-b:a', '192k', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
    '-movflags', '+faststart', '-shortest', str(OUT),
], stdin=subprocess.PIPE)
for k in range(NF):
    enc.stdin.write(draw_frame(k).tobytes())
    if k % 300 == 0:
        print(f'{k}/{NF}', flush=True)
enc.stdin.close()
enc.wait()
print('demo ->', OUT, f'{DURATION:.1f}s')
