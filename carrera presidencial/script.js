// --- CONFIGURACIÓN DE LA ESCENA ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB); // Cielo

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gameCanvas'), antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);

let gameStarted = false;
let speed = 0.25;
const lanes = [-3, -1, 1, 3];
let currentLane = 1;

// --- ELEMENTOS DEL JUEGO ---
// Jugador (Keiko)
const playerGroup = new THREE.Group();
const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.2, 0.4), new THREE.MeshBasicMaterial({ color: 0x00ff00 }));
playerGroup.add(body);
playerGroup.position.set(lanes[currentLane], 0.6, 0);
scene.add(playerGroup);

// Suelo (Calle)
const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 2000), new THREE.MeshBasicMaterial({ color: 0x333333 }));
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// --- CONTROLES ---
// Teclado
window.addEventListener('keydown', (e) => {
    if (!gameStarted) return;
    if (e.key === 'ArrowLeft' && currentLane > 0) currentLane--;
    if (e.key === 'ArrowRight' && currentLane < 3) currentLane++;
    playerGroup.position.x = lanes[currentLane];
});

// Táctil (Swipe)
let touchStartX = 0;
window.addEventListener('touchstart', (e) => touchStartX = e.touches[0].clientX);
window.addEventListener('touchend', (e) => {
    if (!gameStarted) return;
    let deltaX = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(deltaX) > 50) {
        if (deltaX < 0 && currentLane > 0) currentLane--;
        if (deltaX > 0 && currentLane < 3) currentLane++;
        playerGroup.position.x = lanes[currentLane];
    }
});

// --- LÓGICA DE JUEGO ---
const menu = document.getElementById('menu');
menu.addEventListener('click', () => {
    gameStarted = true;
    menu.style.display = 'none';
});

let obstacles = [];
function spawnObstacle() {
    if (!gameStarted) return;
    // Creamos un "camión" (rojo)
    const geo = new THREE.BoxGeometry(1.4, 1, 2.5);
    const mat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
    const obs = new THREE.Mesh(geo, mat);
    obs.position.set(lanes[Math.floor(Math.random() * 4)], 0.5, -70);
    scene.add(obs);
    obstacles.push(obs);
}
setInterval(spawnObstacle, 1200);

// --- BUCLE DE ANIMACIÓN ---
function animate() {
    requestAnimationFrame(animate);

    if (gameStarted) {
        speed += 0.0002; // Aumento gradual de velocidad
        obstacles.forEach((obs, index) => {
            obs.position.z += speed;

            // Detección de colisión
            if (obs.position.z > -1 && obs.position.z < 0.5 && Math.abs(obs.position.x - playerGroup.position.x) < 0.5) {
                gameStarted = false;
                menu.innerHTML = "<h1>¡ARRESTADA!</h1><button onclick='location.reload()'>Reiniciar</button>";
                menu.style.display = 'block';
            }

            // Limpieza de objetos pasados
            if (obs.position.z > 5) {
                scene.remove(obs);
                obstacles.splice(index, 1);
            }
        });
    }

    camera.position.set(0, 3, 7);
    camera.lookAt(0, 0, -5);
    renderer.render(scene, camera);
}

animate();