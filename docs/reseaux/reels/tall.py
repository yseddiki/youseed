import sys
from PIL import Image, ImageStat
im=Image.open(sys.argv[1]).convert('RGB')
def flat(box):
  m=ImageStat.Stat(im.crop(box)).median; return tuple(int(x) for x in m)
c=Image.new('RGB',(1080,1920),flat((0,0,1080,4)))
c.paste(Image.new('RGB',(1080,960),flat((0,1346,1080,1350))),(0,960))
c.paste(im,(0,285))
c.save(sys.argv[2],quality=95)
