export const GAME_MODEL_DATA = {
    SPRITE_DEFS: {
        "item_health": {
            texturePaths: ["TextureImage/items_effects_atlas.png"],
            parts: {
                body: { texIndex: 0, size: { x: 0.50, y: 0.50, z: 1 }, uv: { u0: 0.25, v0: 0.13, u1: 0.38, v1: 0.25 }, pivot: { x: 0, y: 0 }, collider: { x: 0, y: 0, radius: 0.20 }, variants: { normal: { u0: 0.25, v0: 0.13, u1: 0.38, v1: 0.25 } } }
            }
        }
    },
    SPRITE_SETS: {
        "item_health": {
            pose_default: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_idle_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }]
        }
    },
    ANIM_DEFS: {
        "item_health": {
            idle: {
                duration: -1,
                loop: false,
                tracks: [
                    { time: 0, pose: "pose_idle_0", uvVariant: { body: "normal" } }
                ]
            }
        }
    }
};