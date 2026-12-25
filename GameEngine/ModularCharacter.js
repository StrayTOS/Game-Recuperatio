/**
 * ModularCharacter.js
 * キャラクターの構築とアニメーション制御を行うクラス
 */
import * as THREE from 'three';

export class ModularCharacter {
    constructor(scene, gameModelData, charId, x, y, textureMap) {
        this.gameModelData = gameModelData;
        this.charId = charId;
        this.textureMap = textureMap; // { index: Texture }

        this.root = new THREE.Group();
        this.root.name = charId;
        this.root.position.set(x, y, 0);
        scene.add(this.root);

        this.parts = {};     // visual meshes
        this.colliders = {}; // collider objects
        this.muzzles = {};   // muzzle objects

        this.mixer = new THREE.AnimationMixer(this.root);
        this.clips = {};
        this._currentAction = null;

        // State for batch updates
        this._targetOpacity = 1.0;
        this._currentOpacity = 1.0;
        this._targetColor = null; // null implies no pending change or default
        this._currentColor = new THREE.Color(0xFFFFFF); // Default White

        this.init();
    }

    init() {
        const spriteDefs = this.gameModelData.SPRITE_DEFS[this.charId];
        if (!spriteDefs) {
            console.error(`Character ID ${this.charId} not found in SPRITE_DEFS.`);
            return;
        }

        // --- 1. パーツの生成 ---
        Object.keys(spriteDefs.parts).forEach(partName => {
            const partDef = spriteDefs.parts[partName];

            // A. メッシュ生成 (Sizeプロパティを使用)
            const geometry = new THREE.PlaneGeometry(partDef.size.x, partDef.size.y);

            // Pivot調整 (Geometryの頂点をずらす)
            // CharacterDataGenerator.html の pivot はワールド単位（Up+）で定義されており、
            // ピボット点をローカル原点 (0, 0) に合わせるため -pivot だけ平行移動する。
            geometry.translate(
                -partDef.pivot.x,
                -partDef.pivot.y,
                0
            );

            // マテリアル (テクスチャID参照)
            const texture = this.textureMap[partDef.texIndex];
            const material = new THREE.MeshBasicMaterial({
                map: texture,
                transparent: true,
                side: THREE.DoubleSide,
                alphaTest: 0.5
            });

            const mesh = new THREE.Mesh(geometry, material);
            mesh.name = `${this.charId}_${partName}`;

            // Meshの直下にプロパティとして定義する
            mesh.userData = { def: partDef }; // defは静的なのでuserDataでOK
            mesh.uvVariant = 0;               // アニメーション対象は直下に置く

            // 初期UV適用
            this.updateMeshUV(mesh, 0);

            // --- B. 付属オブジェクト生成 (Collider / Muzzle) ---
            // これらをパーツの子にすることで、ボーンアニメーションに追従させる

            // Collider
            if (partDef.collider) {
                // コライダー用オブジェクト（デバッグ表示は既定で非表示）
                const colGeo = new THREE.CircleGeometry(partDef.collider.radius, 16);
                const colMat = new THREE.MeshBasicMaterial({ color: 0x00ff00, wireframe: true, visible: false });
                const colMesh = new THREE.Mesh(colGeo, colMat);

                colMesh.position.set(partDef.collider.x, partDef.collider.y, 0.1); // 手前に表示
                colMesh.name = `${mesh.name}_collider`;

                mesh.add(colMesh); // パーツの子にする
                this.colliders[partName] = colMesh;
            }

            // Muzzle
            if (partDef.muzzle) {
                const muzzleObj = new THREE.Group(); // 空のオブジェクト
                muzzleObj.position.set(partDef.muzzle.x, partDef.muzzle.y, 0);
                muzzleObj.name = `${mesh.name}_muzzle`;

                mesh.add(muzzleObj);
                this.muzzles[partName] = muzzleObj;
            }

            this.parts[partName] = mesh;
            this.root.add(mesh); // 仮配置
        });

        // --- 2. 階層構造構築 ---
        const animKey = Object.keys(this.gameModelData.SPRITE_SETS[this.charId])[0];
        this.applyHierarchy(animKey);

        // --- 3. アニメーション生成 ---
        this.generateAnimations();
    }

    applyHierarchy(poseName) {
        const poseData = this.gameModelData.SPRITE_SETS[this.charId][poseName];
        // console.log(`applyHierarchy: ${poseName} this.charId: ${this.charId} poseData: ${JSON.stringify(poseData)}`);
        if (!poseData) return;

        poseData.forEach(node => {
            const mesh = this.parts[node.part];
            if (!mesh) return;

            if (node.parent && this.parts[node.parent]) {
                this.parts[node.parent].add(mesh);
            } else {
                this.root.add(mesh);
            }

            // 初期ポーズの Transform を適用（エディタは Y-down のため Z回転は反転）
            mesh.position.set(node.x || 0, node.y || 0, node.z || 0);
            mesh.rotation.set(0, 0, -(node.r || 0) * Math.PI / 180);
            const scale = node.s !== undefined ? node.s : 1;
            mesh.scale.set(scale, scale, 1);
        });
    }

    generateAnimations() {
        const animDefs = this.gameModelData.ANIM_DEFS[this.charId];
        const spriteSets = this.gameModelData.SPRITE_SETS[this.charId];

        Object.keys(animDefs).forEach(animName => {
            const animData = animDefs[animName];
            const tracks = [];
            const partTimelines = {};

            animData.tracks.forEach(keyframe => {
                const pose = spriteSets[keyframe.pose];
                if (!pose) return;

                pose.forEach(node => {
                    if (!partTimelines[node.part]) partTimelines[node.part] = [];

                    const q = new THREE.Quaternion().setFromAxisAngle(
                        new THREE.Vector3(0, 0, 1), -(node.r || 0) * Math.PI / 180
                    );
                    const s = node.s !== undefined ? node.s : 1;

                    partTimelines[node.part].push({
                        time: keyframe.time,
                        pos: [node.x, node.y, node.z],
                        rot: [q.x, q.y, q.z, q.w],
                        scale: [s, s, 1],
                        uvIdx: this.getUVIndex(node.part, keyframe.uvVariant)
                    });
                });
            });

            // Track生成ループ
            Object.keys(partTimelines).forEach(partName => {
                const pTime = partTimelines[partName];
                const meshName = `${this.charId}_${partName}`;

                // 配列の変換
                const times = pTime.map(k => k.time);
                const pos = [], rot = [], scales = [], uvs = [];

                pTime.forEach(k => {
                    pos.push(...k.pos);
                    rot.push(...k.rot);
                    scales.push(...k.scale);
                    uvs.push(k.uvIdx);
                });

                // 1. 位置・回転・スケールをトラックに追加
                tracks.push(new THREE.VectorKeyframeTrack(`${meshName}.position`, times, pos));
                tracks.push(new THREE.QuaternionKeyframeTrack(`${meshName}.quaternion`, times, rot));
                tracks.push(new THREE.VectorKeyframeTrack(`${meshName}.scale`, times, scales));

                // 2. UVトラックの生成に条件を追加
                // パーツに variants 定義がある場合のみ、UVアニメーション用のトラックを追加する
                const partDef = this.gameModelData.SPRITE_DEFS[this.charId].parts[partName];

                if (partDef.variants && Object.keys(partDef.variants).length > 0) {
                    // メッシュ直下のプロパティ "uvVariant" を指すようにする
                    const uvTrack = new THREE.NumberKeyframeTrack(`${meshName}.uvVariant`, times, uvs);
                    uvTrack.setInterpolation(THREE.InterpolateDiscrete); // 補間なし設定
                    tracks.push(uvTrack);
                }
            });

            const clip = new THREE.AnimationClip(animName, animData.duration, tracks);
            this.clips[animName] = clip;
        });
    }

    getUVIndex(partName, uvVariantDef) {
        if (!uvVariantDef || !uvVariantDef[partName]) return 0;
        const vName = uvVariantDef[partName];
        let index = Object.keys(this.gameModelData.SPRITE_DEFS[this.charId].parts[partName].variants).indexOf(vName);
        return index >= 0 ? index : 0;
    }

    /**
     * UV座標更新処理
     * 正規化された u0,v0,u1,v1 を使用してUV Attributeを書き換える
     */
    updateMeshUV(mesh, variantIdx) {
        const def = mesh.userData.def;
        let targetUV = def.uv;

        if (def.variants && Object.entries(def.variants).length > 0) {
            const [key, ref] = Object.entries(def.variants)[variantIdx];
            if (ref) { targetUV = ref; }
            // console.log(`updateMeshUV(): variantIdx: ${variantIdx} def: ${JSON.stringify(def)} def.uv: ${JSON.stringify(def.uv)} targetUV: ${JSON.stringify(targetUV)}`);
        }

        // 正規化済みなので直接適用 (ただしY軸反転はThree.jsの慣習に合わせて考慮)
        // Image Space (Top-Left 0,0) -> UV Space (Bottom-Left 0,0)
        // v_gl = 1.0 - v_img

        const u0 = targetUV.u0;
        const u1 = targetUV.u1;
        const v1 = 1.0 - targetUV.v0; // Top
        const v0 = 1.0 - targetUV.v1; // Bottom

        const uvAttr = mesh.geometry.attributes.uv;
        // 頂点順序: 左上, 右上, 左下, 右下
        uvAttr.setXY(0, u0, v1); // Top-Left
        uvAttr.setXY(1, u1, v1); // Top-Right
        uvAttr.setXY(2, u0, v0); // Bottom-Left
        uvAttr.setXY(3, u1, v0); // Bottom-Right

        uvAttr.needsUpdate = true;
    }

    // Muzzleのワールド座標を取得するユーティリティ
    getMuzzlePosition(partName, targetVector) {
        if (this.muzzles[partName]) {
            this.muzzles[partName].getWorldPosition(targetVector);
            return true;
        }
        return false;
    }

    update(delta) {
        if (!this.mixer) return;
        this.mixer.update(delta);

        // バッチ処理：Opactity更新
        if (this._targetOpacity !== this._currentOpacity) {
            this._currentOpacity = this._targetOpacity;
            Object.values(this.parts).forEach(mesh => {
                if (mesh.material) {
                    mesh.material.opacity = this._currentOpacity;
                }
            });
        }

        // バッチ処理：Color更新
        if (this._targetColor !== null) {
            // Compare hex values to check if change is needed
            // _targetColor is expected to be a number (0xRRGGBB) or Color object? 
            // User says "0xRRGGBB" number.

            // Check if we need to update. 
            // We can store current as hex integer for easy comparison.
            const targetHex = this._targetColor;
            if (this._currentColor.getHex() !== targetHex) {
                this._currentColor.setHex(targetHex);
                Object.values(this.parts).forEach(mesh => {
                    if (mesh.material) {
                        mesh.material.color.setHex(targetHex);
                    }
                });
            }
            this._targetColor = null; // Reset target after applied? Or keep?
            // If we reset, we might miss if set again to samething? No.
            // But if we want to support continuous setting (like lerping), we should just compare.
            // Let's keep _targetColor as the "desired state".
            // However, implementing "change detection" logic:
        }

        // UVアニメーション反映 (最適化版)
        Object.values(this.parts).forEach(mesh => {
            // 現在のアニメーション値 (Floatになる可能性があるので丸める)
            const currentVariantIdx = Math.round(mesh.uvVariant);

            // 前回の値と異なるときだけ更新処理を行う
            // (初回更新のために undefined チェックも含める)
            if (mesh.userData.lastVariantIdx !== currentVariantIdx) {

                // UVを更新
                this.updateMeshUV(mesh, currentVariantIdx);

                // 現在値を「前回の値」として記録
                mesh.userData.lastVariantIdx = currentVariantIdx;

                // デバッグ用: もし瞬きしない場合はこのログが出るか確認してください
                // console.log(`UV Updated: ${mesh.name} -> ${currentVariantIdx}`);
            }
        });
    }

    /**
     * 指定したアニメーションを再生する
     * @param {string} animName - 再生するアニメーションの名前
     * @param {boolean} autoReturnToIdle - アニメーションが完了したらidleに戻す
     * @param {number} fadeDuration - 前アニメーションからのクロスフェード秒数（0で即時切替）
     */
    play(animName, autoReturnToIdle = true, fadeDuration = 0) {
        if (!this.clips[animName]) return;
        const action = this.mixer.clipAction(this.clips[animName]);
        if (this._currentAction === action && action.isRunning()) { return; } // prevent multiple play
        const loopDef = this.gameModelData.ANIM_DEFS[this.charId][animName].loop;
        const prevAction = this._currentAction;

        this.mixer.removeEventListener("finished", this.onFinished);
        if (!loopDef && autoReturnToIdle) {
            this.mixer.addEventListener("finished", this.onFinished, { once: true });
        }

        action.reset();
        action.enabled = true;
        action.setEffectiveTimeScale(1);
        action.setEffectiveWeight(1);
        action.setLoop(loopDef ? THREE.LoopRepeat : THREE.LoopOnce);
        action.clampWhenFinished = !loopDef;

        if (prevAction && prevAction !== action && fadeDuration > 0) {
            action.play();
            action.crossFadeFrom(prevAction, fadeDuration, false);
        } else {
            this.mixer.stopAllAction();
            action.play();
        }

        this._currentAction = action;
        // 切替直後に即座に評価し、1フレームの未評価／フリッカーを防ぐ
        this.mixer.update(0);
    }

    /**
     * アニメーションが完了したときに呼ばれる
     */
    onFinished = (event) => {
        // console.log(`Animation finished: ${event.action.getClip().name} target=${event.target}`);
        this.play("idle");  // return to default animation
    }

    // TODO setXXXX() 系はObject.values()で処理しているので多重になる懸念がある。updateの同等処理内で一括して変更する方が効率的。

    /**
     * キャラクター全体の不透明度を設定する
     * @param {number} opacity - 0.0 (透明) 〜 1.0 (不透明)
     */
    setOpacity(opacity) {
        // 即時適用せず、次のupdateで一括適用するフラグ/値をセット
        this._targetOpacity = opacity;
    }

    /**
     * キャラクター全体の色を設定する
     * @param {number} color - 0xRRGGBB
     */
    setColor(color) {
        // 即時適用せず、次のupdateで一括適用するフラグ/値をセット
        this._targetColor = color;
    }

    /**
     * リソースを解放し、オブジェクトを破棄可能にする
     * 呼び出し後はこのインスタンスを利用しないでください
     */
    dispose() {
        // 1. アニメーションシステムの停止と解放
        if (this.mixer) {
            // TODO : 必要に応じてEventListenerを削除する。
            // this.mixer.removeEventListener('loop', this.onLoop);
            // this.mixer.removeEventListener('finished', this.onFinished);
            this.mixer.stopAllAction();
            this.mixer.uncacheRoot(this.root);
            this.mixer = null;
        }

        // 2. シーン(親)からの離脱
        if (this.root.parent) {
            this.root.parent.remove(this.root);
        }

        // 3. 子孫要素を再帰的に走査してGeometryとMaterialを破棄
        this.root.traverse((node) => {
            if (node.isMesh) {
                // Geometryの破棄 (GPUメモリの解放)
                if (node.geometry) {
                    node.geometry.dispose();
                }

                // Materialの破棄 (GPUメモリ/シェーダーの解放)
                if (node.material) {
                    if (Array.isArray(node.material)) {
                        node.material.forEach(m => m.dispose());
                    } else {
                        node.material.dispose();
                    }
                }
            }

            // ユーザーデータの参照切り（循環参照防止）
            node.userData = null;
        });

        // 4. 内部参照の完全消去
        // これによりJSのGCがオブジェクト自体を回収できるようになります
        this.parts = null;
        this.colliders = null;
        this.muzzles = null;
        this.clips = null;
        this._currentAction = null;

        // 共有リソース（gameModelDataやTexture）への参照を切る
        // ※Texture自体のdispose()は行いません（他のキャラと共有している前提のため）
        this.gameModelData = null;
        this.textureMap = null;

        this.root = null;
    }
}
