import * as THREE from 'three';
import { audioManager } from '../GameEngine/AudioManager.js';
import { textureManager } from '../GameEngine/TextureManager.js';
import { ModularCharacter } from '../GameEngine/ModularCharacter.js';
import { GAME_MODEL_DATA as MODEL_DATA_GHOST } from '../CharacterSettings/ModelData_Enemy_Ghost.js';
import { GAME_MODEL_DATA as MODEL_DATA_SKELETON } from '../CharacterSettings/ModelData_Enemy_Skeleton.js';
import { GAME_MODEL_DATA as MODEL_DATA_DRAGON } from '../CharacterSettings/ModelData_Enemy_Dragon.js';
import { GAME_MODEL_DATA as MODEL_DATA_WOODGOLEM } from '../CharacterSettings/ModelData_Enemy_WoodGolem.js';
import { GAME_MODEL_DATA as MODEL_DATA_ITEM_BOX } from '../CharacterSettings/ModelData_Item_Box.js';

export class EnemyManager {
    constructor(scene, bulletManager, player) {
        this.scene = scene;
        this.bulletManager = bulletManager;
        this.player = player;
        this.enemies = [];
        this.totalTime = 0;
        this.hardFac = 1.0;
        this.isBossSpawned = false;

        // Progression trackers
        this.lastSpawnTime = 0;
    }

    update(deltaTime) {
        this.totalTime += deltaTime;
        this.playerPosition = this.player.mesh.position;
        // TODO : In the future, I would like to create a pattern for
        // enemy characters to appear in order to show some kind of control.

        // Spawning Logic (Limit frequency to once every 0.4s)
        if (this.totalTime - this.lastSpawnTime > 0.4) {
            if (Math.random() < (0.011 * this.hardFac)) {
                this.spawnEnemy();
                this.lastSpawnTime = this.totalTime;
            }
        }

        // Item Box Spawn (Every 20s)
        if (Math.floor(this.totalTime) % 20 === 0 && Math.floor(this.totalTime - deltaTime) % 20 !== 0) {
            this.spawnEnemy('itembox');
        }

        // Boss Spawn (At 60s)
        if (Math.floor(this.totalTime) === 60 && Math.floor(this.totalTime - deltaTime) !== 60) {
            this.spawnEnemy('boss');
        }

        // Update enemies
        this.enemies.forEach(enemy => enemy.update(deltaTime, this.playerPosition));

        // Cleanup dead/offscreen enemies
        this.enemies = this.enemies.filter(enemy => {
            if (enemy.shouldRemove) {
                enemy.dispose();
                return false;
            }
            return true;
        });
    }

    spawnEnemy(forceType = null) {
        // If boss is active, only allow itembox
        if (forceType !== 'itembox') {
            if (this.isBossSpawned) {
                return;
            }
        }

        let type = 'ghost';
        if (forceType) {
            type = forceType;
        } else {
            // Progression
            // TODO : The fixed value of 60 set here stores the scroll end time, so it needs to be managed as a global variable in the game screen class. In the future, it will be necessary to be able to handle changes to the time it takes to reach the deepest part.
            const progressFac = this.totalTime / 60;
            if (this.totalTime > 8 && Math.random() < (0.18 + 0.22 * progressFac)) type = 'skeleton';
            if (this.totalTime > 16 && Math.random() < (0.10 + 0.1 * progressFac)) type = 'dragon';
        }

        const enemy = new Enemy(this.scene, type, this.bulletManager, this.hardFac, this.player);
        if (type === 'boss') {
            this.isBossSpawned = true;
        }
        this.enemies.push(enemy);
    }
}

class Enemy {
    GRAVITY_FACTOR = 0.5;
    constructor(scene, type, bulletManager, hardFac, player) {
        this.scene = scene;
        this.bulletManager = bulletManager;
        this.player = player;
        this.hardFac = hardFac;

        this.active = true;
        this.shouldRemove = false;
        this.mesh = null;
        this.character = null;
        this.velocity = new THREE.Vector3();
        this.isDead = false;
        this.damageFlashTime = 0;
        this.timeAlive = 0;
        this.isBoss = false;
        this.shootTimer = Math.random() * 2;

        // Properties for ShootingScreen compatibility
        this.scoreValue = 100;
        this.attackDamage = 10;
        this.radius = 0.5; // Default collider radius
        this.droppedItem = null;
        this.dropVelocity = null;

        this.initType(type);
    }

    initType(type) {
        // Handle Boss alias
        if (type === 'boss') {
            type = 'woodgolem';
            this.isBoss = true;
            this.type = 'boss'; // Keep identifier as 'boss' for compatibility
        } else {
            this.type = type;
        }

        let modelData, charId, texturePath;

        if (this.type === 'ghost') {
            modelData = MODEL_DATA_GHOST;
            charId = 'ghost';
            texturePath = modelData.SPRITE_DEFS[charId].texturePaths[0];
            this.hp = (1) * this.hardFac;
            this.maxHp = this.hp;
            this.speed = 2.5;
            this.radius = 0.4;
            this.attackDamage = 10;
            this.scoreValue = 100;
        } else if (this.type === 'skeleton') {
            modelData = MODEL_DATA_SKELETON;
            charId = 'skeleton';
            texturePath = modelData.SPRITE_DEFS[charId].texturePaths[0];
            this.hp = 6 * this.hardFac;
            this.maxHp = this.hp;
            this.speed = 1.5;
            this.radius = 0.65;
            this.attackDamage = 15;
            this.scoreValue = 300;
        } else if (this.type === 'dragon') {
            modelData = MODEL_DATA_DRAGON;
            charId = 'dragon';
            texturePath = modelData.SPRITE_DEFS[charId].texturePaths[0];
            this.hp = 16 * this.hardFac;
            this.maxHp = this.hp;
            this.speed = 1;
            this.radius = 0.9;
            this.attackDamage = 20;
            this.scoreValue = 1000;
        } else if (this.type === 'boss') { // woodgolem
            modelData = MODEL_DATA_WOODGOLEM;
            charId = 'woodgolem';
            texturePath = modelData.SPRITE_DEFS[charId].texturePaths[0];
            this.hp = (32 * 6.00) * this.hardFac;
            this.maxHp = this.hp;
            this.speed = 1.4;
            this.radius = 1.2;
            this.attackDamage = 30;
            this.scoreValue = 10000;
            this.bossState = 'entrance';
            this.bossTimer = 0;
            this.moveDir = 1;
        } else if (this.type === 'itembox') {
            modelData = MODEL_DATA_ITEM_BOX;
            charId = 'item_box';
            texturePath = modelData.SPRITE_DEFS[charId].texturePaths[0];
            this.hp = 3; // Fixed HP
            this.maxHp = this.hp;
            this.speed = 0.6;
            this.radius = 0.4;
            this.attackDamage = 0;
            this.scoreValue = 10;
        }

        //TODO: If multiple textures are specified in texturePaths of SPRITE_DEFS, they must be stored as a map, so the mechanism needs to be rebuilt.
        const texture = textureManager.getTexture(texturePath);
        if (texture) {
            const textureMap = { 0: texture };
            this.character = new ModularCharacter(
                this.scene,
                modelData,
                charId,
                0, 0,
                textureMap
            );
            this.mesh = this.character.root;

            // Initial Animation
            if (this.isBoss) {
                this.character.play('entrance');
            } else {
                this.character.play('idle');
            }
        } else {
            console.error(`Texture not found: ${texturePath}`);
            // Fallback mesh?
            this.mesh = new THREE.Object3D();
            this.scene.add(this.mesh);
        }

        // Set Position
        if (this.type === 'boss') {
            this.mesh.position.set(7, 0, 0); // Start offscreen right
        } else if (this.type === 'itembox') {
            this.mesh.position.set(10, (Math.random() - 0.5) * 5, 0.002);
            this.velocity.set(-this.speed, 0, 0);
        } else {
            const y = (Math.random() - 0.5) * 6;
            this.mesh.position.set(10, y, 0);

            if (this.type === 'ghost') {
                this.velocity.set(-this.speed, (Math.random() - 0.5) * 0.5, 0);
            } else if (this.type === 'skeleton') {
                this.velocity.set(-this.speed, 0, 0);
            } else if (this.type === 'dragon') {
                this.velocity.set(-this.speed, 0, 0);
            }
        }
    }

    update(deltaTime, playerPosition) {
        this.timeAlive += deltaTime;

        if (this.character) {
            this.character.update(deltaTime);

            // Flash effect
            /* if (this.damageFlashTime > 0) {
                this.damageFlashTime -= deltaTime;
                if (this.damageFlashTime <= 0) {
                    this.character.setColor(0xffffff);
                }
            } */
            // Note: ModularCharacter.setColor updates target color.
            // If we want it to revert, we must explicitly set it back.
            // However, batched updates might be tricky if we spam it.
            // Let's rely on takeDamage setting it to RED and then a timer reverting it.
        }

        if (this.active && !this.isDead) {
            // Revert damage flash
            if (this.damageFlashTime > 0) {
                this.damageFlashTime -= deltaTime;
                if (this.damageFlashTime <= 0 && this.character) {
                    this.character.setColor(0xffffff);
                }
            }

            if (this.isBoss) {
                this.updateBoss(deltaTime, playerPosition);
            } else {
                this.updateMinion(deltaTime, playerPosition);
            }
        } else if (this.isDead) {
            // Death Animation (ModularCharacter handles visuals, Logic handles physics)
            this.velocity.x *= 0.98;
            this.velocity.y -= 9.8 * deltaTime * this.GRAVITY_FACTOR;
            this.mesh.position.addScaledVector(this.velocity, deltaTime);
        }

        // Offscreen check
        if (!this.isBoss && this.mesh && this.mesh.position.x < -10) {
            this.shouldRemove = true;
        }
    }

    updateMinion(deltaTime, playerPosition) {
        // Movement
        this.mesh.position.add(this.velocity.clone().multiplyScalar(deltaTime));

        // Skeleton Zigzag
        if (this.type === 'skeleton') {
            this.velocity.y = Math.cos(this.timeAlive * 5) * 2;
        }

        // Dragon Chase
        if (this.type === 'dragon' && this.player && this.player.mesh) {
            if (Math.floor(this.timeAlive * 2) > Math.floor((this.timeAlive - deltaTime) * 2)) {
                // Adjust Y velocity towards player
                const dy = this.player.mesh.position.y - this.mesh.position.y;
                this.velocity.y = THREE.MathUtils.clamp(dy, -1, 1);
            }
        }

        // Shooting (Item Box does not shoot)
        if (this.type !== 'itembox') {
            this.shootTimer -= deltaTime;
            if (this.shootTimer <= 0) {
                this.shoot();
                if (this.type === 'dragon') this.shootTimer = 2.0;
                else this.shootTimer = 3.0 + Math.random();
            }
        }
    }

    updateBoss(deltaTime, playerPosition) {
        // State Machine
        if (this.bossState === 'entrance') {
            this.bossTimer += deltaTime;
            // Move into position
            const targetX = 3.5;
            if (this.mesh.position.x > targetX) {
                this.mesh.position.x -= 2 * deltaTime;
            }

            if (this.bossTimer > 6.0) { // Entrance anim length TODO When entrance anim finished, change bossState to 'idle'
                this.bossState = 'idle';
                this.bossTimer = 0;
                this.character.play('idle');
            }
            return;
        }

        if (this.bossState === 'idle') {
            // Float Up/Down
            this.mesh.position.y += this.moveDir * 1.5 * deltaTime;
            if (this.mesh.position.y > 2.5) this.moveDir = -1;
            if (this.mesh.position.y < -2.5) this.moveDir = 1;

            this.bossTimer += deltaTime;
            if (this.bossTimer > 3.0) {
                this.startBossAttack();
            }
            return;
        }

        // Attack States
        this.bossTimer += deltaTime;
        let duration = 2.0;
        if (this.bossState === 'attack_B') duration = 3.2;
        if (this.bossState === 'attack_C') duration = 2.8;

        if (this.bossTimer > duration) {
            this.bossState = 'idle';
            this.bossTimer = 0;
            this.character.play('idle');
        }
    }

    startBossAttack() {
        const rand = Math.random();
        this.bossTimer = 0;

        if (rand < 0.33) {
            this.bossState = 'attack_A';
            this.character.play('attack_A');
            this.scheduleAttackA();
        } else if (rand < 0.66) {
            this.bossState = 'attack_B';
            this.character.play('attack_B');
            this.scheduleAttackB();
        } else {
            this.bossState = 'attack_C';
            this.character.play('attack_C');
            this.scheduleAttackC();
        }
    }

    // Boss Attacks
    scheduleAttackA() {
        // 5 shots
        for (let i = 0; i < 5; i++) {
            setTimeout(() => { if (!this.active) return; this.fireBossShot('forearm_R', 0xff00ff, 0); }, 600 + i * 100);
        }
    }
    scheduleAttackB() {
        // Spiral
        const count = 20;
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                if (!this.active) return;
                const angle = (i / count) * Math.PI * 4;
                const dir = new THREE.Vector3(Math.cos(angle), Math.sin(angle), 0);
                this.fireBossShot('body_m', 0xff0000, 0, dir);
            }, 420 + i * 100);
        }
    }
    scheduleAttackC() {
        // Rapid/Scatter
        const count = 10;
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                if (!this.active) return;
                const spread = (Math.random() - 0.5) * 0.5;
                const dir = new THREE.Vector3(-1, spread, 0).normalize();
                this.fireBossShot('jaw', 0xffff00, 0, dir);
            }, 500 + i * 200);
        }
    }

    fireBossShot(muzzleName, color, delay, forceDir = null) {
        const muzzlePos = new THREE.Vector3();
        if (this.character.getMuzzlePosition(muzzleName, muzzlePos)) {
            let dir = forceDir;
            if (!dir) {
                const target = this.player && this.player.mesh ? this.player.mesh.position : new THREE.Vector3(-8, 0, 0);
                dir = new THREE.Vector3().subVectors(target, muzzlePos).normalize();
            }
            const speed = 10;
            const velocity = dir.clone().multiplyScalar(speed);
            this.bulletManager.spawnEnemyBullet(muzzlePos, velocity, 'energy', 0.5);
        }
    }

    shoot() {
        if (this.type === 'itembox') return;
        if (!this.player || !this.player.mesh) return;

        let type = 'energy';
        let speed = 5;
        let muzzleName = 'body';

        if (this.type === 'dragon') { type = 'fire'; speed = 7; muzzleName = 'muzzle'; } // Dragon has 'muzzle' part? Checked ModelData: yes 'muzzle' on body

        const muzzlePos = new THREE.Vector3();
        // Try getting muzzle from character part defined in ModelData
        let gotMuzzle = false;
        if (this.type === 'ghost') gotMuzzle = this.character.getMuzzlePosition('body', muzzlePos);
        else if (this.type === 'skeleton') gotMuzzle = this.character.getMuzzlePosition('body', muzzlePos);
        else if (this.type === 'dragon') gotMuzzle = this.character.getMuzzlePosition('body', muzzlePos); // 'body' has muzzle offset in dragon

        if (!gotMuzzle) muzzlePos.copy(this.mesh.position);

        const target = this.player.mesh.position.clone();
        const dir = new THREE.Vector3().subVectors(target, muzzlePos).normalize();
        const velocity = dir.multiplyScalar(speed);

        this.bulletManager.spawnEnemyBullet(muzzlePos, velocity, type, 0.3);
    }

    takeDamage(amount) {
        if (this.isDead || !this.active) return;
        if (this.bossState === 'entrance') return; // Invincible during entrance?

        this.hp -= amount;
        if (this.hp <= 0) {
            if (this.character) this.character.setColor(0xffffff);
            this.die();
        } else {
            if (this.character) this.character.setColor(0xff0000);
            this.damageFlashTime = 0.1;
        }
    }

    die() {
        this.isDead = true;
        this.active = false;

        if (this.character) {
            this.character.play('knockdown', false);
        }

        if (this.type === 'itembox') {
            this.droppedItem = Math.random() < 0.5 ? 'health' : 'magic';
            // Keep the item box's horizontal velocity so the dropped item moves horizontally at the same speed
            this.dropVelocity = this.velocity.clone();
        } else if (this.type === 'boss') {
            // Boss death logic?
            // Maybe slow motion or explosion?
            // For now just standard die
        }

        this.velocity.set(1.0, 1.75, 0); // Knockback right

        audioManager.playSFX('enemy_death');

        // Remove after animation
        setTimeout(() => {
            this.shouldRemove = true;
        }, 4000);
    }

    dispose() {
        if (this.character) {
            this.character.dispose();
        } else if (this.mesh) {
            this.scene.remove(this.mesh);
        }
    }
}
