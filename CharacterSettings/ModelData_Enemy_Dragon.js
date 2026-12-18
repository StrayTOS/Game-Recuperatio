export const GAME_MODEL_DATA = {
    SPRITE_DEFS: {
        "dragon": {
            texturePaths: ["TextureImage/enemy_dragon_atlas.png"],
            parts: {
                body: {
                    texIndex: 0,
                    size: { x: 4, y: 4, z: 1 },
                    uv: { u0: 0, v0: 0, u1: 0.25, v1: 0.25 },
                    pivot: { x: 0, y: 0 },
                    collider: { x: 0, y: 0, radius: 1.50 },
                    muzzle: { x: -1.80, y: 0.50 },
                    variants: { idle_0: { u0: 0, v0: 0, u1: 0.25, v1: 0.25 }, idle_1: { u0: 0.25, v0: 0, u1: 0.50, v1: 0.25 }, idle_2: { u0: 0.50, v0: 0, u1: 0.75, v1: 0.25 }, idle_3: { u0: 0.75, v0: 0, u1: 1, v1: 0.25 }, direction_0: { u0: 0, v0: 0.25, u1: 0.25, v1: 0.50 }, direction_1: { u0: 0.25, v0: 0.25, u1: 0.50, v1: 0.50 }, direction_2: { u0: 0.50, v0: 0.25, u1: 0.75, v1: 0.50 }, direction_3: { u0: 0.75, v0: 0.25, u1: 1, v1: 0.50 }, attack_0: { u0: 0, v0: 0.50, u1: 0.25, v1: 0.75 }, attack_1: { u0: 0.25, v0: 0.50, u1: 0.50, v1: 0.75 }, attack_2: { u0: 0.50, v0: 0.50, u1: 0.75, v1: 0.75 }, attack_3: { u0: 0.75, v0: 0.50, u1: 1, v1: 0.75 }, knockdown_0: { u0: 0, v0: 0.75, u1: 0.25, v1: 1 }, knockdown_1: { u0: 0.25, v0: 0.75, u1: 0.50, v1: 1 }, knockdown_2: { u0: 0.50, v0: 0.75, u1: 0.75, v1: 1 }, knockdown_3: { u0: 0.75, v0: 0.75, u1: 1, v1: 1 } }
                }
            }
        }
    },
    SPRITE_SETS: {
        "dragon": {
            pose_default: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_idle_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_idle_1: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_idle_2: [{ part: "body", parent: null, x: 0, y: 0.10, r: 0, s: 1, z: 0 }],
            pose_idle_3: [{ part: "body", parent: null, x: 0, y: 0.20, r: 0, s: 1, z: 0 }],
            pose_idle_4: [{ part: "body", parent: null, x: 0, y: 0.26, r: 0, s: 1, z: 0 }],
            pose_idle_5: [{ part: "body", parent: null, x: 0, y: 0.08, r: 0, s: 1, z: 0 }],
            pose_idle_6: [{ part: "body", parent: null, x: 0, y: 0.05, r: 0, s: 1, z: 0 }],
            pose_idle_7: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_idle_8: [{ part: "body", parent: null, x: 0, y: -0.05, r: 0, s: 1, z: 0 }],
            pose_idle_9: [{ part: "body", parent: null, x: 0, y: -0.05, r: 0, s: 1, z: 0 }],
            pose_idle_10: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_arrow_R_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_arrow_L_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_arrow_U_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_arrow_D_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_attack_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_attack_1: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_attack_2: [{ part: "body", parent: null, x: 0.20, y: 0.10, r: 0, s: 1, z: 0 }],
            pose_attack_3: [{ part: "body", parent: null, x: 0.30, y: 0.20, r: 0, s: 1, z: 0 }],
            pose_attack_4: [{ part: "body", parent: null, x: 0.30, y: 0.20, r: 0, s: 1, z: 0 }],
            pose_attack_5: [{ part: "body", parent: null, x: 0.30, y: 0.20, r: 0, s: 1, z: 0 }],
            pose_attack_6: [{ part: "body", parent: null, x: -0.15, y: 0, r: 0, s: 1, z: 0 }],
            pose_knockback_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_knockback_1: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_knockdown_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_knockdown_1: [{ part: "body", parent: null, x: 0, y: 0, r: 15, s: 1, z: 0 }],
            pose_knockdown_2: [{ part: "body", parent: null, x: -0.01, y: 0, r: 15, s: 1, z: 0 }],
            pose_knockdown_3: [{ part: "body", parent: null, x: -0.08, y: 0, r: -15, s: 1, z: 0 }],
            pose_knockdown_4: [{ part: "body", parent: null, x: -0.30, y: 0, r: 0, s: 1, z: 0 }],
            pose_knockdown_5: [{ part: "body", parent: null, x: -0.30, y: 0, r: 0, s: 1, z: 0 }]
        }
    },
    ANIM_DEFS: {
        "dragon": {
            idle: {
                duration: 3,
                loop: true,
                tracks: [
                    { time: 0, pose: "pose_idle_0", uvVariant: { body: "idle_0" } },
                    { time: 0.14, pose: "pose_idle_1", uvVariant: { body: "idle_1" } },
                    { time: 0.27, pose: "pose_idle_2", uvVariant: { body: "idle_2" } },
                    { time: 0.40, pose: "pose_idle_3", uvVariant: { body: "idle_3" } },
                    { time: 0.61, pose: "pose_idle_4", uvVariant: { body: "idle_2" } },
                    { time: 2.33, pose: "pose_idle_5", uvVariant: { body: "idle_2" } },
                    { time: 2.49, pose: "pose_idle_6", uvVariant: { body: "idle_2" } },
                    { time: 2.65, pose: "pose_idle_7", uvVariant: { body: "idle_1" } },
                    { time: 2.75, pose: "pose_idle_8", uvVariant: { body: "idle_1" } },
                    { time: 2.83, pose: "pose_idle_9", uvVariant: { body: "idle_1" } },
                    { time: 2.92, pose: "pose_idle_10", uvVariant: { body: "idle_0" } }
                ]
            },
            arrow_R: {
                duration: 0.1,
                loop: false,
                tracks: [
                    { time: 0, pose: "pose_arrow_R_0", uvVariant: { body: "direction_1" } }
                ]
            },
            arrow_L: {
                duration: 0.1,
                loop: false,
                tracks: [
                    { time: 0, pose: "pose_arrow_L_0", uvVariant: { body: "direction_0" } }
                ]
            },
            arrow_U: {
                duration: 0.1,
                loop: false,
                tracks: [
                    { time: 0, pose: "pose_arrow_U_0", uvVariant: { body: "direction_2" } }
                ]
            },
            arrow_D: {
                duration: 0.1,
                loop: false,
                tracks: [
                    { time: 0, pose: "pose_arrow_D_0", uvVariant: { body: "direction_3" } }
                ]
            },
            attack: {
                duration: 1.2,
                loop: false,
                tracks: [
                    { time: 0, pose: "pose_attack_0", uvVariant: { body: "attack_0" } },
                    { time: 0.27, pose: "pose_attack_1", uvVariant: { body: "attack_0" } },
                    { time: 0.29, pose: "pose_attack_2", uvVariant: { body: "attack_1" } },
                    { time: 0.51, pose: "pose_attack_3", uvVariant: { body: "attack_2" } },
                    { time: 0.77, pose: "pose_attack_4", uvVariant: { body: "attack_2" } },
                    { time: 0.83, pose: "pose_attack_5", uvVariant: { body: "attack_2" } },
                    { time: 0.84, pose: "pose_attack_6", uvVariant: { body: "attack_3" } }
                ]
            },
            knockback: {
                duration: 0.2,
                loop: false,
                tracks: [
                    { time: 0, pose: "pose_knockback_0", uvVariant: { body: "knockdown_0" } },
                    { time: 0.12, pose: "pose_knockback_1", uvVariant: { body: "knockdown_1" } }
                ]
            },
            knockdown: {
                duration: 1,
                loop: false,
                tracks: [
                    { time: 0, pose: "pose_knockdown_0", uvVariant: { body: "knockdown_0" } },
                    { time: 0.15, pose: "pose_knockdown_1", uvVariant: { body: "knockdown_1" } },
                    { time: 0.26, pose: "pose_knockdown_2", uvVariant: { body: "knockdown_1" } },
                    { time: 0.40, pose: "pose_knockdown_3", uvVariant: { body: "knockdown_1" } },
                    { time: 0.41, pose: "pose_knockdown_4", uvVariant: { body: "knockdown_2" } },
                    { time: 0.60, pose: "pose_knockdown_5", uvVariant: { body: "knockdown_3" } }
                ]
            }
        }
    }
};