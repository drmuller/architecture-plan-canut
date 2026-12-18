"""Render catalogue cards from the app's own factories. Requires Playwright and Chromium."""
import base64
import hashlib
import shutil
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

dist = Path(__file__).resolve().parents[1] / 'dist'
render = """
() => {
 const atlas=document.createElement('canvas'), ctx=atlas.getContext('2d');
 const columns=4, rows=Math.ceil(library.length/columns);
 atlas.width=300*columns; atlas.height=200*rows;
 const gl=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
 gl.setSize(600,400);
 const studio=new THREE.Scene();
 studio.environment=scene.environment;
 studio.environmentIntensity=.45;
 const sun=new THREE.DirectionalLight(0xfff6e8,2);
 sun.position.set(3,5,4);
 studio.add(sun,new THREE.HemisphereLight(0xfffaff,0xdacdbb,1.35));
 const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,50);
 library.forEach(([id],i)=>{
  const model=furnitureFactories.get(id).make();
  if(id==='turntable')model.getObjectByName('dust-cover').rotation.x=-1.24;
  studio.add(model);
  const bounds=new THREE.Box3().setFromObject(model,true);
  const center=bounds.getCenter(new THREE.Vector3());
  const direction=id==='print-kusama'?[1,.25,.35]:[.57,id.startsWith('rug-')?1.65:.55,1];
  camera.position.copy(center).addScaledVector(new THREE.Vector3(...direction),6);
  camera.lookAt(center);camera.updateMatrixWorld();
  const box=bounds.applyMatrix4(camera.matrixWorldInverse);
  const half=Math.max(box.max.x/1.5,box.max.y)*1.09;
  camera.left=-1.5*half;camera.right=1.5*half;
  camera.bottom=-half;camera.top=half;camera.updateProjectionMatrix();
  gl.render(studio,camera);
  ctx.drawImage(gl.domElement,i%columns*300,Math.floor(i/columns)*200,300,200);
  studio.remove(model);
 });
 gl.dispose();
 return [library.map(row=>row[0]),atlas.toDataURL('image/webp',.94).split(',')[1]];
}
"""

def expose_factories(route):
    response = route.fetch()
    route.fulfill(response=response, body=response.text()+'\nwindow.renderCards='+render)

with ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(dist))) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page()
    page.route('https://**', lambda route: route.abort())
    page.route('**/app.js*', expose_factories)
    page.add_init_script('window.requestAnimationFrame = fn => {if(fn.name!=="frame")setTimeout(fn,16)}')
    page.goto(f'http://127.0.0.1:{server.server_port}/?quality=standard')
    ids, data = page.evaluate('renderCards()')
    browser.close()
    server.shutdown()

(dist/'furniture.webp').write_bytes(base64.b64decode(data))
marker = '/* Generated furniture previews */'
css = dist/'style.css'
end = '/* End furniture previews */'
before, _, after = css.read_text().partition(marker)
rules = [before.rstrip(), marker]
version = hashlib.sha256((dist/'furniture.webp').read_bytes()).hexdigest()[:12]
rows = (len(ids)+3)//4
rules.append(f'#products i{{background:url(furniture.webp?v={version}) no-repeat;background-size:400% {rows*100}%}}')
for i, key in enumerate(ids):
    rules.append(f'#products [data-product="{key}"] i{{background-position:{i%4*100/3:.6f}% {i//4*100/(rows-1):.6f}%}}')
rules.extend([end, after.partition(end)[2].strip()])
css.write_text('\n'.join(rules).rstrip()+'\n')
