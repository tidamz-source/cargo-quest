import sys,json
from PIL import Image,ImageChops
n,F,J=sys.argv[1],json.loads(sys.argv[2]),json.loads(sys.argv[3])
I=[Image.open(f).convert('RGB') for f in F]
if I:
    c=2 if len(I)>1 else 1;w,h=I[0].size;o=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)))
    for i,m in enumerate(I):o.paste(m,(i%c*w,i//c*h))
    o.save(f'out/{n}_planche.png')
if J:
    im=Image.open(n+'.png').convert('RGB');R=[]
    for f,b in J:
        r=Image.open(f).convert('RGB');k=im.crop(b).resize(r.size,3);R.append((k,r,ImageChops.lighter(k,Image.blend(r,Image.new('RGB',r.size),.45))))
    o=Image.new('RGB',(2100,sum(r[0].size[1] for r in R)));y=0
    for r in R:
        for i,m in enumerate(r):o.paste(m,(i*700,y))
        y+=r[0].size[1]
    o.save(f'out/{n}_cmp.png')
