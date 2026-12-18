export const GAME_MODEL_DATA = {
    SPRITE_DEFS: {
        "ghost": {
            texturePaths: ["TextureImage/enemy_ghost_atlas.png"],
            parts: {
                body: {
                    texIndex: 0,
                    size: { x: 1.19, y: 1.19, z: 1 },
                    uv: { u0: 0, v0: 0, u1: 0.25, v1: 0.25 },
                    pivot: { x: 0, y: 0 },
                    collider: { x: 0, y: 0, radius: 0.50 },
                    muzzle: { x: -1.19, y: 0 },
                    variants: { idle_0: { u0: 0, v0: 0, u1: 0.25, v1: 0.25 }, idle_1: { u0: 0.25, v0: 0, u1: 0.50, v1: 0.25 }, idle_2: { u0: 0.50, v0: 0, u1: 0.75, v1: 0.25 }, idle_3: { u0: 0.75, v0: 0, u1: 1, v1: 0.25 }, direction_0: { u0: 0, v0: 0.25, u1: 0.25, v1: 0.50 }, direction_1: { u0: 0.25, v0: 0.25, u1: 0.50, v1: 0.50 }, direction_2: { u0: 0.50, v0: 0.25, u1: 0.75, v1: 0.50 }, direction_3: { u0: 0.75, v0: 0.25, u1: 1, v1: 0.50 }, attack_0: { u0: 0, v0: 0.50, u1: 0.25, v1: 0.75 }, attack_1: { u0: 0.25, v0: 0.50, u1: 0.50, v1: 0.75 }, attack_2: { u0: 0.50, v0: 0.50, u1: 0.75, v1: 0.75 }, attack_3: { u0: 0.75, v0: 0.50, u1: 1, v1: 0.75 }, knockdown_0: { u0: 0, v0: 0.75, u1: 0.25, v1: 1 }, knockdown_1: { u0: 0.25, v0: 0.75, u1: 0.50, v1: 1 }, knockdown_2: { u0: 0.50, v0: 0.75, u1: 0.75, v1: 1 }, knockdown_3: { u0: 0.75, v0: 0.75, u1: 1, v1: 1 } }
                }
            }
        }
    },
    SPRITE_SETS: {
        "ghost": {
            pose_default: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_idle_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_idle_1: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_idle_2: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_idle_3: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_idle_4: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_idle_5: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_idle_6: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_arrow_R_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_arrow_L_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_arrow_U_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_arrow_D_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_attack_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_attack_1: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_attack_2: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_attack_3: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_knockback_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_knockback_1: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_knockdown_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_knockdown_1: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_knockdown_2: [{ part: "body", parent: null, x: -0.12, y: 0, r: -15, s: 1, z: 0 }],
            pose_knockdown_3: [{ part: "body", parent: null, x: -0.15, y: -0.12, r: -30, s: 1, z: 0 }],
            pose_knockdown_4: [{ part: "body", parent: null, x: -0.18, y: 0, r: 0, s: 1, z: 0 }],
            pose_knockdown_5: [{ part: "body", parent: null, x: -0.18, y: 0, r: 0, s: 1, z: 0 }]
        }
    },
    ANIM_DEFS: {
        "ghost": {
            idle: {
                duration: 3,
                loop: true,
                tracks: [
                    { time: 0, pose: "pose_idle_0", uvVariant: { body: "idle_1" } },
                    { time: 0.50, pose: "pose_idle_1", uvVariant: { body: "idle_1" } },
                    { time: 1, pose: "pose_idle_2", uvVariant: { body: "idle_2" } },
                    { time: 1.50, pose: "pose_idle_3", uvVariant: { body: "idle_3" } },
                    { time: 2, pose: "pose_idle_4", uvVariant: { body: "idle_2" } },
                    { time: 2.50, pose: "pose_idle_5", uvVariant: { body: "idle_1" } },
                    { time: 3, pose: "pose_idle_6", uvVariant: { body: "idle_0" } }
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
                duration: 1,
                loop: false,
                tracks: [
                    { time: 0, pose: "pose_attack_0", uvVariant: { body: "attack_3" } },
                    { time: 0.20, pose: "pose_attack_1", uvVariant: { body: "attack_1" } },
                    { time: 0.50, pose: "pose_attack_2", uvVariant: { body: "attack_2" } },
                    { time: 1, pose: "pose_attack_3", uvVariant: { body: "attack_3" } }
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
                    { time: 0.51, pose: "pose_knockdown_5", uvVariant: { body: "knockdown_3" } }
                ]
            }
        }
    }
};