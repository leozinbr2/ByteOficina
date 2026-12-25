import * as THREE from './vendor/three.module.js';

const catalog = {
  computer: [
    ['Gabinete', 'case'], ['Placa-mãe', 'board'], ['Processador', 'cpu'],
    ['Memória RAM', 'ram'], ['Placa de vídeo', 'gpu'], ['Fonte', 'psu'],
    ['SSD', 'ssd'], ['Cooler do processador', 'cooler'], ['Ventoinhas', 'fans']
  ],
  notebook: [
    ['Carcaça', 'case'], ['Tela', 'screen'], ['Placa-mãe', 'board'],
    ['Processador', 'cpu'], ['Memória RAM', 'ram'], ['Bateria', 'battery'],
    ['SSD', 'ssd'], ['Cooler', 'cooler'], ['Teclado', 'keyboard']
  ]
};
let scene, camera, renderer, root, raycaster, pointer, frame, selected = new Set(), device = 'computer', host;
let parts = [];
const mat = (color, metalness=.25, roughness=.48) => new THREE.MeshStandardMaterial({color, metalness, roughness});
const materials = {
  dark: mat('#172235', .72, .32), edge: mat('#52677f', .7, .3), board: mat('#126044', .25, .65),
  chip: mat('#252b35', .8, .28), gold: mat('#c69a42', .72, .28), blue: mat('#176db0', .55, .32),
  fan: mat('#303c4d', .65, .3), silver: mat('#aab7c8', .8, .26), battery: mat('#28384b', .25, .5),
  screen: new THREE.MeshStandardMaterial({color:'#0d2038',metalness:.25,roughness:.2,emissive:'#071a30',emissiveIntensity:.45})
};
function mesh(geometry, material, name, pos, size){
  const m = new THREE.Mesh(geometry, material); m.name=name; m.position.set(...pos); if(size)m.scale.set(...size);
  m.castShadow=true; m.receiveShadow=true; root.add(m); if(name!=='Gabinete'&&name!=='Carcaça')parts.push(m); return m;
}
function box(name,pos,size,material=materials.dark){return mesh(new THREE.BoxGeometry(...size),material,name,pos)}
function cylinder(name,pos,r,h,material=materials.fan,segments=32,rotation=[0,0,0]){const m=mesh(new THREE.CylinderGeometry(r,r,h,segments),material,name,pos);m.rotation.set(...rotation);return m}
function buildDesktop(){
  box('Gabinete',[0,0,0],[4.4,2.9,2.4],materials.dark);
  box('Chassi interno',[0,0,.9],[3.95,2.48,.12],materials.edge);
  box('Placa-mãe',[-.25,.05,1.02],[2.25,1.72,.13],materials.board);
  box('Processador',[-.35,.38,1.13],[.62,.62,.18],materials.chip);
  box('Dissipador',[-.35,.78,1.22],[.9,.25,.22],materials.silver);
  for(let i=0;i<2;i++){box('Memória RAM',[.42,.48+i*.28,1.17],[.16,.78,.12],materials.gold)}
  box('Placa de vídeo',[.1,-.72,1.15],[2.2,.48,.24],materials.blue);
  for(let i=0;i<2;i++){cylinder('Ventoinhas',[.0+i*.8,-.72,1.29],.19,.06,materials.fan,32,[Math.PI/2,0,0])}
  box('Fonte',[1.42,-.88,.48],[1.1,.72,.65],materials.edge);
  box('SSD / HD',[-1.42,-.92,1.08],[.78,.34,.12],materials.silver);
  for(let i=0;i<3;i++){cylinder('Cooler do processador',[-1.55+i*1.5,1.0,.2],.48,.16,materials.fan,40,[Math.PI/2,0,0]);cylinder('Ventoinhas',[-1.55+i*1.5,1.0,.29],.12,.18,materials.edge,24,[Math.PI/2,0,0])}
}
function buildNotebook(){
  box('Carcaça',[0,-.2,0],[4.2,.24,2.7],materials.silver);
  box('Teclado',[0,-.045,-.2],[3.45,.07,1.45],materials.dark);
  for(let r=0;r<4;r++)for(let c=0;c<12;c++)box('Teclado',[ -1.48+c*.27,.02,.45-r*.25],[.19,.035,.14],materials.edge);
  box('Tela',[0,1.18,-1.22],[4.15,2.45,.16],materials.edge);
  box('Tela',[0,1.18,-1.12],[3.92,2.22,.035],materials.screen);
  box('Placa-mãe',[-.55,.12,-.05],[1.65,.12,1.22],materials.board);
  box('Processador',[-.55,.24,-.18],[.48,.12,.48],materials.chip);
  box('Memória RAM',[.35,.2,-.22],[.18,.09,.82],materials.gold);
  box('Bateria',[.2,.08,.86],[2.9,.16,.42],materials.battery);
  box('SSD',[-1.35,.16,-.65],[.78,.12,.3],materials.silver);
  cylinder('Cooler',[1.22,.18,-.58],.42,.15,materials.fan,40);
  cylinder('Cooler',[1.22,.28,-.58],.13,.08,materials.edge,24);
}
function render(){if(!renderer||!host)return;renderer.setSize(host.clientWidth,host.clientHeight,false);camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();renderer.render(scene,camera)}
function animate(){frame=requestAnimationFrame(animate);if(root&&!dragging)root.rotation.y+=.0018;renderer.render(scene,camera)}
let dragging=false,lastX=0,lastY=0;
function selectPart(name){if(!name)return;window.ByteOficinaPartToggle?.(name);}
function build(){
  if(frame)cancelAnimationFrame(frame);if(renderer){renderer.dispose();host.innerHTML=''}
  host=document.querySelector('#modelStage');if(!host)return;
  scene=new THREE.Scene();scene.background=new THREE.Color('#0b1728');scene.fog=new THREE.Fog('#0b1728',10,22);
  camera=new THREE.PerspectiveCamera(38,host.clientWidth/Math.max(1,host.clientHeight),.1,100);camera.position.set(6,5,7);camera.lookAt(0,0,0);
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight('#c8e5ff','#152033',2));const key=new THREE.DirectionalLight('#ffffff',3.2);key.position.set(5,8,6);key.castShadow=true;scene.add(key);const rim=new THREE.PointLight('#168bff',45);rim.position.set(-5,2,-4);scene.add(rim);
  root=new THREE.Group();scene.add(root);parts=[];device==='computer'?buildDesktop():buildNotebook();
  const floor=new THREE.Mesh(new THREE.CircleGeometry(5,64),new THREE.MeshStandardMaterial({color:'#102039',roughness:.9}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.65;floor.receiveShadow=true;scene.add(floor);
  raycaster=new THREE.Raycaster();pointer=new THREE.Vector2();renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});
  renderer.domElement.addEventListener('pointermove',e=>{if(dragging){root.rotation.y+=(e.clientX-lastX)*.009;root.rotation.x+=(e.clientY-lastY)*.004;root.rotation.x=Math.max(-.35,Math.min(.45,root.rotation.x));lastX=e.clientX;lastY=e.clientY}});
  renderer.domElement.addEventListener('pointerup',e=>{dragging=false;const rect=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-rect.left)/rect.width)*2-1;pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(parts,false)[0];if(hit)selectPart(hit.object.name)});
  window.addEventListener('resize',render);render();animate();syncSelection();
}
function syncSelection(){parts.forEach(p=>{const on=selected.has(p.name);if(p.material?.emissive){p.material.emissive.set(on?'#087bd4':'#000000');p.material.emissiveIntensity=on ? .45 : 0}})}
window.ByteOficina3D={setDevice(value){device=value;build()},setSelected(values){selected=new Set(values||[]);syncSelection()},refresh:build};
window.addEventListener('byteoficina:3d-ready',()=>build());
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
