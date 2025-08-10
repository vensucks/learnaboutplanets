// script.js - Three.js scene with labels + Netlify function news proxy
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js';

const PLANETS = [
  {name: 'Mercury', tex: 'textures/mercury.png', dist: -6.5},
  {name: 'Venus', tex: 'textures/venus.png', dist: -4.5},
  {name: 'Earth', tex: 'textures/earth.png', dist: -2.5},
  {name: 'Mars', tex: 'textures/mars.png', dist: -0.5},
  {name: 'Jupiter', tex: 'textures/jupiter.png', dist: 2.5},
  {name: 'Saturn', tex: 'textures/saturn.png', dist: 5},
  {name: 'Uranus', tex: 'textures/uranus.png', dist: 7.5},
  {name: 'Neptune', tex: 'textures/neptune.png', dist: 10}
];

const container = document.getElementById('canvas-container');
const selectedEl = document.getElementById('selected');
const infoEl = document.getElementById('info');
const articlesEl = document.getElementById('articles');
const notesEl = document.getElementById('notes');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
camera.position.z = 14;
const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(window.devicePixelRatio ? window.devicePixelRatio : 1);
container.appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 0.8);
scene.add(hemi);
const point = new THREE.PointLight(0xffffff, 1.0);
point.position.set(10, 10, 10);
scene.add(point);

window.addEventListener('resize', onWindowResize);
function onWindowResize(){
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
}

const loader = new THREE.TextureLoader();
const planetGroup = new THREE.Group();
scene.add(planetGroup);

const planets = [];
for(const p of PLANETS){
  const tex = loader.load(p.tex);
  const geom = new THREE.SphereGeometry(1.1, 48, 48);
  const mat = new THREE.MeshStandardMaterial({map: tex});
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.x = p.dist;
  mesh.userData.name = p.name;
  planetGroup.add(mesh);
  planets.push(mesh);
}

// Add simple HTML labels
const labelContainer = document.createElement('div');
labelContainer.style.position = 'absolute';
labelContainer.style.pointerEvents = 'none';
labelContainer.style.top = '12px';
labelContainer.style.left = '12px';
labelContainer.style.right = '12px';
labelContainer.style.height = 'inherit';
container.appendChild(labelContainer);

// Raycasting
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

function onPlanetSelected(name){
  selectedEl.textContent = name;
  // show facts (fetched from local JSON)
  fetch('facts.json').then(r=>r.json()).then(data=>{
    const f = data[name];
    infoEl.innerHTML = `<strong>Mass:</strong> ${f.mass}<br/><strong>Radius:</strong> ${f.radius}<br/><strong>Distance from Sun:</strong> ${f.distance_from_sun}`;
  });
  fetchNewsForPlanet(name);
}

async function fetchNewsForPlanet(planetName){
  articlesEl.innerHTML = '<div class="article">Loading articles…</div>';
  notesEl.textContent = 'Note: This demo uses a Netlify function to proxy NewsAPI requests. See README to set it up.';
  try{
    const q = `${planetName} planet OR astronomy OR NASA OR discovery`;
    // Call Netlify function (deployed at /.netlify/functions/news-proxy) or when testing locally use /api/news
    const url = `/api/news?q=${encodeURIComponent(q)}`;
    const resp = await fetch(url);
    if(!resp.ok){
      const txt = await resp.text();
      articlesEl.innerHTML = `<div class="article">Error from proxy: ${resp.status} — ${txt}</div>`;
      return;
    }
    const data = await resp.json();
    if(!data.articles || data.articles.length === 0){
      articlesEl.innerHTML = '<div class="article">No recent articles found.</div>';
      return;
    }
    articlesEl.innerHTML = '';
    data.articles.forEach(a=>{
      const div = document.createElement('div');
      div.className = 'article';
      div.innerHTML = `<h4>${a.title}</h4><p>${a.description || ''}</p><a class="read" href="${a.url}" target="_blank">Read →</a>`;
      articlesEl.appendChild(div);
    });
  }catch(err){
    articlesEl.innerHTML = '<div class="article">Error fetching news. Check console.</div>';
    console.error(err);
  }
}

function animate(){
  requestAnimationFrame(animate);
  planets.forEach((pl,i)=> pl.rotation.y += 0.002 + i*0.0003);
  planetGroup.rotation.y += 0.0006;
  renderer.render(scene, camera);
}
animate();
