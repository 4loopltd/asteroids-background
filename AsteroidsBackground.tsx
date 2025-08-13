import React, { useRef, useEffect, useState, useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';

const AsteroidsBackground = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [highScore, setHighScore] = useState(0);
    const { theme } = useContext(ThemeContext);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const foregroundColor = theme === 'dark' ? 'white' : 'black';

        setHighScore(parseInt(localStorage.getItem('highScore') || '0'));

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        let score = 0;
        let lives = 5;
        let gameOver = false;
        let fireCooldown = 0;
        let level = 1;

        const keys: { [key: string]: boolean } = {};
        const handleKeyDown = (e: KeyboardEvent) => {
            keys[e.key] = true;
            if (gameOver && e.key === 'Enter') {
                if (score > highScore) {
                    localStorage.setItem('highScore', score.toString());
                    setHighScore(score);
                }
                score = 0;
                lives = 5;
                level = 1;
                asteroids.length = 0;
                for (let i = 0; i < 4 + level; i++) {
                    asteroids.push(new Asteroid());
                }
                ship.reset();
                gameOver = false;
            }
        };
        const handleKeyUp = (e: KeyboardEvent) => (keys[e.key] = false);
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        const rockShapes = [
            [[-0.5, -1], [-1, -1/3], [-1, 0.5], [-0.5, 0.5], [-0.5, 1], [1, 1], [1, -0.25], [0, -0.5]],
            [[-0.5, -1], [-1, -0.25], [-1, 0.5], [-0.5, 0.5], [-0.5, 1], [1, 1], [1, -0.5], [0, -0.5]],
            [[-0.5, -1], [-1, -0.5], [-1, 0.5], [-0.5, 1], [1/3, 1], [1, 0.25], [1, -0.5], [0.5, -1]],
            [[-0.5, -1], [-1, -0.5], [-1, 0.5], [-0.5, 1], [0.5, 1], [1, 0.5], [1, -0.5], [0.5, -1]],
            [[-0.5, -1], [-1, -1/3], [-1, 0.5], [-0.5, 1], [0.25, 1], [1, 0.5], [1, 0], [0, 0], [0, -1]],
            [[-0.5, -1], [-1, -0.5], [-1, 0.5], [-0.5, 1], [0.5, 1], [1, 0.5], [1, 0], [0, 0], [0, -1]],
            [[-0.25, -0.125], [-0.5, -0.5], [-1, 0.5], [-0.25, 0.25], [-1/3, 1], [0.5, 1], [1/3, -0.5], [0, -0.5]],
            [[0, -1], [-1, -1], [-1, 1], [0, 1], [0, 0.5], [1, 0], [0, -0.5]]
        ];

        class Ship {
            x: number; y: number; radius: number; angle: number; rotation: number; thrusting: boolean; thrust: { x: number; y: number }; invincible: number;
            constructor() {
                this.x = canvas.width / 2; this.y = canvas.height / 2; this.radius = 15; this.angle = Math.PI / 2; this.rotation = 0; this.thrusting = false; this.thrust = { x: 0, y: 0 }; this.invincible = 180;
            }
            reset() { this.x = canvas.width / 2; this.y = canvas.height / 2; this.thrust = { x: 0, y: 0 }; this.invincible = 180; }
            draw() {
                if (this.invincible > 0 && Math.floor(this.invincible / 10) % 2 === 0) return;
                const { angle, radius: r, x, y } = this;
                const slimness = 0.6;
                const noseX = x + r * Math.cos(angle); const noseY = y - r * Math.sin(angle);
                const backLeftX = x - r * (Math.cos(angle) + slimness * Math.sin(angle)); const backLeftY = y + r * (Math.sin(angle) - slimness * Math.cos(angle));
                const backRightX = x - r * (Math.cos(angle) - slimness * Math.sin(angle)); const backRightY = y + r * (Math.sin(angle) + slimness * Math.cos(angle));
                const indentX = x - (r * 0.5) * Math.cos(angle); const indentY = y + (r * 0.5) * Math.sin(angle);
                ctx.strokeStyle = foregroundColor; ctx.beginPath(); ctx.moveTo(noseX, noseY); ctx.lineTo(backLeftX, backLeftY); ctx.lineTo(indentX, indentY); ctx.lineTo(backRightX, backRightY); ctx.closePath(); ctx.stroke();
            }
            update() {
                if (this.invincible > 0) this.invincible--;
                this.angle += this.rotation;
                if (this.thrusting) { this.thrust.x += 0.1 * Math.cos(this.angle); this.thrust.y -= 0.1 * Math.sin(this.angle); }
                this.x += this.thrust.x; this.y += this.thrust.y;
                if (this.x < 0) this.x = canvas.width; if (this.x > canvas.width) this.x = 0;
                if (this.y < 0) this.y = canvas.height; if (this.y > canvas.height) this.y = 0;
            }
        }

        class Asteroid {
            x: number; y: number; radius: number; velocity: { x: number; y: number }; shape: number;
            constructor(x?: number, y?: number, radius?: number) {
                this.x = x !== undefined ? x : Math.random() * canvas.width; this.y = y !== undefined ? y : Math.random() * canvas.height; this.radius = radius || 50;
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 1.5 + 0.5;
                this.velocity = { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed };
                this.shape = Math.floor(Math.random() * rockShapes.length);
            }
            draw() {
                ctx.strokeStyle = foregroundColor; ctx.beginPath(); const shape = rockShapes[this.shape]; ctx.moveTo(this.x + shape[0][0] * this.radius, this.y + shape[0][1] * this.radius);
                for (let i = 1; i < shape.length; i++) { ctx.lineTo(this.x + shape[i][0] * this.radius, this.y + shape[i][1] * this.radius); } ctx.closePath(); ctx.stroke();
            }
            update() {
                this.x += this.velocity.x; this.y += this.velocity.y;
                if (this.x < -this.radius) this.x = canvas.width + this.radius; if (this.x > canvas.width + this.radius) this.x = -this.radius;
                if (this.y < -this.radius) this.y = canvas.height + this.radius; if (this.y > canvas.height + this.radius) this.y = -this.radius;
            }
        }

        class UFO {
            x: number; y: number; speed: number; type: 'large' | 'small'; points: number; fireCooldown: number;
            constructor(type: 'large' | 'small') {
                this.type = type; this.x = Math.random() > 0.5 ? 0 : canvas.width; this.y = Math.random() * canvas.height;
                if (type === 'large') { this.speed = 1.5 * (this.x === 0 ? 1 : -1); this.points = 200; } else { this.speed = 3 * (this.x === 0 ? 1 : -1); this.points = 1000; }
                this.fireCooldown = 60;
            }
            draw() {
                ctx.strokeStyle = foregroundColor;
                ctx.beginPath();
                if (this.type === 'large') {
                    const r = 35, h = 8;
                    ctx.moveTo(this.x - r, this.y);
                    ctx.lineTo(this.x - r * 0.7, this.y - h);
                    ctx.lineTo(this.x + r * 0.7, this.y - h);
                    ctx.lineTo(this.x + r, this.y);
                    ctx.lineTo(this.x + r * 0.7, this.y + h);
                    ctx.lineTo(this.x - r * 0.7, this.y + h);
                    ctx.closePath();
                } else {
                    const r = 20, h = 6, domeR = 12, domeY = this.y - h;
                    ctx.moveTo(this.x - r, this.y);
                    ctx.lineTo(this.x - r * 0.8, this.y - h);
                    ctx.lineTo(this.x + r * 0.8, this.y - h);
                    ctx.lineTo(this.x + r, this.y);
                    ctx.lineTo(this.x + r * 0.8, this.y + h);
                    ctx.lineTo(this.x - r * 0.8, this.y + h);
                    ctx.closePath();
                    ctx.moveTo(this.x + domeR, domeY);
                    ctx.arc(this.x, domeY, domeR, 0, Math.PI, true);
                    ctx.moveTo(this.x - r * 0.8, this.y - h);
                    ctx.lineTo(this.x - domeR, domeY);
                    ctx.moveTo(this.x + r * 0.8, this.y - h);
                    ctx.lineTo(this.x + domeR, domeY);
                }
                ctx.stroke();
            }
            update(playerX: number, playerY: number) {
                this.x += this.speed;
                if (this.fireCooldown > 0) { this.fireCooldown--; } else {
                    const angle = this.type === 'large' ? Math.random() * Math.PI * 2 : Math.atan2(playerY - this.y, playerX - this.x);
                    ufoBullets.push(new Bullet(this.x, this.y, angle, true));
                    this.fireCooldown = this.type === 'large' ? 90 : 60;
                }
            }
        }

        class Bullet {
            x: number; y: number; angle: number; speed: number; fromUFO: boolean;
            constructor(x: number, y: number, angle: number, fromUFO = false) {
                this.x = x; this.y = y; this.angle = angle; this.speed = 10; this.fromUFO = fromUFO;
            }
            draw() { ctx.fillStyle = foregroundColor; ctx.beginPath(); ctx.arc(this.x, this.y, 2, 0, Math.PI * 2); ctx.fill(); }
            update() {
                this.x += this.speed * Math.cos(this.angle);
                if (this.fromUFO) {
                    this.y += this.speed * Math.sin(this.angle);
                } else {
                    this.y -= this.speed * Math.sin(this.angle);
                }
            }
        }

        const ship = new Ship();
        const asteroids: Asteroid[] = [];
        for (let i = 0; i < 4 + level; i++) { asteroids.push(new Asteroid()); }
        const playerBullets: Bullet[] = [];
        const ufoBullets: Bullet[] = [];
        let ufo: UFO | null = null;

        function checkCollisions() {
            for (let i = 0; i < asteroids.length; i++) {
                for (let j = i + 1; j < asteroids.length; j++) {
                    const a1 = asteroids[i];
                    const a2 = asteroids[j];
                    const dist = Math.hypot(a1.x - a2.x, a1.y - a2.y);
                    if (dist < a1.radius + a2.radius) {
                        const angle = Math.atan2(a2.y - a1.y, a2.x - a1.x);
                        const sin = Math.sin(angle);
                        const cos = Math.cos(angle);
                        const v1 = { x: a1.velocity.x * cos + a1.velocity.y * sin, y: a1.velocity.y * cos - a1.velocity.x * sin };
                        const v2 = { x: a2.velocity.x * cos + a2.velocity.y * sin, y: a2.velocity.y * cos - a2.velocity.x * sin };
                        const v1Final = { x: ((a1.radius - a2.radius) * v1.x + 2 * a2.radius * v2.x) / (a1.radius + a2.radius), y: v1.y };
                        const v2Final = { x: ((a2.radius - a1.radius) * v2.x + 2 * a1.radius * v1.x) / (a1.radius + a2.radius), y: v2.y };
                        a1.velocity.x = v1Final.x * cos - v1Final.y * sin;
                        a1.velocity.y = v1Final.y * cos + v1Final.x * sin;
                        a2.velocity.x = v2Final.x * cos - v2Final.y * sin;
                        a2.velocity.y = v2Final.y * cos + v2Final.x * sin;
                        const overlap = a1.radius + a2.radius - dist;
                        a1.x -= overlap * cos * 0.5;
                        a1.y -= overlap * sin * 0.5;
                        a2.x += overlap * cos * 0.5;
                        a2.y += overlap * sin * 0.5;
                    }
                }
            }

            for (let i = playerBullets.length - 1; i >= 0; i--) {
                for (let j = asteroids.length - 1; j >= 0; j--) {
                    if (i < playerBullets.length && Math.hypot(playerBullets[i].x - asteroids[j].x, playerBullets[i].y - asteroids[j].y) < asteroids[j].radius) {
                        if (asteroids[j].radius > 30) { score += 20; asteroids.push(new Asteroid(asteroids[j].x, asteroids[j].y, asteroids[j].radius / 2)); asteroids.push(new Asteroid(asteroids[j].x, asteroids[j].y, asteroids[j].radius / 2)); } else if (asteroids[j].radius > 15) { score += 50; } else { score += 100; }
                        asteroids.splice(j, 1); playerBullets.splice(i, 1);
                        break;
                    }
                }
            }
            if (ufo) {
                for (let i = playerBullets.length - 1; i >= 0; i--) {
                    if (i < playerBullets.length && Math.hypot(playerBullets[i].x - ufo.x, playerBullets[i].y - ufo.y) < (ufo.type === 'large' ? 35 : 20)) {
                        score += ufo.points; ufo = null; playerBullets.splice(i, 1); break;
                    }
                }
            }
            if (ship.invincible === 0) {
                for (let i = asteroids.length - 1; i >= 0; i--) {
                    if (Math.hypot(ship.x - asteroids[i].x, ship.y - asteroids[i].y) < ship.radius + asteroids[i].radius) { lives--; if (lives === 0) { gameOver = true; if (score > highScore) { localStorage.setItem('highScore', score.toString()); setHighScore(score); } } else ship.reset(); break; }
                }
                for (let i = ufoBullets.length - 1; i >= 0; i--) {
                    if (i < ufoBullets.length && Math.hypot(ship.x - ufoBullets[i].x, ship.y - ufoBullets[i].y) < ship.radius) { lives--; ufoBullets.splice(i, 1); if (lives === 0) { gameOver = true; if (score > highScore) { localStorage.setItem('highScore', score.toString()); setHighScore(score); } } else ship.reset(); break; }
                }
            }
        }

        function drawText(text: string, x: number, y: number, size: number) { ctx.fillStyle = foregroundColor; ctx.font = `${size}px 'Courier New', monospace`; ctx.fillText(text, x, y); }
        function drawLives() { for (let i = 0; i < lives; i++) { ctx.strokeStyle = foregroundColor; ctx.beginPath(); const x = 40 + i * 30, y = 110; ctx.moveTo(x, y - 10); ctx.lineTo(x - 5, y + 5); ctx.lineTo(x + 5, y + 5); ctx.closePath(); ctx.stroke(); } }

        let betweenLevels = false;
        let animationFrameId: number;
        function gameLoop() {
            if (gameOver) { drawText('GAME OVER', canvas.width / 2 - 80, canvas.height / 2, 30); drawText('Press Enter to Restart', canvas.width / 2 - 140, canvas.height / 2 + 50, 20); drawText(`High Score: ${highScore}`, canvas.width / 2 - 80, canvas.height / 2 + 100, 20); animationFrameId = requestAnimationFrame(gameLoop); return; }
            if (asteroids.length === 0 && !betweenLevels) {
                betweenLevels = true; level++; drawText(`LEVEL ${level}`, canvas.width / 2 - 100, canvas.height / 2, 40);
                setTimeout(() => { for (let i = 0; i < 4 + level; i++) { let x, y; const r = 50, s = Math.floor(Math.random() * 4); switch (s) { case 0: x = Math.random() * canvas.width; y = -r; break; case 1: x = canvas.width + r; y = Math.random() * canvas.height; break; case 2: x = Math.random() * canvas.width; y = canvas.height + r; break; case 3: x = -r; y = Math.random() * canvas.height; break; } asteroids.push(new Asteroid(x, y, r)); } betweenLevels = false; }, 2000);
            }
            if (fireCooldown > 0) fireCooldown--;
            ship.thrusting = keys['ArrowUp']; ship.rotation = (keys['ArrowLeft'] ? 0.1 : 0) - (keys['ArrowRight'] ? 0.1 : 0);
            if (keys[' '] && playerBullets.length < 5 && fireCooldown === 0) { playerBullets.push(new Bullet(ship.x, ship.y, ship.angle)); fireCooldown = 15; }
            if (!ufo && Math.random() < 0.0005 + score / 5000000) { ufo = new UFO(Math.random() < 0.3 ? 'small' : 'large'); }

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (!betweenLevels) {
                ship.update(); ship.draw();
                asteroids.forEach(a => { a.update(); a.draw(); });
                playerBullets.forEach((b, i) => { b.update(); if (b.x < 0 || b.x > canvas.width || b.y < 0 || b.y > canvas.height) playerBullets.splice(i, 1); else b.draw(); });
                ufoBullets.forEach((b, i) => { b.update(); if (b.x < 0 || b.x > canvas.width || b.y < 0 || b.y > canvas.height) ufoBullets.splice(i, 1); else b.draw(); });
                if (ufo) { ufo.update(ship.x, ship.y); ufo.draw(); if (ufo.x < -30 || ufo.x > canvas.width + 30) ufo = null; }
                checkCollisions();
            }
            drawText(`Score: ${score}`, 30, 80, 15); drawText(`High Score: ${highScore}`, canvas.width / 2 - 70, 80, 15); drawText(`Level: ${level}`, canvas.width - 100, 80, 15); drawLives();
            animationFrameId = requestAnimationFrame(gameLoop);
        }
        gameLoop();

        const handleResize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
            cancelAnimationFrame(animationFrameId);
        };
    }, [highScore, theme]);

    return <canvas ref={canvasRef} style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: -1, background: theme === 'dark' ? 'black' : 'white' }} />;
};

export default AsteroidsBackground;
