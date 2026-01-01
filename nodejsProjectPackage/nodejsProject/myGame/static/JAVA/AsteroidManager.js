import * as THREE from 'three';

// GLOBAL VARIABLES 
let asteroids = [];
let lastSpawnTime = 0;

// SETTINGS 
let asteroidSpeed = 0.1;
let spawnDelay = 5000;
let difficultyTimer = 0;

// SPAWN ASTEROID 
function spawnAsteroid(scene) {
    const geometry = new THREE.DodecahedronGeometry(50, 0);
    const material = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.8 });
    const asteroid = new THREE.Mesh(geometry, material);

    const side = Math.floor(Math.random() * 4);
    const distance = 1000;
    if (side === 0) asteroid.position.set(distance, 0, 0);
    else if (side === 1) asteroid.position.set(-distance, 0, 0);
    else if (side === 2) asteroid.position.set(0, 0, distance);
    else if (side === 3) asteroid.position.set(0, 0, -distance);

    asteroid.position.y += (Math.random() - 0.5) * 20;

    const earthPos = new THREE.Vector3(0, 0, 0);
    const direction = new THREE.Vector3().subVectors(earthPos, asteroid.position).normalize();
    asteroid.userData.direction = direction;

    scene.add(asteroid);
    asteroids.push(asteroid);
}

// MAIN MANAGER 
export function manageAsteroids(scene, shipBB, lasers) {
    // Initialize level to 1
    let damageReport = { earth: 0, ship: 0, score: 0, level: 1 };
    const now = Date.now();

    // Difficulty Logic
    if (now - difficultyTimer > 10000) //like 10 seconds or so
    {
        asteroidSpeed += 0.1;
        if (spawnDelay > 500) spawnDelay -= 200; //Spawns quicker
        difficultyTimer = now;
    }

    // Speed 0.1 = Level 1, Speed 0.2 = Level 2, etc.
    damageReport.level = Math.max(1, Math.round(asteroidSpeed * 10));

    // Spawn Logic
    if (now - lastSpawnTime > spawnDelay) {
        spawnAsteroid(scene);
        lastSpawnTime = now;
    }

    // Move & Collide
    for (let i = asteroids.length - 1; i >= 0; i--) {
        let a = asteroids[i];
        a.position.addScaledVector(a.userData.direction, asteroidSpeed);
        a.rotation.x += 0.01;

        let hasCrashed = false;

        // Earth Hit
        if (a.position.length() < 150) {
            damageReport.earth = 10;
            hasCrashed = true;
        }

        // Ship Hit
        if (!hasCrashed && shipBB) {
            const shipPos = new THREE.Vector3();
            shipBB.getCenter(shipPos);
            if (a.position.distanceTo(shipPos) < 15) {
                damageReport.ship = 20;
                hasCrashed = true;
            }
        }

        // Laser Hit
        if (!hasCrashed && lasers) {
            for (let j = lasers.length - 1; j >= 0; j--) {
                let l = lasers[j];
                if (a.position.distanceTo(l.position) < 55) {
                    scene.remove(l);
                    lasers.splice(j, 1);
                    hasCrashed = true;
                    damageReport.score += 100; //gives 100 points
                    break;
                }
            }
        }

        if (hasCrashed) {
            scene.remove(a);
            asteroids.splice(i, 1);
        }
    }

    //Return everything so that can be added in other Js
    return damageReport;
}