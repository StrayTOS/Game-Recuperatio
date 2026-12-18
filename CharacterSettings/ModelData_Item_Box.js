export const GAME_MODEL_DATA = {
    SPRITE_DEFS: {
        "item_box": {
            texturePaths: ["TextureImage/items_effects_atlas.png"],
            parts: {
                body: { texIndex: 0, size: { x: 1, y: 1, z: 1 }, uv: { u0: 0, v0: 0, u1: 0.25, v1: 0.25 }, pivot: { x: 0, y: 0 }, collider: { x: 0, y: 0, radius: 0.38 }, variants: { normal: { u0: 0, v0: 0, u1: 0.25, v1: 0.25 }, broken: { u0: 0, v0: 0.25, u1: 0.25, v1: 0.50 } } }
            }
        }
    },
    SPRITE_SETS: {
        "item_box": {
            pose_default: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_idle_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }],
            pose_knockdown_0: [{ part: "body", parent: null, x: 0, y: 0, r: 0, s: 1, z: 0 }]
        }
    },
    ANIM_DEFS: {
        "item_box": {
            idle: {
                duration: -1,
                loop: true,
                tracks: [
                    { time: 0, pose: "pose_idle_0", uvVariant: { body: "normal" } }
                ]
            },
            knockdown: {
                duration: 1,
                loop: false,
                tracks: [
                    { time: 0, pose: "pose_knockdown_0", uvVariant: { body: "broken" } }
                ]
            }
        }
    }
};