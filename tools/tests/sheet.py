import sys, glob
from PIL import Image
ch, vp = sys.argv[1], sys.argv[2]
files = sorted(glob.glob(f'shots/{ch}_{vp}_*.png'))
sel = [f for f in files if (len(sys.argv) < 4 or any(k in f for k in sys.argv[3].split(',')))]
ims = [Image.open(f) for f in sel]
w = 800 if vp == 'desktop' else 260
ims = [im.resize((w, int(im.height * w / im.width))) for im in ims]
cols = 2 if vp == 'desktop' else 6
rows = (len(ims) + cols - 1) // cols
h = max(i.height for i in ims)
S = Image.new('RGB', (cols * w, rows * h), 'white')
for k, im in enumerate(ims): S.paste(im, ((k % cols) * w, (k // cols) * h))
S.save(f'shots/sheet_{ch}_{vp}.png'); print(len(ims), S.size)
