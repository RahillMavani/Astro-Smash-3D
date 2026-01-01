// Importing libraries
import * as THREE from 'three';
import Stats from 'https://unpkg.com/three@0.169.0/examples/jsm/libs/stats.module.js';
import { GLTFLoader } from 'https://unpkg.com/three@0.169.0/examples/jsm/loaders/GLTFLoader.js';
import { manageAsteroids } from './AsteroidManager.js';

//SCENE SETUP

const scene = new THREE.Scene();
// Increased far plane (10000) to see stars and earth from distance
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 10000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
const loader = new THREE.TextureLoader();

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setAnimationLoop(animate);
document.body.appendChild(renderer.domElement);

// Stats setup
let stats = new Stats();
document.body.appendChild(stats.dom);

//AUDIO
let listener;
let engineSound;
let audioLoader;
let earthCollider;

listener = new THREE.AudioListener();
camera.add(listener);

audioLoader = new THREE.AudioLoader();
//Engine hum
engineSound = new THREE.Audio(listener);
audioLoader.load('Audio/engine.mp3', function (buffer) {
  engineSound.setBuffer(buffer);
  engineSound.setLoop(true);   // should loop
  engineSound.setVolume(0.5);  // volume
});
//Collision sound
earthCollider = new THREE.Audio(listener);
audioLoader.load('Audio/earthCollision.mp3', function (buffer) {
  earthCollider.setBuffer(buffer);
  earthCollider.setVolume(0.5);  // volume
});

//LIGHTING
// High intensity (3.0) needed to make the Earth look bright against space
const dirLight = new THREE.DirectionalLight(0xffffff, 3.0);
dirLight.position.set(-2, 0.5, 1.5);
scene.add(dirLight);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);
scene.add(ambientLight);


//HealthBar for earth

let earthHealth = 110;

setInterval(function () {
  let healthVar = document.getElementById("health");
  healthVar.value = earthHealth;
}, 1);

//HealthBar for ship
let shipHealth = 115;

setInterval(function () {
  let healthVar = document.getElementById("health_p");
  healthVar.value = shipHealth;
}, 1);



//STARS

const STAR_COUNT = 10000;
const STAR_RANGE = 5000;
const starGeometry = new THREE.BufferGeometry();
const starVertices = [];
//Random Position
for (let i = 0; i < STAR_COUNT; i++) {
  const x = (Math.random() - 0.5) * STAR_RANGE * 2;
  const y = (Math.random() - 0.5) * STAR_RANGE * 2;
  const z = (Math.random() - 0.5) * STAR_RANGE * 2;
  starVertices.push(x, y, z);
}
//Material
starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
const starMaterial = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 2,
  sizeAttenuation: true
});
const stars = new THREE.Points(starGeometry, starMaterial);
scene.add(stars);


//EARTH GROUP

const earthGrp = new THREE.Group();
// Earth Radius is 10
const geometry = new THREE.IcosahedronGeometry(100, 12);

// Day Texture
const eMaterial = new THREE.MeshStandardMaterial({
  map: loader.load("./Images/earthDay.jpg"),
});
const earthM = new THREE.Mesh(geometry, eMaterial);
earthGrp.add(earthM);

// Night Lights (Transparent + Additive Blending)
const lightsMat = new THREE.MeshBasicMaterial({
  map: loader.load("./Images/earthNight.jpg"),
  transparent: true,
  opacity: 0.6,
  blending: THREE.AdditiveBlending,
});
const lightsMesh = new THREE.Mesh(geometry, lightsMat);
lightsMesh.scale.setScalar(1.002); // Slightly larger to prevent glitching
earthGrp.add(lightsMesh);

// Clouds (Subtle mist)
const cloudMat = new THREE.MeshBasicMaterial({
  map: loader.load("./Images/earthClouds.jpg"),
  transparent: true,
  opacity: 0.1, // Low opacity for realism
  blending: THREE.AdditiveBlending,
});
const cloudMesh = new THREE.Mesh(geometry, cloudMat);
cloudMesh.scale.setScalar(1.003);
earthGrp.add(cloudMesh);

scene.add(earthGrp);


//PLAYER GROUP & CAMERA
const camGrp = new THREE.Group();
camGrp.position.set(50, 0, 0);
scene.add(camGrp);


// Position: Center X, Up 3, Back 6 (Behind the ship)
camera.position.set(0, 3, 6);
camera.rotation.set(-0.2, 0, 0);
camGrp.add(camera);



// Load Spaceship
const gloader = new GLTFLoader().setPath("./Models/");
let spaceShip;
let shipBB;
//Thruster
let thrusterFlame;

gloader.load('spaceShip.glb',
  (gltf) => {
    spaceShip = gltf.scene;
    spaceShip.scale.set(2, 2, 2);

    spaceShip.position.set(0, 0, 0);

    // Rotate 300 degrees to face forward
    spaceShip.rotation.y = 300;

    camGrp.position.set(0, 0, 300);
    camGrp.add(spaceShip);

    // Creating a glowing cone
    const geometry = new THREE.ConeGeometry(0.2, 1, 8); // Width 0.2, Length 1
    const material = new THREE.MeshBasicMaterial({ color: 0xff4500 }); // Orange
    thrusterFlame = new THREE.Mesh(geometry, material);

    // Positioned it behind the ship
    thrusterFlame.position.set(0, 0.5, 3.5); // fitting in back of the ship
    thrusterFlame.rotation.x = Math.PI / 2; //  pointing backwards
    thrusterFlame.visible = false; // Hiding it initially

    //Some collision (Bounding box) and added thruster to the group
    camGrp.add(thrusterFlame);
    shipBB = new THREE.Box3();
    shipBB.setFromObject(spaceShip);
    console.log(shipBB);
  },
  (xhr) => { console.log((xhr.loaded / xhr.total * 100) + '% loaded'); },
  (error) => { console.log("Error loading GLTF: " + error); }
);






//COLLISION ON EARTH
let earthBB = new THREE.Sphere(earthM.position, 100);
console.log(earthBB);

function collisionDetection() {
  if (shipBB && earthBB.intersectsBox(shipBB)) {
    camGrp.position.set(0, 0, 2000); // Teleport back to safe zone
    //Damage both earth and the ship
    earthHealth -= 10;
    shipHealth -= 15;
    //SFX PLAYS
    if (earthCollider && earthCollider.buffer) {
      earthCollider.play();
    }
  }
}


//CONTROLS
let leftPressed = false;
let rightPressed = false;
let upPressed = false;
let downPressed = false;
let climbPressed = false;
let fallPressed = false;
let speedBoostPressed = false;

//Key event handles
document.addEventListener("keydown", keyDownHandler);
document.addEventListener("keyup", keyUpHandler);

//ALL THE KEY CODES AND EVENTS (BOOLS SET TO TRUE)
function keyDownHandler(event) {
  if (event.code === "KeyW") upPressed = true;
  else if (event.code === "KeyS") downPressed = true;
  else if (event.code === "KeyA") leftPressed = true;
  else if (event.code === "KeyD") rightPressed = true;
  else if (event.code === "KeyE") climbPressed = true;
  else if (event.code === "KeyQ") fallPressed = true;
  else if (event.code === "ShiftLeft") speedBoostPressed = true;
  else if (event.code === "Space") { fireLaser(); }
}
//ALL THE KEY CODES AND EVENTS (BOOLS SET TO FALSE)
function keyUpHandler(event) {
  if (event.code === "KeyW") upPressed = false;
  else if (event.code === "KeyS") downPressed = false;
  else if (event.code === "KeyA") leftPressed = false;
  else if (event.code === "KeyD") rightPressed = false;
  else if (event.code === "KeyE") climbPressed = false;
  else if (event.code === "KeyQ") fallPressed = false;
  else if (event.code === "ShiftLeft") speedBoostPressed = false;
}

//Movement code
function handleMovement() {
  const speed = 0.4;
  const rotSpeed = 0.01;

  // Rotation (A/D) - Rotates the entire group in place
  if (leftPressed) camGrp.rotation.y += rotSpeed;
  if (rightPressed) camGrp.rotation.y -= rotSpeed;
  if (climbPressed) camGrp.position.y += speed;
  if (fallPressed) camGrp.position.y -= speed;

  const isMoving = upPressed || downPressed || speedBoostPressed;

  if (engineSound && engineSound.buffer) { // Ensures sound is loaded
    if (isMoving) {
      // If moving and sound is NOT playing, start it
      if (!engineSound.isPlaying) {
        engineSound.play();
      }

      // Pitch up when boosting
      if (speedBoostPressed) {
        engineSound.setPlaybackRate(1.5); // Higher pitch
      } else {
        engineSound.setPlaybackRate(1.0); // Normal pitch
      }
    } else {
      // If NOT moving and sound IS playing, stop it
      if (engineSound.isPlaying) {
        engineSound.stop();
      }
    }
  }

  //If press W/S, show thruster and change colour to blue if speed boost is true.
  if (thrusterFlame) {
    if (upPressed) {
      thrusterFlame.visible = true;

      // Flicker effect: Randomize length slightly
      thrusterFlame.scale.y = 1 + Math.random() * 0.5;

      // Change color if boosting
      thrusterFlame.material.color.setHex(speedBoostPressed ? 0x00ffff : 0xff4500);
    } else {
      thrusterFlame.visible = false;
    }
  }

  // Thrust (W/S) - Moves the group forward/backward
  if (upPressed || downPressed) {
    // Get the direction the group is facing
    const forward = new THREE.Vector3(0, 0, 1);
    forward.applyQuaternion(camGrp.quaternion);

    // Apply movement
    if (upPressed) {
      camGrp.position.addScaledVector(forward, -speed);
      if (speedBoostPressed) {
        camGrp.position.addScaledVector(forward, -speed * 2);
      }
    }
    if (downPressed) {
      camGrp.position.addScaledVector(forward, speed);
      if (speedBoostPressed) {
        camGrp.position.addScaledVector(forward, speed * 2);
      }
    }


  }
}

//Death Screen 
let isGameActive = true; // game is still alive
function checkGameOver() {
  // 1. Check if Earth died
  if (earthHealth <= 0) {
    endGame("EARTH WAS DESTROYED");
  }
  // 2. Check if Ship died
  else if (shipHealth <= 0) {
    endGame("SHIP DESTROYED");
  }
}

function endGame(reason) {
  isGameActive = false; // Stop the loop

  if (window.saveHighScore) {
    window.saveHighScore(score); // Send score to database
  }

  // Show the screen
  const screen = document.getElementById("game-over-screen");
  screen.style.display = "flex"; // Changes from 'none' to 'flex'

  // Update the reason text
  document.getElementById("death-reason").innerText = reason;
}

//LASERS
let lasers = []; // Stores laser beams
const laserSpeed = 4.0;
let laserSound;
//Laser sound effect
laserSound = new THREE.Audio(listener);
audioLoader.load('Audio/laser.mp3', function (buffer) {
  laserSound.setBuffer(buffer);
  laserSound.setVolume(0.3);
});
//When LASER is fired
function fireLaser() {
  // Create Mesh
  const geometry = new THREE.CylinderGeometry(0.5, 0.5, 5, 8);
  const material = new THREE.MeshBasicMaterial({ color: 0xff0000 });
  const laser = new THREE.Mesh(geometry, material);

  // Match Ship Position
  laser.position.copy(camGrp.position);
  laser.quaternion.copy(camGrp.quaternion);

  // Point it forward
  laser.rotateX(-Math.PI / 2);

  laser.translateY(10);

  // Add to list
  scene.add(laser);
  lasers.push(laser);

  // Sound
  if (laserSound && laserSound.buffer) {
    if (laserSound.isPlaying) laserSound.stop();
    laserSound.play();
  }
}

//Win Screen
function gameWin() {
  isGameActive = false; // Stop the game loop

  const winScreen = document.getElementById("game-win-screen");
  if (winScreen) {
    winScreen.style.display = "flex"; // Show the green screen
  }
}

//SCORE
let score = 0;


//ANIMATION LOOP

function animate() {

  if (!isGameActive) return;

  // Earth rotation
  earthGrp.rotation.y += 0.001;

  //Update spaceship collision every frame
  if (spaceShip) {
    shipBB.setFromObject(spaceShip);
    collisionDetection();
  }

  //Adding Asteroids and damage
  const report = manageAsteroids(scene, shipBB, lasers);

  if (report.earth > 0) earthHealth -= report.earth;
  if (report.ship > 0) shipHealth -= report.ship;

  //Adds the score
  if (report.score > 0) {
    score += report.score;
    // Current score and win condition
    const scoreBoard = document.getElementById("SCORE");
    if (scoreBoard) {
      scoreBoard.innerText = "SCORE: " + score;
    }
    if (score >= 5000) {
      gameWin();
    }
  }

  //Shows the difficulty level 
  const diffBoard = document.getElementById("DIFFICULTY");
  if (diffBoard) {
    diffBoard.innerText = "LEVEL: " + report.level;
  }

  //LASERS
  for (let i = lasers.length - 1; i >= 0; i--) {
    let l = lasers[i];
    l.translateY(laserSpeed); // Move forward

    // Remove if too far (Optimization)
    if (l.position.length() > 1000) {
      scene.remove(l);
      l.geometry.dispose(); // clean memory
      l.material.dispose();
      lasers.splice(i, 1);
    }
  }

  // Stars rotation
  stars.rotation.x += 0.0001;
  stars.rotation.y += 0.0002;

  // Player Movement
  handleMovement();
  checkGameOver();

  //Rendering camera and whole scene
  renderer.render(scene, camera);
  stats.update();
  updateCoords();
}

//Updating the ship coordinates
const updateCoords = () => {
  document.getElementById("Coords").innerText = "X: " + (camGrp.position.x).toFixed(2) + " Y: " + (camGrp.position.y).toFixed(2) + " Z: " + (camGrp.position.z).toFixed(2) + "";
}


//MOBILE CONTROLS
function setupMobile() {

  // LEFT SIDE: MOVEMENT (Forward/Backward)

  // Forward Button (Same as pressing W)
  const btnFwd = document.getElementById("btn-forward");
  if (btnFwd) {
    btnFwd.addEventListener("touchstart", (e) => {
      e.preventDefault(); // Stop browser from thinking it's a scroll/zoom
      upPressed = true;
      //DECIDED TO ALWAYS ENABLE SPEED BOOST CUZ ITS HARD IN MOBILE 
      speedBoostPressed = true;
    }, { passive: false });

    //Set everything to false once not touching
    btnFwd.addEventListener("touchend", (e) => {
      e.preventDefault();
      upPressed = false;
      speedBoostPressed = false;
    }, { passive: false });
  }

  // Backward Button (Same as pressing S)
  const btnBwd = document.getElementById("btn-backward");
  if (btnBwd) {
    btnBwd.addEventListener("touchstart", (e) => {
      e.preventDefault();
      downPressed = true;
    }, { passive: false });

    btnBwd.addEventListener("touchend", (e) => {
      e.preventDefault();
      downPressed = false;
    }, { passive: false });
  }

  // RIGHT SIDE: ROTATION & FIRE

  // Rotate Left Button (Same as pressing A)
  const btnLeft = document.getElementById("btn-left");
  if (btnLeft) {
    btnLeft.addEventListener("touchstart", (e) => {
      e.preventDefault();
      leftPressed = true;
    }, { passive: false });

    btnLeft.addEventListener("touchend", (e) => {
      e.preventDefault();
      leftPressed = false;
    }, { passive: false });
  }

  // Rotate Right Button (Same as pressing D)
  const btnRight = document.getElementById("btn-right");
  if (btnRight) {
    btnRight.addEventListener("touchstart", (e) => {
      e.preventDefault();
      rightPressed = true;
    }, { passive: false });

    btnRight.addEventListener("touchend", (e) => {
      e.preventDefault();
      rightPressed = false;
    }, { passive: false });
  }

  // Fire Button (Same as pressing Space)
  const btnFire = document.getElementById("btn-fire");
  if (btnFire) {
    btnFire.addEventListener("touchstart", (e) => {
      e.preventDefault();
      fireLaser(); // Calls the function directly!
    }, { passive: false });
  }
}

//Calling mobile control function
setupMobile();




//RESIZE HANDLER

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', onWindowResize);