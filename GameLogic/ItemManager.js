import * as THREE from 'three';
import { textureManager } from '../GameEngine/TextureManager.js';
import { ModularCharacter } from '../GameEngine/ModularCharacter.js';
import { GAME_MODEL_DATA as MODEL_DATA_ITEM_BOX } from '../CharacterSettings/ModelData_Item_Box.js';
import { GAME_MODEL_DATA as MODEL_DATA_ITEM_HEALTH } from '../CharacterSettings/ModelData_Item_Health.js';
import { GAME_MODEL_DATA as MODEL_DATA_ITEM_MAGIC } from '../CharacterSettings/ModelData_Item_Magic.js';

export class ItemManager {
    constructor(scene) {
        this.scene = scene;
        this.items = [];
    }

    spawnItem(position, type, velocity) {
        let modelData, charId, texturePath;

        if (type === 'itembox') {
            modelData = MODEL_DATA_ITEM_BOX;
            charId = 'item_box';
            texturePath = 'TextureImage/items_effects_atlas.png'; // Defined in ModelData, but preloaded in main.js
        } else if (type === 'health') {
            modelData = MODEL_DATA_ITEM_HEALTH;
            charId = 'item_health';
            texturePath = 'TextureImage/items_effects_atlas.png';
        } else if (type === 'magic') {
            modelData = MODEL_DATA_ITEM_MAGIC;
            charId = 'item_magic';
            texturePath = 'TextureImage/items_effects_atlas.png';
        } else {
            console.warn(`Unknown item type: ${type}`);
            return;
        }

        const texture = textureManager.getTexture(texturePath);
        if (texture) {
            const textureMap = { 0: texture };
            const character = new ModularCharacter(
                this.scene,
                modelData,
                charId,
                position.x,
                position.y,
                textureMap
            );

            // Play idle animation
            character.play('idle');

            // Setup item logic object
            const item = {
                character: character, // Store reference to ModularCharacter
                mesh: character.root,   // ModularCharacter.root is the Group
                type: type,
                active: true,
                velocity: velocity ? velocity.clone() : new THREE.Vector3(-1, 0, 0),
                isFading: false,
                fadeTime: 0,
                shouldRemove: false,
                radius: 0.4 // Default radius, though logic might checking collision against mesh?
                // Logic uses checkCollisions in ShootingScreen: isColliding(obj1, obj2)
                // obj.radius || 0.5.
            };

            // Adjust Z position
            item.mesh.position.z = position.z || 0.002;

            this.items.push(item);
        } else {
            console.error(`Texture not found for item: ${texturePath}`);
        }
    }

    update(deltaTime) {
        this.items.forEach(item => {
            if (item.shouldRemove) return;

            // ModularCharacter update
            if (item.character) {
                item.character.update(deltaTime);
            }

            if (item.isFading) {
                item.fadeTime -= deltaTime;
                const alpha = Math.max(0, item.fadeTime / 2.5);

                if (item.character) {
                    item.character.setOpacity(alpha);
                }

                if (item.fadeTime <= 0) {
                    item.shouldRemove = true;
                }

                if (item.isCollected) {
                    const target = new THREE.Vector3(0, 3.5, 0);
                    const dir = new THREE.Vector3().subVectors(target, item.mesh.position).normalize();
                    const speed = 15;
                    item.mesh.position.addScaledVector(dir, speed * deltaTime);

                    if (item.mesh.position.distanceTo(target) < 0.5) {
                        item.shouldRemove = true;
                    }
                    return;
                }
                return;
            }

            if (!item.active) return;
            if (!item.mesh) return;

            item.mesh.position.add(item.velocity.clone().multiplyScalar(deltaTime));

            // Bounds check
            if (item.mesh.position.x < -10) {
                item.active = false;
                item.shouldRemove = true;
            }
        });

        // Cleanup
        this.items = this.items.filter(item => {
            if (item.shouldRemove) {
                if (item.character) {
                    item.character.dispose();
                } else if (item.mesh) {
                    this.scene.remove(item.mesh);
                }
                return false;
            }
            return true;
        });
    }

    collect(item) {
        item.active = false;
        item.isFading = true;
        item.isCollected = true;
        item.fadeTime = 2.5;
    }

    deactivate(item) {
        item.active = false;
        item.isFading = true;
        item.fadeTime = 2.5;
    }
}
