from PIL import Image
import pathlib,json
import numpy as np
root=pathlib.Path('.')
metrics={}
for rank in (5,10):
 key=f'post-{rank}'
 frames=[Image.open(p).convert('RGBA') for p in sorted((root/'post-extra-renders'/str(rank)).glob('*.png'))]
 assert len(frames)==48 and all(f.size==(256,256) for f in frames)
 boxes=[f.getchannel('A').point(lambda x:255 if x>=12 else 0).getbbox() for f in frames]
 margin=min(min(b[0],b[1],256-b[2],256-b[3]) for b in boxes); assert margin>=4
 counts=[]
 for mode,size,dur in [('game',256,80),('thumb',112,132)]:
  ims=frames if size==256 else [f.resize((size,size),Image.Resampling.LANCZOS) for f in frames]
  p=root/'living-actions/native'/f'{key}-{mode}.webp'
  ims[0].save(p,save_all=True,append_images=ims[1:],duration=dur,loop=0,quality=82,method=4,alpha_quality=100,minimize_size=True)
  with Image.open(p) as im:counts.append(im.n_frames)
 assert counts[0]==counts[1],counts
 frames[24].save(root/'living-actions/stills'/f'{key}.webp',quality=90,method=4)
 metrics[key]={'authored_frames':48,'encoded_frames':counts[0],'game_ms':3840,'thumb_ms':6336,'minimum_alpha_margin':margin}
print(metrics)
(root/'post-extra-metrics.json').write_text(json.dumps(metrics,indent=2))
