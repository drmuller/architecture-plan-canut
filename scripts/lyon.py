"""Rebuild the window scenery from IGN Géoplateforme. Requires NumPy and Pillow.
Run python3 scripts/lyon.py CACHE_DIR. No geographic services are needed at runtime.
"""
from pathlib import Path
import math, json, sys, base64, io, urllib.request
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

cache=Path(sys.argv[1])
cache.mkdir(exist_ok=True,parents=True)
def fetch(name,url):
    path=cache/name
    if not path.exists():
        with urllib.request.urlopen(url,timeout=120) as response:
            data=response.read()
        if data.startswith(b'<'):
            raise ValueError(data[:300])
        path.write_bytes(data)
    return path

# EPSG:3857 anchored at SITE. Match the SE corner of IGN 27386803
# to the end of the window wall (14.185,9.103) in the model.
X,Y,K=538455.71655,5744712.17925,.69745
angle=math.radians(2)
c,s=math.cos(angle),math.sin(angle)
ox,oz=13.18,9.30
# Ground at the street corner, plus one 4.30 m storey and the 0.254 m floor build-up:
# the apartment is on the first floor.
floor=round(247.2+4.3+.254,3)
def world(x,z):
    return (x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c
def local(x,y,*_):
    east,south=(x-X)*K,(Y-y)*K
    return round(ox+c*east+s*south,2),round(oz-s*east+c*south,2)
def raster(name,radius,n,layer='ORTHOIMAGERY.ORTHOPHOTOS'):
    image=name.endswith('jpg')
    fmt='image/jpeg' if image else 'image/x-bil;bits=32'
    r=radius/K
    file=fetch(name,f'https://data.geopf.fr/wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS={layer}&STYLES=normal&CRS=EPSG:3857&BBOX={X-r},{Y-r},{X+r},{Y+r}&WIDTH={n}&HEIGHT={n}&FORMAT={fmt}')
    if image:
        return np.asarray(Image.open(file).convert('RGB'))
    return np.fromfile(file,'<f4').reshape(n,n)
def webp(array,quality):
    stream=io.BytesIO()
    Image.fromarray(array).save(stream,'WEBP',quality=quality)
    return 'data:image/webp;base64,'+base64.b64encode(stream.getvalue()).decode()

lidar='IGNF_LIDAR-HD_MNS_ELEVATION.ELEVATIONGRIDCOVERAGE.LAMB93'
dem='ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES'
ground=raster('ground',200,400,dem)
surface=raster('near',200,800,lidar)
ortho=raster('localjpg',170,1536)
data=json.loads(fetch('lyon.json','https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=BDTOPO_V3:batiment&BBOX=538097,5744354,538814,5745071,EPSG:3857&SRSNAME=EPSG:3857&OUTPUTFORMAT=application/json').read_text())
blocks=[]
for f in data['features']:
    # The model spans two IGN polygons. The western return of 27386804
    # crosses bedroom 1 and its back wing reaches the shower room.
    if f['id'] in {'batiment.27386803','batiment.27386804'}:
        continue
    p=f['properties']
    for polygon in f['geometry']['coordinates']:
        rings=[[local(*q) for q in ring[:-1]] for ring in polygon]
        if min(math.hypot(x-10,z-7) for x,z in rings[0])>133:
            continue
        mask=Image.new('L',(800,800))
        for i,ring in enumerate(rings):
            ImageDraw.Draw(mask).polygon([tuple(400+2*v for v in world(x,z)) for x,z in ring],fill=int(i==0))
        inside=np.asarray(mask,dtype=bool)
        if not inside.any(): continue
        base=p['altitude_minimale_sol'] or float(np.median(ground[inside[::2,::2]]))
        top=p['altitude_minimale_toit'] or (base+p['hauteur'] if p['hauteur'] else np.percentile(surface[inside],65))
        if not 1<top-base<100: continue
        blocks.append([round(float(base)-floor,1),round(float(top)-floor,1),rings])

# Cylindrical panorama. Each column traces the top visible samples along
# one ray. Depth gaps on vertical faces use muted plaster under roof colours.
width=8192
scale=width/(2*math.pi)
top=340
pan=np.zeros((800,width,4),dtype=np.uint8)
horizon=np.full(width,800)
angles=(np.arange(width)+.5)/scale
ex,ez=world(10,7)
dx,dz=np.sin(angles-angle),np.cos(angles-angle)
def project(height,colour,res,distances):
    n=len(height)
    for r in distances:
        x=((ex+dx*r)/res+n/2).astype(int)
        z=((ez+dz*r)/res+n/2).astype(int)
        h=height[z,x]
        # Leave space for the separate 3D Part-Dieu landmarks, retaining
        # lower rooftops as a foreground mask for their bases.
        if 1800<r<2750:
            for e,d in [(1086,1538),(1298,1794),(1559,1659),(1700,2010),(1452,2048)]:
                if abs(math.hypot(e,d)-r)<60:
                    inside=((x-n/2)*res-e)**2+((z-n/2)*res-d)**2<45**2
                    h[inside]=np.minimum(h[inside],192)
        row=np.clip(np.rint(top-(h-floor-1.6)*scale/r),0,800).astype(int)
        ids=np.where((row<horizon)&(h>100)&(h<600))[0]
        if not ids.size:continue
        rgb=colour[z[ids],x[ids]].astype(float)
        haze=1-math.exp(-r/3700)
        rgb=(rgb*1.14+12)*(1-haze)+np.array([188,202,218])*haze
        for i,shade in zip(ids,np.clip(rgb,0,255).astype('uint8')):
            y=row[i]; end=horizon[i]
            pan[y:end,i,:3]=shade
            pan[y:end,i,3]=255
            if end-y>4:
                wall=shade*.43+np.array([102,99,94])
                pan[y+2:end,i,:3]=wall
                step=max(2,round(3.2*scale/r))
                if (int((i*r/scale)/1.4)%2):
                    pan[y+3:end:step,i,:3]=wall*.67
        horizon[ids]=row[ids]
project(raster('mid',950,1900,lidar),raster('midjpg',950,1900),1,np.arange(125,930,.75))
project(raster('far',5000,2500,dem+'.MNS'),raster('farjpg',5000,2500),4,np.arange(930,4950,3))
assert horizon.min()>0 and horizon.max()<700
grid=np.linspace(-150,150,101)
east,south=world(grid[None,:]+10,grid[:,None]+7)
terrain=ground[(200+south).astype(int),(200+east).astype(int)]
# Illustrative window lights. Keep them below the measured skyline.
rng=np.random.default_rng(2026)
y,x=np.nonzero((pan[:,:,3]>0)&(np.arange(800)[:,None]<horizon+140)&
               (rng.random((800,width))<.021))
lights=np.zeros((800,width,3),dtype=np.uint8)
lights[y,x]=rng.choice([[255,191,104],[199,134,83],[255,226,180],[181,204,238]],size=len(y))
lights=np.asarray(Image.fromarray(lights).filter(ImageFilter.GaussianBlur(.52)))
scene=dict(lights=webp(lights,86),blocks=blocks,terrain=np.rint((terrain-floor)*10).astype(int).flatten().tolist(),
           skyline=webp(pan,88),aerial=webp(ortho,80),horizon=(top-horizon.reshape(-1,4).min(axis=1)).tolist())
out=Path(__file__).resolve().parents[1]/'dist/lyon-data.js'
out.write_text('// IGN BD TOPO, BD ORTHO, LiDAR HD and RGE ALTI. Licence Ouverte 2.0. See scripts/lyon.py.\n// Heights are metres above the apartment floor, which stands at FLOOR_ALTITUDE (NGF).\nexport const FLOOR_ALTITUDE='+str(floor)+';\nexport const LYON='+json.dumps(scene,separators=(',',':'))+';\n')
print(len(blocks),'blocks',out.stat().st_size,'bytes',horizon.min(),horizon.max())
