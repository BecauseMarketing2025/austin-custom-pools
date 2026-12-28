"""Turns Brandon's animated yard into the last stage of "Watch one get built".
Run: python3 tools/yard_film.py <video.mp4>   Writes site/assets/yard-film.mp4 (seamless loop, no sound) and yard-film.webp (its cut-out).
A new version of the video with the same framing can just be run through this again. If the framing changes, FILM in build3d.js has to be fitted again."""
import subprocess, sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

SRC, FADE = sys.argv[1], 20
probe = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', SRC], capture_output=True, text=True).stdout.strip().split(',')
W, H = int(probe[0]), int(probe[1])
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
V = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)

# the last frames melt into the first ones, so the loop has no jump
n = len(V) - FADE
out = V[FADE:].copy()  # starts at frame FADE and ends on FADE again
for i in range(FADE):
    k = (i + 1) / (FADE + 1)
    k = k * k * (3 - 2 * k)
    out[n - FADE + i] = (V[len(V) - FADE + i] * (1 - k) + V[i] * k).astype(np.uint8)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '24', '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-tune', 'film', '-x264-params', 'ipratio=1.1:keyint=300', '-pix_fmt', 'yuv420p',
                        '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,unsharp=5:5:0.35', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', 'site/assets/yard-film.mp4'], stdin=subprocess.PIPE)
enc.stdin.write(out.tobytes()); enc.stdin.close(); enc.wait()

# the cut-out: everything that isn't the plain blue around the yard, over the whole loop
yy, xx = np.mgrid[0:H, 0:W]
x, y = xx / W, yy / H
B = np.stack([np.ones_like(x), x, y, x * y, x * x, y * y], -1)
edge = (x < .26) | (y < .08) | (y > .93)
mask = np.zeros((H, W), bool)
for f in V[::12]:
    f = f.astype(np.float32)
    bg = np.stack([B @ np.linalg.lstsq(B[edge], f[..., c][edge], rcond=None)[0] for c in range(3)], -1)
    d = np.abs(f - bg).max(-1)
    mask |= d > 17
m = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))
m = m.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))
# keep the yard only: flood the outside from the left edge, everything not reached is yard
flood = m.copy()
ImageDraw.floodfill(flood, (2, 2), 128)
for p in [(W - 3, 3), (W - 3, H - 3), (3, H - 3)]:
    if flood.getpixel(p) == 0: ImageDraw.floodfill(flood, p, 128)
solid = Image.fromarray(((np.array(flood) != 128) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))
a = solid.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2.2))
# the soft shadow under the block fades out just past its two bottom edges (measured on a 1280-wide frame)
u, v = xx * 1280 / W, yy * 1280 / W
past = np.maximum((v - (447 + (u - 380) * .2306)) / 1.026, np.where(v > 330, (u - (1150 + (622 - v) * .4114)) / 1.081, -9))
soft = np.clip(1 - (past - 1) / 13, 0, 1)
a = Image.fromarray((np.array(a) * soft * soft * (3 - 2 * soft)).astype(np.uint8))
Image.merge('RGBA', [Image.new('L', (W, H), 0)] * 3 + [a]).save('site/assets/yard-film.webp', quality=60, alpha_quality=80, method=6)
Image.composite(Image.fromarray(out[0]), Image.new('RGB', (W, H), '#ff00ff'), a).save('/tmp/yv/cut.png')
