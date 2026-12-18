import * as THREE from 'three';
import { audioManager } from '../GameEngine/AudioManager.js';
import { ChargeEffect } from './ChargeEffect.js';
import { textureManager } from '../GameEngine/TextureManager.js';
import { ModularCharacter } from '../GameEngine/ModularCharacter.js';
import { GAME_MODEL_DATA as MODEL_DATA_PLAYER } from '../CharacterSettings/ModelData_Player.js';

export class Player {
    GRAVITY_FACTOR = 0.35;
    spawnPosition = new THREE.Vector3(-8, 0, 0.003);
    constructor(scene, bulletManager, inputManager) {
        this.scene = scene;
        this.bulletManager = bulletManager;
        this.inputManager = inputManager;

        this.speed = 5;
        this.maxHp = 100;
        this.hp = 100;
        this.magic = 100;
        this.lives = 3;
        this.isDead = false;
        this.isInvulnerable = false;
        this.invulnerableTime = 0;
        this.inventory = null; // 'health' or 'magic'
        this.radius = 0.4;
        this.time = 0; // For floating animation

        this.isIntro = true; // Start in intro mode

        this.character = null;
        this.velocity = new THREE.Vector3();
        this.chargeEffect = new ChargeEffect(this.scene);
        this.setupMesh();
    }

    setupMesh() {
        const texture = textureManager.getTexture('TextureImage/player_wizard_atlas.png');
        if (texture) {
            // ModularCharacter integration
            // Map index 0 to the atlas texture, as defined in GameModelData for 'player_wizard' (implied)
            const textureMap = { 0: texture };

            this.character = new ModularCharacter(
                this.scene,
                MODEL_DATA_PLAYER,
                'player_wizard',
                this.spawnPosition.x,
                this.spawnPosition.y,
                textureMap
            );

            // this.mesh reference for compatibility with existing logic (movement, position access)
            // ModularCharacter.root is the Group containing the character
            this.mesh = this.character.root;
            this.mesh.position.set(this.spawnPosition.x, this.spawnPosition.y, this.spawnPosition.z);

            // Initial animation
            this.character.play('idle');
        }
    }

    update(deltaTime) {
        if (!this.character || !this.mesh) return;

        this.character.update(deltaTime);
        this.time += deltaTime;

        // Death Animation (ModularCharacter handles visuals, Logic handles physics)
        if (this.isDead) {
            // Apply Knockback Velocity
            this.mesh.position.addScaledVector(this.velocity, deltaTime);

            // Gravity
            this.velocity.y -= 9.8 * deltaTime * this.GRAVITY_FACTOR;

            return;
        }

        // Intro Animation
        if (this.isIntro) {
            this.velocity.set(2, 0, 0);
            this.mesh.position.addScaledVector(this.velocity, deltaTime);

            if (this.mesh.position.x >= -5) {
                this.mesh.position.x = -5;
                this.isIntro = false;
                this.velocity.set(0, 0, 0);

                // Reset attack charge
                const inputState = this.inputManager.getInput();
                if (inputState.attack) {
                    inputState.attackStartTime = Date.now();
                } else {
                    inputState.attackStartTime = 0;
                }
                inputState.attackDuration = 0;
            }
            return;
        }

        // Magic Recovery
        if (this.magic < 100) {
            this.magic += 1 * deltaTime;
            if (this.magic > 100) this.magic = 100;
        }

        // Invulnerability Blink Logic
        if (this.isInvulnerable) {
            this.invulnerableTime -= deltaTime;
            const blinkPeriod = 0.5;
            const phase = this.invulnerableTime % blinkPeriod;

            if (phase > blinkPeriod / 2) {
                // Visible
                this.character.setOpacity(1.0);
            } else {
                // Invisible/Transparent
                this.character.setOpacity(0.2);
            }

            if (this.invulnerableTime <= 0) {
                this.isInvulnerable = false;
                this.character.setOpacity(1.0);
                this.character.setColor(0xffffff);
            }
        }

        // Movement
        const input = this.inputManager.getInput();
        this.velocity.set(0, 0, 0);

        // Analog Movement
        if (input.moveVector && (input.moveVector.x !== 0 || input.moveVector.y !== 0)) {
            this.velocity.set(input.moveVector.x, input.moveVector.y, 0).multiplyScalar(this.speed);
        } else {
            // Digital Movement
            if (input.left) this.velocity.x = -1;
            if (input.right) this.velocity.x += 1;
            if (input.up) this.velocity.y = 1;
            if (input.down) this.velocity.y += -1;

            if (this.velocity.lengthSq() > 0) {
                this.velocity.normalize().multiplyScalar(this.speed);
            }
        }

        // Floating Sway
        this.velocity.y += Math.sin(this.time * 3.0) * 0.25;

        // Apply Velocity
        this.mesh.position.addScaledVector(this.velocity, deltaTime);

        // Bounds Checking
        this.mesh.position.x = Math.max(-6.7, Math.min(6.7, this.mesh.position.x));
        this.mesh.position.y = Math.max(-3.7, Math.min(3.7, this.mesh.position.y));

        // Animation State Logic
        // Determine directional animation based on velocity (excluding the sway)
        // Sway adds Y velocity, so direct comparison might be noisy?
        // Let's use input flags or raw velocity direction before sway.
        // Actually, let's use the input state for cleaner animation trigger.
        // But analog stick?

        // Priority: Attack > Knockback > Movement > Idle
        // Since play() checks current state internally or we can just call it (it has mixer check).
        // ModularCharacter.play() restarts animation. We don't want to restart loop animation every frame.
        // We should check what's playing? ModularCharacter doesn't expose `currentAnim` easily?
        // Actually play() restarts if called. We should avoid calling it every frame if same anim.

        // Wait, ModularCharacter.js: play(animName) -> mixer.clipAction()... .play()
        // If we call play('arrow_R') every frame, it might reset?
        // Ideally ModularCharacter should handle "if already playing, don't restart".
        // But currently it stopsAllAction then plays. So we MUST filter here.
        // We need to track `currentAnim`.

        let targetAnim = 'idle';

        // Directional Logic
        // Threshold for analog input to trigger directional sprite
        const moveThreshold = 0.5;

        if (this.velocity.x > 1.0) targetAnim = 'arrow_R'; // >1.0 to account for sway? No X is 0 base.
        else if (this.velocity.x < -1.0) targetAnim = 'arrow_L';
        else if (this.velocity.y > 1.0) targetAnim = 'arrow_U'; // Sway is +/- 0.25. Speed is 5.
        else if (this.velocity.y < -1.0) targetAnim = 'arrow_D';

        // Refined Logic using Input for responsiveness
        if (input.right || (input.moveVector && input.moveVector.x > 0.3)) targetAnim = 'arrow_R';
        else if (input.left || (input.moveVector && input.moveVector.x < -0.3)) targetAnim = 'arrow_L';
        else if (input.up || (input.moveVector && input.moveVector.y > 0.3)) targetAnim = 'arrow_U';
        else if (input.down || (input.moveVector && input.moveVector.y < -0.3)) targetAnim = 'arrow_D';

        // Attack Logic handled in fire()
        // Death Logic handled in die()

        // We need to store currentAnim on character or here?
        // Let's store on this class.
        if (this.currentAnim !== targetAnim && !this.isAttacking && !this.isDying) {
            this.character.play(targetAnim, false);
            this.currentAnim = targetAnim;
        }

        // Attack Input
        if (input.attack) {
            const chargeTime = this.inputManager.getDuration('attack');
            this.chargeEffect.update(deltaTime, chargeTime, this.mesh.position, this.magic);
        } else {
            const chargeTime = this.inputManager.getDuration('attack');
            if (chargeTime > 0) {
                this.fire(chargeTime);
            }
            this.chargeEffect.update(deltaTime, 0, this.mesh.position, this.magic);
            this.chargeEffect.stop();
        }

        // Item Use
        if (input.item) {
            this.useItem();
        }
    }

    fire(chargeTime) {
        // ... (Power calculation same as before)
        const t = Math.min(chargeTime, 5.0);
        let power = 1;
        if (t >= 1.0) power = Math.pow(2, t);
        if (this.magic < power) power = this.magic;
        if (this.magic < 1) return;

        this.magic -= power;

        // ... (Size/Color calculation)
        const minPower = 1;
        const maxPower = 32;
        const minSize = 0.3;
        const maxSize = 2.0;
        const ratio = (power - minPower) / (maxPower - minPower);
        const clampedRatio = Math.max(0, Math.min(1, ratio));
        const size = minSize + (maxSize - minSize) * clampedRatio;
        const g = Math.floor(255 * (1 - clampedRatio));
        const color = (0xFF << 16) | (g << 8) | 0x00;

        // Spawn Position
        const muzzlePos = new THREE.Vector3();
        // Try to get muzzle from character "body" part
        if (this.character.getMuzzlePosition('body', muzzlePos)) {
            // Adjust Z if needed? usually correct from world pos
        } else {
            // Fallback (offset from root)
            muzzlePos.copy(this.mesh.position).add(new THREE.Vector3(0.5, 0, 0));
        }

        this.bulletManager.spawnBullet(muzzlePos, size, power, color);
        audioManager.playSFX('attack_player');

        // Play Attack Animation
        this.character.play('attack');
        this.isAttacking = true;
        this.currentAnim = 'attack';

        // Reset attacking flag after animation duration
        // attack duration is 0.5s in GameModelData
        setTimeout(() => {
            this.isAttacking = false;
            // Next update will pick up idle/move
        }, 500);
    }

    useItem() {
        if (!this.inventory) return;

        if (this.inventory === 'health') {
            if (this.hp < 100) {
                this.hp = 100;
                audioManager.playSFX('item_use');
            } else {
                this.lives++;
                audioManager.playSFX('1up');
            }
        } else if (this.inventory === 'magic') {
            if (this.magic < 100) {
                this.magic = 100;
                audioManager.playSFX('item_use');
            } else {
                audioManager.playSFX('flush');
            }
        }
        this.inventory = null;
    }

    collectItem(type) {
        this.inventory = type;
        audioManager.playSFX('item_get');
    }

    takeDamage(amount) {
        if (this.isInvulnerable || this.isDead) return;

        this.hp -= amount;
        audioManager.playSFX('damage');

        if (this.hp <= 0) {
            this.hp = 0;
            this.die();
        } else {
            this.character.play('knockback');
            this.isInvulnerable = true;
            this.invulnerableTime = 2.0;
            this.character.setColor(0xff0000); // Red
        }
    }

    die() {
        this.isDead = true;
        this.lives--;
        this.isDying = true;

        // Play Knockdown/Knockback Animation
        // "knockdown" seems appropriate for death
        this.character.play('knockdown', false); // No auto return? Or yes?
        // Actually knockdown loop logic: GameModelData says loop: false, duration 0.5

        // Visual effects (Fade/Scale handled in update?) 
        // Logic says "Shrink and Fade". ModularCharacter setOpacity works.
        // Scale? We can scale the root mesh.

        const knockbackVec =
            this.velocity.clone().multiplyScalar(-1)
                .normalize().multiplyScalar(this.speed * 0.25)
                .add(new THREE.Vector3(0, 1.25, 0));
        this.velocity.copy(knockbackVec);

        if (this.lives >= 0) {
            setTimeout(() => {
                this.respawn();
            }, 3000);
        }
    }

    respawn() {
        this.isDead = false;
        this.isDying = false;
        this.hp = this.maxHp;
        this.magic = 100;
        this.mesh.visible = true;
        this.mesh.scale.setScalar(1);

        this.character.setOpacity(1.0);
        this.character.setColor(0xffffff);
        this.character.play('idle');

        this.mesh.position.set(this.spawnPosition.x, this.spawnPosition.y, this.spawnPosition.z);
        this.isIntro = true;

        this.isInvulnerable = true;
        this.invulnerableTime = 3.0;
    }
}
