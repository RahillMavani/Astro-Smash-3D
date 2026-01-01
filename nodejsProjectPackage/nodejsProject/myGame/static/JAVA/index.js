import * as THREE from 'three';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
renderer.setAnimationLoop(animate);

//10,000 Stars will be created
const STAR_COUNT = 10000;

//They will spread across 2000 Units
const STAR_RANGE = 2000;

//Acts as a container to hold their position values
const starGeometry = new THREE.BufferGeometry();
const starVertices = [];

//For Loop to randomly spawn the stars.
for (let i = 0; i < STAR_COUNT; i++) {
    // Random position between -STAR_RANGE and +STAR_RANGE
    const x = (Math.random() - 0.5) * STAR_RANGE * 2;
    const y = (Math.random() - 0.5) * STAR_RANGE * 2;
    const z = (Math.random() - 0.5) * STAR_RANGE * 2;
    //Storing their vaues in starVertices.
    starVertices.push(x, y, z);
}

//Basically tells GPU the positions of each star
starGeometry.setAttribute
    (
        'position',
        new THREE.Float32BufferAttribute(starVertices, 3)
    );

//creating star material
const starMaterial = new THREE.PointsMaterial
    ({
        color: 0xffffff,
        size: 2, // Size of each star point in pixels
        sizeAttenuation: true //Further stars will appear smaller
    });

//Adding them to the scene
const stars = new THREE.Points(starGeometry, starMaterial);
scene.add(stars);

camera.position.z = 5;

//animate function
function animate() {
    // Slower, subtle movement
    stars.rotation.x += 0.0001;
    stars.rotation.y += 0.0002;
    renderer.render(scene, camera);
}

//Responsive window
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', onWindowResize);
