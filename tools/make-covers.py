from PIL import Image, ImageDraw, ImageFilter
import random, math
from pathlib import Path
P=Path('assets/covers'); P.mkdir(exist_ok=True)
# Original editorial illustrations, a consistent paper/ink palette, unique geographic motifs.
S=2; W,H=1000,700
def render(city,colors):
 random.seed(41); paper,sky,far,ink,water,accent=colors
 im=Image.new('RGB',(W*S,H*S),paper);d=ImageDraw.Draw(im)
 def poly(pts,c):d.polygon([(int(x*S),int(y*S)) for x,y in pts],fill=c)
 def rect(x,y,x2,y2,c):d.rectangle(tuple(int(z*S) for z in (x,y,x2,y2)),fill=c)
 def line(pts,c,w=1):d.line([(int(x*S),int(y*S)) for x,y in pts],fill=c,width=max(1,int(w*S)),joint='curve')
 def ellipse(x,y,x2,y2,c):d.ellipse(tuple(int(z*S) for z in (x,y,x2,y2)),fill=c)
 rect(0,0,1000,700,sky); ellipse(720,54,884,218,accent)
 poly([(0,350),(110,260),(220,292),(330,172),(500,310),(630,207),(810,305),(1000,209),(1000,700),(0,700)],far)
 poly([(0,432),(130,375),(320,420),(520,334),(720,390),(1000,320),(1000,700),(0,700)],ink)
 rect(0,455,1000,700,water)
 for i in range(70):
  x=random.randint(0,970);y=random.randint(464,698);line([(x,y),(x+random.randint(10,55),y)],paper,1)
 if city=='hongkong':
  for i in range(20):
   x=318+i*35; h=random.randint(50,205); w=random.randint(20,35);rect(x,455-h,x+w,455,ink)
   if i%3==0:rect(x+w*.35,443-h,x+w*.6,455-h,ink)
   for j in range(1,h//16):
    for k in range(1,int(w//10)):rect(x+k*8,455-h+j*13,x+k*8+2,455-h+j*13+4,paper)
  rect(681,172,713,455,ink);poly([(681,172),(697,145),(713,172)],ink)
  poly([(460,575),(760,575),(703,614),(512,614)],ink);line([(595,568),(595,391)],ink,5)
  for a,b in [(400,453),(457,509),(514,566)]:poly([(592,a),(490,b),(592,b)],accent);poly([(598,a+8),(703,b),(598,b)],accent)
 elif city=='bangkok':
  for x,h in [(440,165),(525,220),(620,346),(716,220),(806,165)]:
   for j in range(7):
    width=(65 if h>300 else 44)*(1-j/8);y=455-h*j/7
    poly([(x-width,y),(x-width*.83,y-h/7),(x+width*.83,y-h/7),(x+width,y)],paper)
    line([(x-width*.8,y-h/7+3),(x+width*.8,y-h/7+3)],accent,4)
   poly([(x-7,455-h),(x,421-h),(x+7,455-h)],accent)
  poly([(396,565),(780,565),(708,601),(471,601)],ink);poly([(495,559),(545,505),(619,505),(650,559)],accent);line([(765,567),(885,638)],ink,4)
 elif city=='busan':
  for i in range(29):
   x=320+(i%10)*65;y=269+(i//10)*43-random.randint(0,35)
   rect(x,y,x+45,y+30,paper if i%3 else accent);poly([(x-5,y),(x+22,y-15),(x+50,y)],ink)
   rect(x+10,y+9,x+20,y+21,water);rect(x+30,y+11,x+40,y+17,water)
  line([(260,486),(960,486)],paper,12)
  for x in [440,785]:
   line([(x-13,515),(x-13,305),(x+13,305),(x+13,515)],paper,8)
  for x in range(271,960,20):
   y=305+120*(1-((x-612)/175)**2) if 440<=x<=785 else 305+0.7*min(abs(x-440),abs(x-785))
   y=min(479,y);line([(x,y),(x,483)],paper,2)
  line([(x,min(479,305+120*(1-((x-612)/175)**2) if 440<=x<=785 else 305+.7*min(abs(x-440),abs(x-785)))) for x in range(270,961,5)],paper,4)
 elif city=='kyushu':
  poly([(220,390),(478,110),(580,210),(660,172),(900,455)],far)
  poly([(409,185),(478,110),(551,184),(518,167),(475,198),(453,169)],paper)
  rect(0,481,1000,700,paper)
  for y in [545,560,630]:line([(0,y),(1000,y)],ink,3)
  for i in range(4):
   x=350+i*128;rect(x,425,x+117,535,ink);rect(x+5,440,x+112,481,paper);rect(x+8,490,x+109,510,accent)
   for j in range(3):rect(x+12+j*34,447,x+38+j*34,473,water)
   ellipse(x+17,522,x+35,540,ink);ellipse(x+77,522,x+95,540,ink)
  poly([(828,425),(885,461),(896,535),(828,535)],ink);poly([(835,437),(870,463),(835,463)],paper)
 for i in range(10):
  x=random.randint(15,330);y=random.randint(30,250);line([(x,y),(x+random.randint(26,75),y)],paper,2)
 # gentle texture via uniform noise
 im=im.resize((W,H),Image.Resampling.LANCZOS); noise=Image.effect_noise((W,H),7).convert('RGB'); im=Image.blend(im,noise,.055)
 im.save(P/(city+'.webp'),quality=83,method=6)
render('hongkong',('#f6e9d4','#e8b8a1','#b05b58','#693d45','#9c6970','#e34b45'))
render('bangkok',('#fff0cb','#ecd795','#c69c50','#785137','#45948d','#d88938'))
render('busan',('#f5e8d6','#b8d9ce','#6caaa0','#286d62','#477d87','#ee896a'))
render('kyushu',('#f1f0e7','#bbd5e4','#7799b6','#285474','#92b2ba','#e98b63'))
render('generic',('#f6eada','#d5d9d1','#a4aaa2','#576d76','#8bafba','#e6a46d'))
