"""Master Black Dossier's one-shots from ElevenLabs library cuts and optional MCP takes."""

import argparse
import asyncio
import base64
import os
from typing import NamedTuple

import numpy as np
import soundfile as sf
from scipy import signal

from build_sound_bank import CACHE, OUTPUT, RATE, layer, library, write_sprite


GENERATED = CACHE / 'reports-mcp'
CUTS = {
    'dry': ('p1pqn76752.mp3', 0, .27),
    'hall': ('c5hq5bn7rb.mp3', 0, .49),
    'open': ('kl6r123ads9.mp3', 0, .53),
    'hollow': ('oi0xiovg1zp.mp3', 0, .35),
    'throat': ('hxs9bbr988k.mp3', 0, .44),
    'booth': ('2lrziat588n.mp3', 3.172, .73),
    'wide': ('qk3z9t2iyc-bang-sfx-8.mp3', .39, .59),
    'smoke': ('tc2xn9in52.mp3', 0, .49),
    'gust': ('fuh38ec0ctr.mp3', .008, .31),
    'punch': ('9ko6zwgjwg-bang-sfx-5.mp3', .024, .21),
    'soft': ('gi7ghowiab.mp3', 0, .24),
    'puff': ('bxx0pv5hhi7.mp3', 0, .28),
    'low': ('u243w1adi0p.mp3', .708, .132),
    'whip': ('33ubkovjjnh-whip-crack-sfx-1.mp3', .302, .18),
    'snap': ('bdr8hz45hnw-whip-crack-sfx-4.mp3', .294, .15),
    'hiss': ('esqfkdwqlso.mp3', 0, .155),
}
EDGES = {
    'tight': ('6f2ef3mv46j.mp3', (.017, .08, .142), .054),
    'rasp': ('hludopd1mda-blast-sfx-2.mp3', (.072, .127, .247), .037),
    'boxy': ('hm5dllxeewu.mp3', (.039, .102, .165), .058),
    'bright': ('6f2ef3mv46j.mp3', (.262, .322, .442), .055),
}
DETAILS = [
    ('3z7lfhuase3.mp3', .293, .092), ('esqfkdwqlso.mp3', .138, .076),
    ('9pp5gsghq46.mp3', .676, .052), ('od4nw4fpchc.mp3', .496, .095),
    ('6d70e9i01r.mp3', .161, .089), ('3z7lfhuase3.mp3', .754, .057),
]


class Profile(NamedTuple):
    direct: str
    body: str
    edge: str
    speed: int
    brightness: int
    detail: float
    tail: float
    formant: tuple
    prompt: str


PROFILES = {
    'hd_suppressed': Profile('dry', 'soft', 'tight', 114, 2950, .31, .29, (2400, 5.5, 6), 'Muted pistol pop, fine gritty air, a tiny bright double tick'),
    'sterling_pistol': Profile('dry', 'punch', 'bright', 100, 15500, .21, .55, (980, 1.5, 5), 'Clear full pistol bark, blunt bass punch and a sharp steel tick'),
    'enfield_no4t': Profile('booth', 'wide', 'rasp', 88, 16800, .05, 1.32, (4200, 2.6, 6), 'Big rifle crack, deep hollow body, long rolling open air decay'),
    'sten_mk5': Profile('throat', 'dry', 'boxy', 115, 7400, .32, .35, (620, 2.4, 6), 'Short dry submachine gun knock, grainy metallic chatter'),
    'welrod_mk2': Profile('punch', 'low', 'boxy', 87, 2200, .04, .24, (170, 1.5, 8), 'Very hushed pistol thump, rounded cork pop, almost no tail'),
    'm1_carbine': Profile('wide', 'smoke', 'tight', 117, 14200, .16, .64, (2700, 2.2, 5), 'Bright compact carbine crack, fast woody thwack, short flutter'),
    'walther_ppk': Profile('hollow', 'dry', 'bright', 121, 5100, .38, .32, (3900, 4.2, 6), 'Short suppressed pistol snap, crisp glassy tick and breathy puff'),
    'colt_pocket': Profile('hollow', 'punch', 'tight', 112, 12700, .25, .41, (6800, 3.2, 5), 'Small vintage pistol, pinched high pop with a papery slap'),
    'bren_lmg': Profile('gust', 'punch', 'rasp', 82, 11500, .26, .67, (260, 1.3, 7), 'Heavy machine gun bark, chesty low slam and chunky metallic rasp'),
    'de_lisle': Profile('smoke', 'puff', 'rasp', 78, 3200, .08, .59, (230, 1.6, 7), 'Suppressed carbine, dark hollow chuff, soft woody knock, low echo'),
    'ppsh_guard': Profile('dry', 'hollow', 'boxy', 127, 11000, .31, .39, (5600, 3.4, 6), 'Sharp thin submachine gun chatter, boxy midrange, bright ring'),
    'tt33_officer': Profile('booth', 'dry', 'bright', 112, 13900, .22, .53, (1850, 2.1, 5), 'Sharp service pistol report, snappy attack, ringing slapback'),
    'ak47_elite': Profile('wide', 'punch', 'boxy', 94, 13400, .24, .72, (430, 1.6, 6), 'Rough rifle bark, prominent low mids and cracking high edge'),
    'mosin_pu': Profile('smoke', 'open', 'bright', 81, 15500, .04, 1.46, (105, 1.15, 8), 'Low booming rifle thunderclap with a long grainy outdoor echo'),
    'makarov_radio': Profile('hall', 'punch', 'tight', 119, 10200, .19, .38, (1550, 3.4, 6), 'Clipped compact pistol pop, high nasal snap, dry short decay'),
    'pm_tech': Profile('punch', 'dry', 'rasp', 110, 8900, .26, .35, (760, 2.2, 5), 'Dull small sidearm thwack, sandy top and a brisk click'),
    'smg_handler': Profile('open', 'throat', 'tight', 105, 12300, .29, .46, (3200, 2.5, 5), 'Coarse submachine gun clack with a bright brittle edge'),
    'tt_driver': Profile('throat', 'smoke', 'bright', 96, 10500, .26, .48, (340, 1.4, 6), 'Fat service pistol pop, heavy low mid thud, loose metal tail'),
    'harpoon_shot': Profile('hiss', 'low', 'tight', 84, 6400, .18, .45, (4600, 2.2, 4), 'Pneumatic harpoon launch, rush of escaping air and rubber slap'),
}


async def generate(keys):
    if not os.getenv('ELEVENLABS_API_KEY'):
        raise SystemExit('Set ELEVENLABS_API_KEY for the local ElevenLabs MCP server.')
    from mcp import ClientSession, StdioServerParameters
    from mcp.client.stdio import stdio_client

    GENERATED.mkdir(exist_ok=True, parents=True)
    server = StdioServerParameters(command='elevenlabs-mcp', env={
        'ELEVENLABS_API_KEY': os.environ['ELEVENLABS_API_KEY'],
        'ELEVENLABS_MCP_BASE_PATH': str(GENERATED), 'ELEVENLABS_MCP_OUTPUT_MODE': 'resources',
    })
    async with stdio_client(server) as streams, ClientSession(*streams) as session:
        await session.initialize()
        for key in keys:
            path = GENERATED / f'{key}.mp3'
            if path.exists():
                continue
            profile = PROFILES[key]
            result = await session.call_tool('text_to_sound_effects', {
                'text': f'{profile.prompt}. One isolated realistic game sound effect. Immediate attack, close clean recording, natural decay to silence. No second shot, voice, music, or background noise.',
                'duration_seconds': max(1, profile.tail + .3),
            })
            blobs = [entry.resource.blob for entry in result.content if entry.type == 'resource' and hasattr(entry.resource, 'blob')]
            if result.isError or not blobs:
                raise SystemExit(f'No audio from ElevenLabs MCP for {key}; stopping generation.')
            temp = path.with_suffix('.part')
            temp.write_bytes(base64.b64decode(blobs[0], validate=True))
            sf.info(temp)
            temp.replace(path)
            print(path)


def trim(data, speed, low, high, release=.015):
    data = signal.resample_poly(data, 100, speed)
    band = signal.butter(2, [low, high], fs=RATE, btype='bandpass', output='sos')
    data = signal.sosfilt(band, data)
    time = np.arange(len(data)) / RATE
    data *= np.minimum(1, time / .00032) * np.minimum(1, (time[-1] - time) / release) ** 2
    peak = np.max(np.abs(data))
    if not np.isfinite(peak) or peak < 1e-6:
        raise ValueError('Invalid or silent report layer')
    return data / peak


def sample(cut, speed, low, high):
    asset, start, length = cut
    data = library(asset)[round(start * RATE):round((start + length) * RATE)]
    return trim(data, speed, low, high)


# The first 30 ms is what the ear uses to tell guns apart. Keep each muzzle inside its own band.
DIRECT_BAND = {
    'hd_suppressed': (400, 3200), 'sterling_pistol': (180, 7000), 'enfield_no4t': (900, 14000),
    'sten_mk5': (160, 2600), 'welrod_mk2': (55, 680), 'm1_carbine': (480, 8500),
    'walther_ppk': (700, 4800), 'colt_pocket': (1400, 11000), 'bren_lmg': (70, 2000),
    'de_lisle': (60, 980), 'ppsh_guard': (800, 10000), 'tt33_officer': (240, 5500),
    'ak47_elite': (90, 2300), 'mosin_pu': (45, 1400), 'makarov_radio': (350, 3800),
    'pm_tech': (140, 2200), 'smg_handler': (550, 6500), 'tt_driver': (80, 1600),
    'harpoon_shot': (900, 6200),
}


def direct_take(key, profile, use_mcp):
    low, high = DIRECT_BAND[key]
    path = GENERATED / f'{key}.mp3'
    if not use_mcp or not path.exists():
        return sample(CUTS[profile.direct], profile.speed, low, high)
    data, rate = sf.read(path, always_2d=True)
    data = signal.resample_poly(data.mean(axis=1), RATE, rate)
    onset = np.flatnonzero(np.abs(data) > .08 * np.max(np.abs(data)))
    if not onset.size:
        raise ValueError(f'Silent MCP recording: {path}')
    start = max(0, onset[0] - round(.001 * RATE))
    return trim(data[start:start + round(profile.tail * RATE)], 100, low, high, .065)


def presence(data, freq, q, gain_db):
    if abs(gain_db) < .05:
        return data
    amp = 10 ** (gain_db / 40)
    omega = 2 * np.pi * min(freq, RATE * .45) / RATE
    alpha = np.sin(omega) / (2 * q)
    b = [1 + alpha * amp, -2 * np.cos(omega), 1 - alpha * amp]
    a = [1 + alpha / amp, -2 * np.cos(omega), 1 - alpha / amp]
    return signal.sosfilt(signal.tf2sos(b, a), data)


def take(profile, direct, index, rng):
    speed = profile.speed + (-3, 2, 0)[index]
    freq = profile.formant[0]
    low = freq < 500
    high = freq > 3200
    asset, starts, duration = EDGES[profile.edge]
    edge = sample((asset, starts[index], duration), speed, 90 if low else 900 if high else 400, max(1400, freq * 8) if low else profile.brightness)
    body = sample(CUTS[profile.body], speed, 40, min(900, max(180, freq * 4)) if low else min(1600, profile.brightness // 3))
    detail_high = max(freq * 6, 1600) if low else profile.brightness
    detail = sample(DETAILS[index + (3 if profile.speed < 100 else 0)], speed, 200 if low else 1400, detail_high)
    snap_high = max(freq * 7, 1200) if low else profile.brightness
    snap = sample(CUTS['snap' if index == 1 else 'whip'], speed, 250 if low else 1600, snap_high)
    air = profile.direct == 'hiss'
    snap_gain = 0 if air or low else .55 if high else .24
    dry = layer((0, 1, direct), (.001, .16 if low else .7, edge), (.002, .85 if low else .6, body),
                (0, snap_gain, snap), (rng.uniform(.018, .043), profile.detail * (.25 if low else 1), detail))
    dry *= np.exp(-np.arange(len(dry)) / (RATE * profile.tail * .48))
    length = round(profile.tail * RATE)
    time = np.arange(length) / RATE
    impulse = rng.normal(size=length) * np.exp(-6 * time / profile.tail)
    impulse[:round(.024 * RATE)] = 0
    impulse /= np.linalg.norm(impulse)
    for delay, gain in ((.042, .21), (.079, -.13), (.137, .085)):
        impulse[round((delay + rng.uniform(-.008, .008)) * RATE)] += gain
    reflections = signal.fftconvolve(dry, impulse)[:length]
    tail_filter = signal.butter(2, [100, min(4600, profile.brightness)], fs=RATE, btype='bandpass', output='sos')
    wet = signal.sosfilt(tail_filter, reflections)
    mix = np.pad(dry[:length], (0, max(0, length - len(dry)))) + min(.56, .41 * profile.tail) * wet
    mix *= np.minimum(1, (time[-1] - time) / (.22 * profile.tail)) ** 2
    freq, q, gain_db = profile.formant
    mix = presence(mix, freq, q, gain_db)
    attack = 1 + (.25 if air else .92) * np.exp(-time / .009)
    return np.pad(np.tanh(mix * .8) * attack, (round(.002 * RATE), 0))


def build(use_mcp):
    CACHE.mkdir(exist_ok=True, parents=True)
    OUTPUT.mkdir(exist_ok=True, parents=True)
    rng = np.random.default_rng(1952)
    takes = {}
    for key, profile in PROFILES.items():
        direct = direct_take(key, profile, use_mcp)
        takes[key] = [take(profile, direct, index, rng) for index in range(3)]
    for key, rhythm in [('ap_burst', [0, .113, .231]), ('suppressing_fire', [0, .096, .201, .29, .392])]:
        takes[key] = [layer(*[(delay, 1 if not beat else .87, takes['bren_lmg'][(index + beat) % 3])
                               for beat, delay in enumerate(rhythm)]) for index in range(3)]
    write_sprite(takes, 'reports', 'reports', '192k')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--generate', nargs='+', choices=PROFILES, help='Spend ElevenLabs credits on missing MCP takes, without building')
    mode.add_argument('--use-mcp', action='store_true', help='Master with locally auditioned MCP takes where available')
    options = parser.parse_args()
    if options.generate:
        asyncio.run(generate(options.generate))
    else:
        build(options.use_mcp)
