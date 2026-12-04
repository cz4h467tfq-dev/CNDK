"""Writes lipsync.js: how loud each voice recording is every 80 ms (0-9), so the ghosts' mouths move with the words."""
import subprocess, numpy as np, glob, os, json
out = {}
for f in sorted(glob.glob('audio/*.m4a')):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32)
    n = 640
    a = a[: len(a) // n * n].reshape(-1, n)
    rms = np.sqrt((a ** 2).mean(1))
    db = 20 * np.log10(rms + 1)
    hi = np.percentile(db, 95); lo = max(hi - 30, np.percentile(db, 10) + 3)
    v = np.clip((db - lo) / (hi - lo), 0, 1)
    out[os.path.basename(f)[:-4]] = ''.join(str(int(round(x * 9))) for x in v)
open('lipsync.js', 'w').write('/* made by tools/make_lipsync.py: loudness every 80 ms, 0-9 */\nwindow.BAYT_LIPS = ' + json.dumps(out) + ';\n')
print({k: len(v) for k, v in list(out.items())[:3]}, out['8-1'][:120])
