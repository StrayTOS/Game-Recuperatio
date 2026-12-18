import * as THREE from 'three';
import { BaseScene } from '../GameEngine/BaseScene.js';
import { audioManager } from '../GameEngine/AudioManager.js';
import { textureManager } from '../GameEngine/TextureManager.js';
import { GeometryUtils } from '../GameEngine/GeometryUtils.js';

export class PrologueScreen extends BaseScene {
    setup() {
        audioManager.playBGM('Prologue');

        // Background (Vine design window)
        const texture = textureManager.getTexture('TextureImage/prologue_window.png');
        if (texture) {
            const geometry = new THREE.PlaneGeometry(16, 16);
            const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide });
            const bg = new THREE.Mesh(geometry, material);
            bg.position.z = -1;
            this.scene.add(bg);

            // Sub Background to create a sense of depth
            this.setup_sub_bg(bg);

            // Start Background Animation
            this.startBackgroundAnimation(bg, { x: 0, y: 8 - 3.8 }, { x: 0, y: -2 }, 1.02, 1.02, 22.5);
        } else {
            this.scene.background = new THREE.Color(0x112211);
        }

        this.createUI();
    }

    setup_sub_bg(parent) {
        // Background
        this.sub_bg = new THREE.Group();
        parent.add(this.sub_bg);

        const texture = textureManager.getTexture('TextureImage/stage1_atlas.png');
        if (texture) {
            const meshWidth = 9;
            const meshHeight = 9;
            const geometry = new THREE.PlaneGeometry(meshWidth, meshHeight);

            // Use the new utility to set UVs
            GeometryUtils.setAtlasCellUVs(geometry, 4, 4, 13);

            const material = new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide });
            const mesh = new THREE.Mesh(geometry, material);
            this.sub_bg.add(mesh);

            // Coordinates are specified behind the background to create a sense of depth.
            this.sub_bg.position.z = -3.5;
            this.sub_bg.scale.set(2.0, 2.0, 1);
        }
    }


    createUI() {
        const container = document.createElement('div');
        container.style.position = 'absolute';
        container.style.top = '5%';
        container.style.left = '10%';
        container.style.width = '80%';
        container.style.height = '90%';
        container.style.overflow = 'hidden';
        container.style.color = 'white';
        container.style.fontFamily = 'serif';
        container.style.fontSize = '32px';
        container.style.textShadow = '1px 1px 4px black';

        const textContent = document.createElement('div');
        textContent.innerText =
            `In a world where magic whispers\n through the ancient trees...\n\n
            A darkness has befallen the land.\n\n
            The Great Tree, source of all mana, is withering.\n\n
            You, a young wizard, must embark on a journey\n to retrieve the lost mana crystals.\n\n
            Only then can the balance be restored.\n\n
            Fly forth, and bring light back to the forest.`;
        textContent.style.position = 'absolute';
        textContent.style.top = '100%';
        textContent.style.width = '100%';
        textContent.style.textAlign = 'center';

        // Scrolling animation
        textContent.animate([
            { top: '100%' },
            { top: '-150%' }
        ], {
            duration: 25000,
            iterations: 1,
            fill: 'forwards'
        });

        container.appendChild(textContent);
        this.uiContainer.appendChild(container);

        // Play Icon (Progress Button)
        const playIcon = document.createElement('div');
        playIcon.style.position = 'absolute';
        playIcon.style.bottom = '64px';
        playIcon.style.right = '64px';
        playIcon.style.width = '90px';
        playIcon.style.height = '90px';
        playIcon.style.border = '6px solid white';
        playIcon.style.borderRadius = '50%';
        playIcon.style.cursor = 'pointer';
        playIcon.style.pointerEvents = 'auto';

        // Triangle shape
        const triangle = document.createElement('div');
        triangle.style.width = '0';
        triangle.style.height = '0';
        triangle.style.borderTop = '25px solid transparent';
        triangle.style.borderBottom = '25px solid transparent';
        triangle.style.borderLeft = '50px solid white';
        triangle.style.position = 'absolute';
        triangle.style.top = '50%';
        triangle.style.left = '55%';
        triangle.style.transform = 'translate(-50%, -50%)';
        playIcon.appendChild(triangle);

        // Blink animation
        playIcon.animate([
            { opacity: 1 },
            { opacity: 0.2 },
            { opacity: 1 }
        ], {
            duration: 5000,
            iterations: Infinity
        });

        playIcon.onclick = () => {
            if (!this.inputLocked) this.nextScene();
        };

        this.uiContainer.appendChild(playIcon);
    }

    nextScene() {
        audioManager.playSFX('confirm');
        this.transitionTo('Objective');
    }

    update(deltaTime) {
        super.update(deltaTime);
        if (this.handleFullscreenInput()) return;
        const input = this.game.inputManager.getInput();
        if (input.confirm && !this.inputLocked) {
            this.nextScene();
        }
    }
}
