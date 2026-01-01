A High-Performance 3D Space Defender built with Three.js, Node.js, and MySQL.

Astro Smash 3D is an immersive, web-based 3D arcade shooter where players take command of a starship to protect Earth from a relentless asteroid bombardment. The project demonstrates a full-stack integration of real-time 3D rendering, secure user authentication, and persistent data storage.

🎮 Gameplay Features
Dynamic 3D Environment: Navigate a high-fidelity starfield with a realistically textured Earth, complete with day/night cycles and cloud layers.

Physics-Based Combat: Asteroids utilize vector mathematics to simulate gravitational paths toward Earth.

Scaling Difficulty: The game features an adaptive difficulty engine that increases asteroid speed and spawn rates over time.

Mobile-Ready: Fully responsive UI with custom touch controls for mobile and tablet gameplay.

🛠️ Technical Stack
Frontend: Three.js (WebGL) for 3D rendering, custom CSS3 for responsive HUD overlays.

Backend: Node.js & Express API managing client-server communication.

Database: MySQL for persistent storage of user credentials and global high scores.

Security: Implementation of Bcrypt.js for one-way password hashing and salted encryption.

🛡️ Advanced Implementations
Systematic Messaging: Uses a RESTful API and JSON payloads to securely transfer game data between the client and server.

Asynchronous Multiplayer: A global leaderboard system allows players to compete against each other's high scores in real-time.

Collision Physics: Real-time volumetric intersection detection using Axis-Aligned Bounding Boxes (AABB) and Spherical colliders.

🚀 Getting Started
Clone the repository.

Import database_structure.txt into your MySQL server.

Configure your .env file with database credentials.

Run node myGame/static/app.js and defend the planet!