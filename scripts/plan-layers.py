"""Rebuild vector layers from IVRY_DET_Ind1-1.pdf with PyMuPDF."""
from collections import defaultdict
from pathlib import Path
import sys
import fitz
import html

doc=fitz.open(sys.argv[1])
# Drawing coordinates in PDF points. Existing sheet registered at the lower
# left exterior wall, checked against the opposite facade. DET 20.1 symbols
# in electrical.js use 1.55 drawing units per PDF point.
layers=defaultdict(list)
networks={(0,128,96):'soil',(128,0,128):'waste',
          (0,74,147):'cold',(228,0,6):'hot',(255,210,0):'heating',(255,128,0):'air'}
for page in (2,4,6,8):
    sheet=doc[page-1]
    dx,dy=(-.03,-10.46) if page==2 else (0,0)
    def xy(p):
        return f'{p.x+dx:.2f} {p.y+dy:.2f}'
    for path in sheet.get_drawings():
        r=path['rect']
        if r.x0<48 or r.x1>932 or r.y0+dy<123 or r.y1+dy>697:continue
        color=tuple(round(c*255) for c in path['color'] or ())
        if page in (2,4):
            if color!=(0,0,0) or max(r.width,r.height)<1.4:continue
            layer='before' if page==2 else 'after'
        elif color in networks:
            layer=networks[color] if page==6 else 'wires'
        else:continue
        prev=None
        for op,*pts in path['items']:
            if prev!=pts[0]:layers[layer].append('M'+xy(pts[0]))
            layers[layer].append(('L' if op=='l' else 'C')+' '.join(map(xy,pts[1:])))
            prev=pts[-1]
    if page in (2,4):
        for block in sheet.get_text('dict')['blocks']:
            for line in block.get('lines',[]):
                for span in line['spans']:
                    x,y=span['origin']
                    text=span['text'].strip()
                    if 65<x<925 and 140<y+dy<690 and text and span['size']>=6:
                        angle=-90 if line['dir'][1]<-.9 else 0
                        layers['labels'+str(page)].append(f'<text transform="translate({x+dx:.1f} {y+dy:.1f}) rotate({angle})" font-size="{span["size"]:.1f}">{html.escape(text)}</text>')
import json
out=Path(__file__).resolve().parents[1]/'dist'/'plan-layers.js'
out.write_text('// Generated from DET 00.1, 00.3, 10.1 and 20.1 by scripts/plan-layers.py\nexport const planLayers='+json.dumps({k:''.join(v) for k,v in layers.items()},indent=1)+';\n')
