/**
 * GameModelData.js
 * ゲーム全体の定義データを管理するモジュール
 */

// デモ用に256x256のテクスチャを想定して正規化値を計算
// 64px = 0.25, 128px = 0.5 ...
const ONE_PX = 1.0 / 256.0;

export const GAME_MODEL_DATA = {
    // ----------------------------------------------------
    // 1. スプライト定義 (SPRITE_DEFS)
    // ----------------------------------------------------
    SPRITE_DEFS: {
        "sample_puppet": {
            texturePaths: [
                "assets/golem_base.png", // Idx 0
                "assets/golem_face.png"  // Idx 1
            ],
            parts: {
                // --- 胴体 ---
                "body": {
                    texIndex: 0,
                    // ワールド空間での描画サイズ
                    size: { x: 64 * 0.02, y: 90 * 0.02, z: 1.0 },
                    // 正規化済みUV (0.0~1.0)
                    // ここでは画像座標(左上原点)を想定: v0=Top, v1=Bottom
                    uv: { u0: 0.0, v0: 0.25, u1: 0.25, v1: 0.60 }, // (0,64) ~ (64,154)付近
                    pivot: { x: 0, y: 0 },
                    // 当たり判定 (円)
                    collider: { x: 0, y: 0, radius: 40 * 0.02 },
                    variants: {}
                },
                // --- 頭 ---
                "head": {
                    texIndex: 1,
                    size: { x: 64 * 0.02, y: 64 * 0.02, z: 1.0 },
                    // Normal UV: (0,0) - (64,64)
                    uv: { u0: 0.0, v0: 0.0, u1: 0.25, v1: 0.25 },
                    pivot: { x: 0, y: -0.4 },
                    collider: { x: 0, y: 10 * 0.02, radius: 30 * 0.02 },
                    variants: {
                        // Normal UV: (0,0) - (64,64)
                        "normal": { u0: 0.0, v0: 0.0, u1: 0.25, v1: 0.25 },
                        // Blink UV: (64,0) - (128,64)
                        "blink": { u0: 0.25, v0: 0.0, u1: 0.5, v1: 0.25 },
                        // Angry UV: (128,0) - (192,64)
                        "angry": { u0: 0.5, v0: 0.0, u1: 0.75, v1: 0.25 }
                    }
                },
                // --- 右腕 (Muzzle付き) ---
                "arm_r": {
                    texIndex: 0,
                    size: { x: 20 * 0.02, y: 80 * 0.02, z: 1.0 },
                    uv: { u0: 0.25, v0: 0.25, u1: 0.328, v1: 0.56 },
                    pivot: { x: 0, y: 0.4 },
                    // 攻撃判定用のCollider
                    collider: { x: 0, y: -30 * 0.02, radius: 15 * 0.02 },
                    // 発射口定義 (腕の先)
                    muzzle: { x: 0, y: -40 * 0.02 }
                },
                // --- 左腕 ---
                "arm_l": {
                    texIndex: 0,
                    size: { x: 20 * 0.02, y: 80 * 0.02, z: 1.0 },
                    uv: { u0: 0.25, v0: 0.25, u1: 0.328, v1: 0.56 },
                    pivot: { x: 0, y: 0.4 },
                    collider: { x: 0, y: -30 * 0.02, radius: 15 * 0.02 },
                    variants: {}
                }
            }
        },
        "player_wizard": {
            texturePaths: ["TextureImage/player_wizard_atlas.png"],
            parts: {
                "body": {
                    texIndex: 0,
                    size: { x: 1.5, y: 1.5, z: 1.5 },
                    uv: { u0: 0.00, v0: 0.00, u1: 0.25, v1: 0.25 },
                    pivot: { x: 0, y: 0 },
                    collider: { x: 0.10, y: 0, radius: 0.45 },
                    muzzle: { x: 0.65, y: 0.00 },
                    variants: {
                        "idle_0": { u0: 0.00, v0: 0.00, u1: 0.25, v1: 0.25 },
                        "idle_1": { u0: 0.25, v0: 0.00, u1: 0.50, v1: 0.25 },
                        "idle_2": { u0: 0.50, v0: 0.00, u1: 0.75, v1: 0.25 },
                        "idle_3": { u0: 0.75, v0: 0.00, u1: 1.00, v1: 0.25 },
                        "direction_0": { u0: 0.00, v0: 0.25, u1: 0.25, v1: 0.50 },
                        "direction_1": { u0: 0.25, v0: 0.25, u1: 0.50, v1: 0.50 },
                        "direction_2": { u0: 0.50, v0: 0.25, u1: 0.75, v1: 0.50 },
                        "direction_3": { u0: 0.75, v0: 0.25, u1: 1.00, v1: 0.50 },
                        "attack_0": { u0: 0.00, v0: 0.50, u1: 0.25, v1: 0.75 },
                        "attack_1": { u0: 0.25, v0: 0.50, u1: 0.50, v1: 0.75 },
                        "attack_2": { u0: 0.50, v0: 0.50, u1: 0.75, v1: 0.75 },
                        "attack_3": { u0: 0.75, v0: 0.50, u1: 1.00, v1: 0.75 },
                        "knockdown_0": { u0: 0.00, v0: 0.75, u1: 0.25, v1: 1.00 },
                        "knockdown_1": { u0: 0.25, v0: 0.75, u1: 0.50, v1: 1.00 },
                        "knockdown_2": { u0: 0.50, v0: 0.75, u1: 0.75, v1: 1.00 },
                        "knockdown_3": { u0: 0.75, v0: 0.75, u1: 1.00, v1: 1.00 },
                    }
                }
            }
        }
    },

    // ----------------------------------------------------
    // 2. スプライトセット定義 (SPRITE_SETS)
    // part: (name), parent: (name or null), x: (unit), y: (unit), r: (deg), s: (scale), z: (z-index)
    // ----------------------------------------------------
    SPRITE_SETS: {
        "sample_puppet": {
            "pose_idle": [
                { part: "body", parent: null, x: 0 * 0.02, y: 0 * 0.02, r: 0, s: 1, z: 0 * 0.02 },
                { part: "head", parent: "body", x: 0 * 0.02, y: 50 * 0.02, r: 0, s: 1, z: 0.1 * 0.02 },
                { part: "arm_r", parent: "body", x: 40 * 0.02, y: 30 * 0.02, r: 0, s: 1, z: -0.1 * 0.02 },
                { part: "arm_l", parent: "body", x: -40 * 0.02, y: 30 * 0.02, r: 0, s: 1, z: 0.1 * 0.02 }
            ],
            "pose_attack_up": [
                { part: "body", parent: null, x: 5 * 0.02, y: -5 * 0.02, r: -5, s: 1, z: 0 * 0.02 },
                { part: "head", parent: "body", x: 2 * 0.02, y: 50 * 0.02, r: -10, s: 1, z: 0.1 * 0.02 },
                { part: "arm_r", parent: "body", x: 40 * 0.02, y: 35 * 0.02, r: 160, s: 1, z: -0.1 * 0.02 },
                { part: "arm_l", parent: "body", x: -30 * 0.02, y: 30 * 0.02, r: -20, s: 1, z: 0.1 * 0.02 }
            ],
            "pose_attack_down": [
                { part: "body", parent: null, x: -10 * 0.02, y: 0 * 0.02, r: 10, s: 1, z: 0 * 0.02 },
                { part: "head", parent: "body", x: 0 * 0.02, y: 48 * 0.02, r: 10, s: 1, z: 0.1 * 0.02 },
                { part: "arm_r", parent: "body", x: 40 * 0.02, y: 20 * 0.02, r: -45, s: 1, z: -0.1 * 0.02 },
                { part: "arm_l", parent: "body", x: -40 * 0.02, y: 30 * 0.02, r: 10, s: 1, z: 0.1 * 0.02 }
            ]
        },
        "player_wizard": {
            "pose_idle_0": [{ part: "body", parent: null, x: 0.00, y: +0.000, r: 0.00, s: 1.00, z: 0.00 }],
            "pose_idle_1": [{ part: "body", parent: null, x: 0.00, y: +0.015, r: 0.00, s: 1.00, z: 0.00 }],
            "pose_idle_2": [{ part: "body", parent: null, x: 0.00, y: +0.025, r: 0.00, s: 1.00, z: 0.00 }],
            "pose_idle_3": [{ part: "body", parent: null, x: 0.00, y: +0.030, r: 0.00, s: 1.00, z: 0.00 }],
            "pose_idle_4": [{ part: "body", parent: null, x: 0.00, y: -0.015, r: 0.00, s: 1.00, z: 0.00 }],
            "pose_idle_5": [{ part: "body", parent: null, x: 0.00, y: -0.025, r: 0.00, s: 1.00, z: 0.00 }],
            "pose_idle_6": [{ part: "body", parent: null, x: 0.00, y: -0.030, r: 0.00, s: 1.00, z: 0.00 }],
            "pose_arrow": [{ part: "body", parent: null, x: 0.00, y: +0.000, r: 0.00, s: 1.00, z: 0.00 }],
            "pose_attack": [{ part: "body", parent: null, x: 0.00, y: +0.000, r: 0.00, s: 1.00, z: 0.00 }],
            "pose_knockback": [{ part: "body", parent: null, x: 0.00, y: +0.000, r: 0.00, s: 1.00, z: 0.00 }],
            "pose_knockdown": [{ part: "body", parent: null, x: 0.00, y: +0.000, r: 0.00, s: 1.00, z: 0.00 }],
        }
    },

    // ----------------------------------------------------
    // 3. アニメーション定義 (ANIM_DEFS)
    // ----------------------------------------------------
    ANIM_DEFS: {
        "sample_puppet": {
            "idle": {
                duration: 3.0,
                loop: true,
                tracks: [
                    // --- 基本: Normal ---
                    { time: 0.0, pose: "pose_idle", uvVariant: { head: "normal" } },

                    // --- 瞬きアクション (約2.5秒後に実行) ---
                    // 直前までNormal
                    { time: 2.5, pose: "pose_idle", uvVariant: { head: "normal" } },
                    // 0.1秒だけ閉じる (Blink)
                    { time: 2.55, pose: "pose_idle", uvVariant: { head: "blink" } },
                    // すぐに戻る (Normal)
                    { time: 2.65, pose: "pose_idle", uvVariant: { head: "normal" } },

                    // --- ループ終了 ---
                    { time: 3.0, pose: "pose_idle" }
                ]
            },
            "attack": {
                duration: 0.8,
                loop: false,
                tracks: [
                    { time: 0.0, pose: "pose_idle" },
                    { time: 0.3, pose: "pose_attack_up", uvVariant: { head: "angry" } },
                    { time: 0.5, pose: "pose_attack_down" },
                    { time: 0.8, pose: "pose_idle", uvVariant: { head: "normal" } }
                ]
            }
        },
        "player_wizard": {
            "idle": {
                duration: 3.0,
                loop: true,
                tracks: [
                    { time: 0.00, pose: "pose_idle_0", uvVariant: { body: "idle_0" } },
                    { time: 0.25, pose: "pose_idle_1", uvVariant: { body: "idle_0" } },
                    { time: 0.50, pose: "pose_idle_2", uvVariant: { body: "idle_0" } },
                    { time: 0.75, pose: "pose_idle_3", uvVariant: { body: "idle_0" } },
                    { time: 1.00, pose: "pose_idle_2", uvVariant: { body: "idle_1" } },
                    { time: 1.25, pose: "pose_idle_1", uvVariant: { body: "idle_1" } },
                    { time: 1.50, pose: "pose_idle_0", uvVariant: { body: "idle_2" } },
                    { time: 1.75, pose: "pose_idle_4", uvVariant: { body: "idle_2" } },
                    { time: 2.00, pose: "pose_idle_5", uvVariant: { body: "idle_2" } },
                    { time: 2.25, pose: "pose_idle_6", uvVariant: { body: "idle_3" } },
                    { time: 2.50, pose: "pose_idle_5", uvVariant: { body: "idle_3" } },
                    { time: 2.75, pose: "pose_idle_4", uvVariant: { body: "idle_3" } },
                    { time: 3.00, pose: "pose_idle_0", uvVariant: { body: "idle_0" } },
                ]
            },
            "arrow_R": {
                duration: 0.1,
                loop: false,
                tracks: [
                    { time: 0.00, pose: "pose_arrow", uvVariant: { body: "direction_0" } },
                ]
            },
            "arrow_L": {
                duration: 0.1,
                loop: false,
                tracks: [
                    { time: 0.00, pose: "pose_arrow", uvVariant: { body: "direction_1" } },
                ]
            },
            "arrow_U": {
                duration: 0.1,
                loop: false,
                tracks: [
                    { time: 0.00, pose: "pose_arrow", uvVariant: { body: "direction_2" } },
                ]
            },
            "arrow_D": {
                duration: 0.1,
                loop: false,
                tracks: [
                    { time: 0.00, pose: "pose_arrow", uvVariant: { body: "direction_3" } },
                ]
            },
            "attack": {
                duration: 0.50,
                loop: false,
                tracks: [
                    { time: 0.00, pose: "pose_attack", uvVariant: { body: "attack_0" } },
                    { time: 0.08, pose: "pose_attack", uvVariant: { body: "attack_1" } },
                    { time: 0.16, pose: "pose_attack", uvVariant: { body: "attack_2" } },
                    { time: 0.24, pose: "pose_attack", uvVariant: { body: "attack_3" } },
                    { time: 0.40, pose: "pose_attack", uvVariant: { body: "attack_2" } },
                    { time: 0.45, pose: "pose_attack", uvVariant: { body: "attack_1" } },
                    { time: 0.50, pose: "pose_attack", uvVariant: { body: "idle_0" } },
                ]
            },
            "knockback": {
                duration: 0.20,
                loop: false,
                tracks: [
                    { time: 0.00, pose: "pose_knockback", uvVariant: { body: "knockdown_0" } },
                    { time: 0.10, pose: "pose_knockback", uvVariant: { body: "knockdown_1" } },
                    // { time: 0.20, pose: "pose_attack", uvVariant: { body: "idle_0" } },
                ]
            },
            "knockdown": {
                duration: 0.5,
                loop: false,
                tracks: [
                    { time: 0.00, pose: "pose_knockdown", uvVariant: { body: "knockdown_0" } },
                    { time: 0.10, pose: "pose_knockdown", uvVariant: { body: "knockdown_1" } },
                    { time: 0.20, pose: "pose_knockdown", uvVariant: { body: "knockdown_2" } },
                    { time: 0.30, pose: "pose_knockdown", uvVariant: { body: "knockdown_3" } },
                ]
            },
        }
    }
};
