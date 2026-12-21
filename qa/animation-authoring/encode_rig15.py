"""Encode independent Blender renders without altering pose geometry or frame timing."""
from PIL import Image,ImageChops
import numpy as np, pathlib,sys,json
root=pathlib.Path('.'); dest=root/'living-actions/native'; stills=root/'living-actions/stills';stills.mkdir(exist_ok=True)
ranks={'clockwork':['1','2','3','4','7','8','11','12','13'],'butterfly':['A','2','3','4','5','6','7','8','9','10','J','Q','K'],'post':['7']}
metrics=json.loads((root/'rig15-metrics.json').read_text()) if (root/'rig15-metrics.json').exists() else {}
for group in ranks:
 for rank in ranks[group]:
  n=72 if group=='butterfly' else 48
  paths=sorted((root/'post-plane-realism-renders' if group=='post' else root/('butterfly-realism-renders' if group=='butterfly' else 'clockwork-realism-final')/rank).glob('*.png'))
  if len(paths)!=n:continue
  key=f'{group}-{rank}'
  if key in metrics and all((dest/f'{key}-{mode}.webp').exists() for mode in ('game','thumb')) and (stills/f'{key}.webp').exists():continue
  frames=[Image.open(f).convert('RGBA') for f in paths]
  boxes=[im.getchannel('A').point(lambda x:255 if x>=12 else 0).getbbox() for im in frames]
  margins=[min(b[0],b[1],256-b[2],256-b[3]) for b in boxes]
  if min(margins)<3: print('CLIP RISK',key,min(margins));continue
  # visually inspect the rendered cycle with uniform frames; do not normalize or align each pose independently
  arr=[np.array(im,dtype=np.float32) for im in frames]
  diffs=[float(np.mean(np.abs(a-b))) for a,b in zip(arr,arr[1:]+arr[:1])]
  # physical render motion needs genuine visible changes, and final-to-first is a single normal pose interval.
  durations=80 if group=='post' else (80 if rank in ('1','2','3','4','8','11','13') else 65) if group=='clockwork' else 60
  thumbdur=round(durations*1.65)
  for mode,size,ms in [('game',256,durations),('thumb',112,thumbdur)]:
   ims=frames if size==256 else [f.resize((size,size),Image.Resampling.LANCZOS) for f in frames]
   ims[0].save(dest/f'{key}-{mode}.webp',save_all=True,append_images=ims[1:],duration=ms,loop=0,quality=78,method=4,alpha_quality=100,minimize_size=True)
  # use a real authored pose as reduced-motion/visibility poster.
  if group=='butterfly':
   def score(i):
    b=boxes[i];center=(b[0]+b[2])/2,(b[1]+b[3])/2
    area=np.count_nonzero(arr[i][:,:,3]>128)
    return area/(1+.007*((center[0]-128)**2+(center[1]-128)**2))
   idx=max(range(n),key=score)
  elif group=='post':idx=6
  else:idx={'7':19,'4':16,'8':12,'11':5,'12':6,'13':0}.get(rank,0)
  frames[idx].save(stills/f'{key}.webp',quality=90,method=4)
  metrics[key]={'frames':n,'ms':durations*n,'thumb_ms':thumbdur*n,'minimum_alpha_margin':min(margins),'frame_delta_min':round(min(diffs),2),'frame_delta_median':round(float(np.median(diffs)),2),'loop_delta':round(diffs[-1],2),'frame_delta_max':round(max(diffs),2),'poster':idx}
  print(key,metrics[key],flush=True)
(root/'rig15-metrics.json').write_text(json.dumps(metrics,indent=2))
