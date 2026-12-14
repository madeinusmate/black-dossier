"""Connect to the ElevenLabs public SFX library and master the game's local audio banks."""

import json
import subprocess
from functools import cache
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'public/assets/audio'
CACHE = ROOT / 'scripts/previews/elevenlabs'
RATE = 44100
SOURCES = {
    'key': 'typing/11L-typing_typewriter-28853789.mp3',
    'toggle': '8XTfeQUuM006ovaVT1nE/audio',
    'breaker': 'BXHTMTOfVe4BlyCnkXkS/audio',
    'button': 'agw21wboe3j-click-sfx-8.mp3',
    'seal': 'mgywxmxujr-stamp-sfx-3.mp3',
    'page': '8pkez7dcim.mp3',
    'sheet': '1xijtclbp5f.mp3',
    'static': 'static/11L-static_radio-39358176.mp3',
    'morse': '3u3p36xqlg.mp3',
    'relay': 'hpktc314pvm.mp3',
    'door': 'p6spmf4ch1.mp3',
    'hinge': '9orl0tc1q4.mp3',
    'chain': 'ku0pb24fzgc.mp3',
    'coat': 'n6apb3oq07.mp3',
    'denim': 's1j7wesrkr.mp3',
    'arc': 'dupxu6d14qp.mp3',
    'toolbox': '0xjdkfe4j23c-metal-clang-sfx-1.mp3',
    'pipe': 'h701q4k7yqv-metal-clang-sfx-4.mp3',
    'boot': 'ka7z2z9y28p.mp3',
    'grass': '0gr1lj34l2h.mp3',
    'sole': 'lkgn8ificef-walking-sfx-0.mp3',
    'heel': 'zm2fqxrmqho-walking-sfx-5.mp3',
    'leaves': 'kjd0f0bnd3n-walking-sfx-6.mp3',
    'plunge': 'eod5lygievj-water-splash-sfx-1.mp3',
    'splash': '1f5skl52t48-water-splash-sfx-5.mp3',
    'gravel': '51vcva23xfv.mp3',
    'stones': 'rosne1i3s4.mp3',
    'snow': 'tskdtxks09c-crunch-sfx-6.mp3',
    'ice': '2xu7u5xhzxm-crunch-sfx-9.mp3',
    'steel': 'ibjgced9vba-thud-sfx-0.mp3',
    'wood': 'udppvicmdzc-thud-sfx-8.mp3',
    'box': '1jh94e1rktf-thud-sfx-9.mp3',
    'fall': 'fk6m2wk10xe-thud-sfx-10.mp3',
    'hit': 'pbm95w3qihg-punch-sfx-1.mp3',
    'crack': 'gun/11L-gun-77595810.mp3',
    'report': 'gun/11L-gun_distant-76925583.mp3',
    'blast': 'explosion/11L-explosion-85419346.mp3',
    'siren': '45een9sgeg8.mp3',
    'crickets': 'b8fpci0qv8.mp3',
    'owl': 'apyh5ve5s6.mp3',
    'train': 'train/11L-train_pass_by-35973348.mp3',
    'thunder': 'sn5cpetaj1s.mp3',
    'horn': 'lawlxlsuwgf.mp3',
    'pier': 'bw6qdfeh8et.mp3',
    'motor': 'rfdci4n0oa.mp3',
    'mooring': '32cqw58vliy.mp3',
    'buoy': '6ydjfd3oenu.mp3',
    'gust': 'uz0f28tokf.mp3',
    'pines': 'qwf7qx46iu.mp3',
    'wind': 'wind/11L-gentle_wind-26852600.mp3',
    'waves': 'd51yzsz9vnp-ocean-waves-sfx-0.mp3',
    'whip': '33ubkovjjnh-whip-crack-sfx-1.mp3',
    'whip2': 'bdr8hz45hnw-whip-crack-sfx-4.mp3',
}


def recording(name):
    return library(SOURCES[name])


@cache
def library(asset):
    if asset.endswith('/audio'):
        base = 'https://api.elevenlabs.io/v1/shared-sound-generations/'
    elif '/' in asset:
        base = 'https://storage.googleapis.com/eleven-public-cdn/audio/sound-effects-library/'
    else:
        base = 'https://eleven-public-cdn.elevenlabs.io/payloadcms/'
    path = CACHE / asset.replace('/', '-')
    if not path.exists():
        temp = path.with_suffix('.part')
        subprocess.run(['curl', '-fsSL', '--max-time', '45', base + asset, '-o', temp], check=True)
        sf.info(temp)
        temp.replace(path)
    data, rate = sf.read(path, always_2d=True)
    if rate != RATE:
        data = signal.resample_poly(data, RATE, rate, axis=0)
    return data.mean(axis=1)


def encode(name, data, bitrate='128k'):
    source = CACHE / f'{name}.wav'
    sf.write(source, data, RATE, subtype='PCM_24')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', source, '-c:a', 'libmp3lame',
                    '-b:a', bitrate, '-map_metadata', '-1', OUTPUT / f'{name}.mp3'], check=True)


def cut(name, start, duration, speed=1, lowpass=15000, attack=.002, release=.035):
    raw = recording(name)[round(start * RATE):round((start + duration) * RATE)]
    data = signal.resample(raw, round(len(raw) / speed))
    band = signal.butter(2, [43, lowpass], fs=RATE, btype='bandpass', output='sos')
    data = signal.sosfilt(band, data)
    time = np.arange(len(data)) / RATE
    data *= np.minimum(1, time / attack) * np.minimum(1, (time[-1] - time) / release) ** 1.5
    return data / np.max(np.abs(data))


def front(data, pre=.0018, threshold=.2):
    """Drop the quiet lead-in so impacts speak on the first instant."""
    peak = float(np.max(np.abs(data))) if len(data) else 0
    if peak < 1e-6:
        return data
    onset = int(np.argmax(np.abs(data) >= threshold * peak))
    start = max(0, onset - round(pre * RATE))
    trimmed = np.array(data[start:], copy=True)
    fade = min(len(trimmed), max(1, round(.0004 * RATE)))
    trimmed[:fade] *= np.linspace(0, 1, fade)
    return trimmed


def layer(*takes):
    result = np.zeros(max(round(delay * RATE) + len(data) for delay, _, data in takes))
    for delay, gain, data in takes:
        start = round(delay * RATE)
        result[start:start + len(data)] += gain * data
    return result


def bank():
    boot = cut('boot', .323, .17, .91)
    latch = cut('toggle', .029, .16, .8)
    coat = cut('coat', .046, .39)
    snap = cut('report', .058, .71)
    brass = cut('chain', .23, .31, 1.2)
    rock = cut('stones', 0, .46)
    radio = cut('static', .31, .45, 1, 3600, .006, .1)
    tick = cut('whip', .302, .04, 1.12, 13000, .0003, .008)
    takes = {
        'click': [cut('button', start, .135, .89) for start in (.394, 1.21)],
        'type': [cut('key', start, .115, .96) for start in (.042, .166, .355, .499)],
        'stamp': [layer((0, 1, cut('seal', .162, .31)), (.012, .6, cut('box', .079, .55, .82, 1200)), (.045, .2, coat))],
        'paper': [cut('page', .38, .41, 1.2, 9800, .04, .12), cut('sheet', .21, .49, 1.11, 8400, .04, .1)],
        'radio': [layer((0, .7, latch), (.02, .34, radio), (.065, .28, cut('morse', 0, .52)), (.45, .49, latch))],
        'signal': [cut('relay', .03, .72)],
        'lock': [layer((0, .9, latch), (.041, .7, brass), (.12, .52, latch))],
        'open': [layer((0, .94, latch), (.072, .34, cut('hinge', .26, 1.26, 1.34, 4300, .13, .28)))],
        'close': [layer((0, .92, cut('door', 0, .61)), (.07, .66, latch))],
        'switch': [cut('breaker', .13, 1.41)],
        'spark': [cut('arc', 0, .46)],
        'cloth': [coat, cut('denim', .02, .54)],
        'stone': [layer((0, 1, cut('sole', start, .2, speed)), (0, .26, cut('stones', grit, .06, 1.25, 7800, .0006, .016)))
                  for start, speed, grit in [(2.548, .96, .02), (3.068, 1.04, .12), (3.568, .92, .2), (1.52, 1.08, .07)]],
        'plank': [layer((0, 1, cut('box', .094, .1, speed, 4200, .0004, .022)), (.003, .4, cut('wood', start, .14)))
                  for start, speed in [(.855, 1.0), (1.54, 1.1), (.15, .94)]],
        'metal': [layer((0, .4, cut('heel', start, .14, rate)), (0, 1, cut('steel', .02, .26, rate, 11000, .0004, .07)))
                  for start, rate in [(.1, 1.22), (.55, 1.08), (1.05, 1.34)]],
        'dirt': [layer((0, 1, cut('boot', .328, .15, speed)), (0, .42, cut('gravel', start, .16, speed, 3200, .001, .04)))
                 for start, speed in [(.02, 1.04), (1.95, .92), (4.01, 1.16)]],
        'grass': [layer((0, 1, cut('boot', .328, .16, speed)), (0, .32, cut(name, start, .18, speed, 2200, .002, .05)))
                  for name, start, speed in [('grass', .3, 1.04), ('leaves', .55, .9)]],
        'snow': [layer((0, .32, cut('boot', .328, .12, speed)), (0, 1, cut('snow', start, .18, speed, 9000, .0007, .035)))
                 for start, speed in [(.1, 1.02), (.452, 1.16), (.18, .94)]],
        'ice': [layer((0, .55, cut('boot', .328, .14, speed)), (0, 1, cut('ice', start, .22, speed)))
                for start, speed in [(.27, 1.05), (.48, 1.28)]],
        'water': [cut('splash', .468, .38, 1.05), cut('plunge', .316, .4, 1.12), cut('splash', 1.12, .36, 1.08)],
        'engine': [cut('motor', 0, .99, .9, 3700, .13, .32)],
        'lure': [layer((0, .84, cut('pipe', .014, .32)), (.094, .5, brass), (.18, .53, rock))],
        'smoke': [layer((0, .64, boot), (.043, .61, cut('static', .4, 1.2, .81, 7900, .12, .86)))],
        'shot': [snap, layer((0, 1, cut('crack', .029, .36, 1.03, 12500, .001, .2)), (.035, .54, snap))],
        'mutedShot': [layer((0, .56, latch), (.005, 1, cut('report', .058, .19, .94, 1150)), (.046, .31, brass))],
        'impact': [rock, cut('toolbox', .072, .5, 1.32)],
        'blast': [layer((0, .74, snap), (.023, 1, cut('blast', .048, 3.6, .94, 9200, .003, 1.55)), (.61, .36, rock))],
        'alarm': [layer(*[(delay, 1, cut('siren', 0, 1, .88, 3500, .07, .18)) for delay in (0, 1.21)])],
        'hit': [cut('hit', start, .19) for start in (.931, 3.682)],
        'strikeStone': [
            layer((0, 1, cut('stones', 0, .14, 1.42, 12500, .0006, .028)), (.004, .42, cut('toolbox', .072, .16, 1.55, 6400, .0008, .04))),
            layer((0, .92, cut('stones', .08, .12, 1.28, 11000, .0006, .03)), (.003, .48, cut('pipe', .014, .14, 1.7, 9000, .0005, .035))),
            layer((0, 1, cut('toolbox', .04, .1, 1.8, 14000, .0004, .022)), (.005, .5, cut('stones', .16, .15, 1.15, 7800, .0008, .04))),
        ],
        'strikeWood': [
            layer((0, .22, tick), (0, 1, cut('wood', .14, .13, 1.34, 5200, .0006, .04)), (.003, .38, cut('box', .079, .16, 1.45, 2400, .0008, .045))),
            layer((0, .18, tick), (0, .88, cut('wood', .842, .12, 1.2, 4600, .0006, .038)), (.004, .42, cut('box', .12, .14, 1.3, 2200, .0008, .04))),
            layer((0, .2, tick), (0, 1, cut('box', .079, .11, 1.55, 2800, .0005, .03)), (.006, .46, cut('wood', 1.53, .14, 1.18, 4000, .0007, .045))),
        ],
        'strikeMetal': [
            layer((0, 1, cut('steel', .013, .16, 1.38, 9800, .0004, .06)), (.002, .36, cut('pipe', .014, .18, 1.25, 12000, .0004, .05))),
            layer((0, .9, cut('pipe', .05, .14, 1.48, 11000, .0004, .045)), (.004, .4, cut('toolbox', .02, .12, 1.6, 7000, .0005, .03))),
            layer((0, 1, cut('steel', .08, .12, 1.22, 8600, .0004, .05)), (.003, .33, cut('pipe', .2, .16, 1.4, 10000, .0004, .04))),
        ],
        'strikeSoft': [
            layer((0, .72, cut('gravel', 0, .14, 1.45, 6200, .001, .035)), (.002, .48, boot)),
            layer((0, .66, cut('gravel', .97, .13, 1.3, 5400, .001, .032)), (.004, .4, cut('grass', .08, .12, 1.4, 4000, .001, .03))),
        ],
        'strikeSnow': [
            layer((0, 1, cut('snow', .128, .16, 1.16, 8400, .0006, .04)), (.006, .3, cut('ice', .26, .1, 1.4, 9000, .0005, .025))),
            layer((0, .86, cut('snow', .14, .15, 1.28, 7600, .0006, .035)), (.005, .36, cut('ice', .35, .11, 1.22, 7000, .0006, .028))),
        ],
        'strikeWater': [
            cut('splash', .455, .26, 1.08, 9000, .0005, .07),
            cut('plunge', .328, .26, 1.18, 7800, .0005, .06),
        ],
        'whiz': [
            cut('whip', .302, .07, 1.04, 15000, .0003, .012),
            cut('whip2', .294, .065, 1.16, 14000, .0003, .011),
            cut('whip', .33, .06, .96, 15000, .0003, .01),
        ],
        'bolt': [
            layer((0, .8, latch), (.028, .42, brass)),
            layer((0, 1, latch), (.03, .32, brass)),
            layer((0, .85, cut('steel', .013, .07, 1.7, 8000, .0004, .016)), (.02, .48, latch)),
        ],
        'cycle': [
            layer((0, .82, latch), (.07, .58, brass), (.2, .46, latch)),
            layer((0, 1, latch), (.08, .48, brass), (.18, .62, latch)),
            layer((0, .9, latch), (.05, .4, cut('steel', .013, .18, 1.5, 5400, .0006, .05)), (.18, .55, brass)),
        ],
        'dry': [
            cut('button', .4, .14, 1.05, 9000, .0004, .02),
            cut('toggle', .03, .13, 1.08, 7000, .0004, .02),
        ],
        'fall': [layer((0, .65, coat), (.12, 1, cut('fall', .016, .77)))],
        'owl': [cut('owl', 0, .91, .78, 4500, .04)],
        'thunder': [cut('thunder', 0, 2, .68, 1500, .13, .47)],
        'horn': [cut('horn', 0, 1, .61, 2000, .09, .36)],
        'buoy': [cut('buoy', 0, .94, .79, 3400, .02)],
        'gust': [cut('gust', 0, 2, .56, 5100, .39, .55)],
        'strain': [cut('hinge', 0, 2, .62, 2800, .32, .81)],
    }
    for name in (
        'stone', 'plank', 'dirt', 'snow', 'ice', 'water', 'cloth',
        'strikeStone', 'strikeWood', 'strikeMetal', 'strikeSoft', 'strikeSnow', 'strikeWater',
        'whiz', 'bolt', 'cycle', 'dry',
    ):
        takes[name] = [front(take) for take in takes[name]]
    write_sprite(takes, 'foley', 'regions')


def write_sprite(takes, filename, index, bitrate='128k'):
    regions = {}
    segments = []
    cursor = 0
    for name, variants in takes.items():
        regions[name] = []
        for data in variants:
            gap = np.zeros(round(.08 * RATE))
            cursor += len(gap)
            regions[name].append([round(cursor / RATE, 5), round(len(data) / RATE, 5)])
            window = min(round(.06 * RATE), len(data))
            energy = np.cumsum(np.r_[0, data ** 2])
            loudest = np.sqrt(np.max(energy[window:] - energy[:-window]) / window)
            segments.extend([gap, data / max(np.max(np.abs(data)) / .79, loudest / .18)])
            cursor += len(data)
    encode(filename, np.concatenate(segments), bitrate)
    rows = [f'  {json.dumps(key)}: {json.dumps(value)}' for key, value in regions.items()]
    (ROOT / f'src/audio/{index}.json').write_text('{\n' + ',\n'.join(rows) + '\n}\n')


BED_SECONDS = 96
LOOP_FADE = 4


def place(mix, data, level, pan, offset):
    shaped = data * (level / max(float(np.std(data)), 1e-6))
    position = np.linspace(pan, -pan * .35, len(shaped))
    stereo = shaped[:, None] * np.sqrt(np.clip(np.stack([1 - position, 1 + position], axis=1), 0, None))
    begin = round(offset)
    if begin >= len(mix) or begin + len(stereo) <= 0:
        return
    left = max(0, -begin)
    start = max(0, begin)
    count = min(len(stereo) - left, len(mix) - start)
    if count > 0:
        mix[start:start + count] += stereo[left:left + count]


def tile(mix, data, level, pan):
    fade = min(round(1.8 * RATE), len(data) // 3)
    if fade < 8:
        place(mix, data, level, pan, 0)
        return
    ramp = np.linspace(0, np.pi / 2, fade)
    window = np.ones(len(data))
    window[:fade] = np.sin(ramp)
    window[-fade:] = np.cos(ramp)
    hop = max(1, len(data) - fade)
    start = 0
    while start < len(mix):
        place(mix, data * window, level, pan, start)
        start += hop


def seal(mix):
    fade = round(LOOP_FADE * RATE)
    ramp = np.linspace(0, np.pi / 2, fade)
    head = mix[:fade].copy()
    tail = mix[-fade:].copy()
    mix = mix.copy()
    mix[:fade] = head * np.sin(ramp)[:, None] + tail * np.cos(ramp)[:, None]
    sealed = mix[:-fade]
    phase = np.linspace(0, 4 * np.pi, len(sealed), endpoint=False)
    return sealed * (1 + .045 * np.sin(phase))[:, None]


def landscape(name, beds, events):
    mix = np.zeros((RATE * BED_SECONDS, 2))
    for source, duration, speed, frequency, level, pan in beds:
        data = cut(source, 0, duration, speed, frequency, .18 * duration, .22 * duration)
        tile(mix, data, level, pan)
    for source, start, duration, speed, frequency, level, pan in events:
        data = cut(source, 0, duration, speed, frequency, .12 * duration, .2 * duration)
        place(mix, data, level, pan, start * RATE)
    mix = seal(mix)
    mix = np.tanh(mix * .13 / np.std(mix)) * .88
    encode(name, mix)


if __name__ == '__main__':
    OUTPUT.mkdir(exist_ok=True, parents=True)
    CACHE.mkdir(exist_ok=True, parents=True)
    bank()
    landscape('clear_night', [
        ('wind', 17, .85, 4000, .72, -.51), ('wind', 16, 1.12, 2100, .64, .44),
    ], [
        ('train', 9, 16, .94, 780, .5, -.87), ('train', 46, 16, 1.04, 640, .38, .42),
        ('train', 74, 14, .88, 900, .44, -.58),
        ('crickets', 18, 5, .69, 7200, .11, .68), ('crickets', 57, 5, .82, 6600, .08, -.58),
        ('crickets', 81, 4, .74, 6900, .07, .22),
        ('pines', 28, 5, 1.1, 4900, .28, .4), ('pines', 66, 5, .92, 4200, .22, -.36),
    ])
    landscape('harbour_mist', [
        ('wind', 16, .78, 2900, .4, -.64),
        ('waves', 8, .7, 4700, .78, -.57), ('waves', 8, .91, 5700, .62, .57),
        ('waves', 8, .67, 3500, .88, .72),
    ], [
        ('pier', 11, 2, .81, 7800, .4, .63), ('pier', 34, 2, 1.1, 9200, .55, -.89),
        ('pier', 61, 2, .9, 7000, .36, .28), ('pier', 83, 2, 1.05, 8400, .42, -.4),
        ('mooring', 7, 1, .88, 3100, .16, .68), ('mooring', 23, 1, .78, 2400, .24, -.51),
        ('mooring', 49, 1, .84, 2800, .2, .18), ('mooring', 72, 1, .76, 2600, .22, -.72),
    ])
    landscape('arctic_snow', [
        ('wind', 17, .94, 8100, .86, .57), ('wind', 17, .74, 3400, .86, -.76),
        ('pines', 6, .8, 7000, .42, .2),
    ], [
        ('gust', 14, 2, .53, 5500, .2, .7), ('gust', 39, 2, .72, 6200, .34, -.65),
        ('gust', 58, 2, .61, 4800, .24, .18), ('gust', 81, 2, .68, 5800, .28, -.4),
    ])
