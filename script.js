// script.js - Three.js 3D planets + NewsAPI hookup
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js';

const PLANETS = [
  {name: 'Mercury', tex: 'textures/mercury.png', dist: -4},
  {name: 'Venus', tex: 'textures/venus.png', dist: -2.5},
  {name: 'Earth', tex: 'textures/earth.png', dist: 0},
  {name: 'Mars', tex: 'textures/mars.png', dist: 2.5},
  {name: 'Jupiter', tex: 'textures/jupiter.png', dist: 5},
  {name: 'Saturn', tex: 'textures/saturn.png', dist: 7.5},
  {name: 'Uranus', tex: 'textures/uranus.png', dist: 9.5},
  {name: 'Neptune', tex: 'textures/neptune.png', dist: 11}
];

// ------------------ Basic UI refs ------------------
const container = document.getElementById('canvas-container');
const selectedEl = document.getElementById('selected');
const articlesEl = document.getElementById('articles');

// ------------------ Scene setup ------------------
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
camera.position.z = 12;
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(window.devicePixelRatio ? window.devicePixelRatio : 1);
container.appendChild(renderer.domElement);

// lighting
const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.8);
scene.add(hemi);
const point = new THREE.PointLight(0xffffff, 1.0);
point.position.set(5, 10, 7);
scene.add(point);

// resize handling
window.addEventListener('resize', onWindowResize);
function onWindowResize(){
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
}

// ------------------ Create planets ------------------
const loader = new THREE.TextureLoader();
const planetGroup = new THREE.Group();
scene.add(planetGroup);

const planets = [];
for(const p of PLANETS){
  const tex = loader.load(p.tex);
  const geom = new THREE.SphereGeometry(0.9, 32, 32);
  const mat = new THREE.MeshStandardMaterial({map: tex});
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.x = p.dist;
  mesh.userData.name = p.name;
  planetGroup.add(mesh);
  planets.push(mesh);
}

// subtle orbit rotation for group
planetGroup.rotation.y = 0.2;

// ------------------ Orbit controls-ish simple auto-rotate ------------------
let isDragging = false;
let previousMousePosition = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e)=>{
  isDragging = true;
  previousMousePosition = { x: e.clientX, y: e.clientY };
});
window.addEventListener('pointerup', ()=> isDragging = false);
window.addEventListener('pointermove', (e)=>{
  if(!isDragging) return;
  const deltaX = e.clientX - previousMousePosition.x;
  planetGroup.rotation.y += deltaX * 0.005;
  previousMousePosition = { x: e.clientX, y: e.clientY };
});

// ------------------ Raycast click detection ------------------
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

renderer.domElement.addEventListener('click', (evt)=>{
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((evt.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = - ((evt.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(planets);
  if(hits.length > 0){
    const hit = hits[0].object;
    onPlanetSelected(hit.userData.name);
  }
});

// ------------------ Selection handler ------------------
function onPlanetSelected(name){
  selectedEl.textContent = name;
  fetchNewsForPlanet(name);
}

// ------------------ News fetch (replace with your key) ------------------
async function fetchNewsForPlanet(planetName){
  articlesEl.innerHTML = '<div class="article">Loading...</div>';
  const NEWSAPI_KEY = 'REPLACE_WITH_YOUR_NEWSAPI_KEY';
  if(NEWSAPI_KEY === 'REPLACE_WITH_YOUR_NEWSAPI_KEY'){
    articlesEl.innerHTML = '<div class="article"><strong>Setup:</strong> Open <code>script.js</code> and add your NewsAPI key to NEWSAPI_KEY variable. Then redeploy.</div>';
    return;
  }
  try{
    const q = encodeURIComponent(planetName + ' planet OR astronomy OR NASA OR discovery');
    const url = `https://newsapi.org/v2/everything?q=${q}&pageSize=6&sortBy=publishedAt&apiKey=${NEWSAPI_KEY}`;
    const resp = await fetch(url);
    const data = await resp.json();
    if(!data.articles || data.articles.length === 0){
      articlesEl.innerHTML = '<div class="article">No recent articles found.</div>';
      return;
    }
    articlesEl.innerHTML = '';
    for(const a of data.articles){
      const div = document.createElement('div');
      div.className = 'article';
      div.innerHTML = `<h4>${a.title}</h4><p>${a.description || ''}</p><a class="read" href="${a.url}" target="_blank">Read →</a>`;
      articlesEl.appendChild(div);
    }
  }catch(err){
    articlesEl.innerHTML = '<div class="article">Error fetching news. Check console for details.</div>';
    console.error(err);
  }
}

// ------------------ Animate ------------------
function animate(){
  requestAnimationFrame(animate);
  // rotate planets individually
  planets.forEach((pl, i) => pl.rotation.y += 0.004 + i*0.0005 );
  planetGroup.rotation.y += 0.0005;
  renderer.render(scene, camera);
}
animate();
