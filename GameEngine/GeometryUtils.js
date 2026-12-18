export class GeometryUtils {
    /**
     * Sets UVs for a specific cell in a texture atlas on a PlaneGeometry.
     * @param {THREE.BufferGeometry} geometry - The geometry to modify (must be a quad with 4 vertices).
     * @param {number} divisionsU - Number of columns in the atlas. Default is 4.
     * @param {number} divisionsV - Number of rows in the atlas. Default is 4.
     * @param {number} cellIndex - The index of the cell to map (0-based, row-major). Default is 0.
     */
    static setAtlasCellUVs(geometry, divisionsU = 4, divisionsV = 4, cellIndex = 0) {
        if (divisionsU === 0 || divisionsV === 0) {
            console.error("GeometryUtils: Invalid atlas dimensions provided. Must be greater than 0.");
            return;
        }

        if (!geometry || !geometry.attributes || !geometry.attributes.uv) {
            console.error("GeometryUtils: Invalid geometry provided.");
            return;
        }

        const count = geometry.attributes.uv.count;
        if (count !== 4) {
            console.error("GeometryUtils: Geometry must have exactly 4 vertices.");
            return;
        }

        const uvs = geometry.attributes.uv;
        const totalCells = divisionsU * divisionsV;

        // Wrap cellIndex if it exceeds bounds
        const safeIndex = cellIndex % totalCells;

        const row = Math.floor(safeIndex / divisionsU);
        const col = safeIndex % divisionsU;

        // Calculate UV bounds
        // In Three.js, V=0 is bottom, V=1 is top.
        // Atlas rows usually start from top (Row 0).
        // Row 0 (Top) -> V: (1 - 1/divV) to 1.0
        const uStep = 1.0 / divisionsU;
        const vStep = 1.0 / divisionsV;

        const uMin = col * uStep;
        const uMax = (col + 1) * uStep;

        // V must be flipped relative to row index
        // Row 0 is at the top (High V), Row max is at bottom (Low V)
        const vMin = 1.0 - ((row + 1) * vStep);
        const vMax = 1.0 - (row * vStep);

        // Quad vertices are typically ordered: Top-Left, Top-Right, Bottom-Left, Bottom-Right 
        // OR standard PlaneGeometry (indexed): 
        // 0: Top-Left, 1: Top-Right, 2: Bottom-Left, 3: Bottom-Right ???
        // Wait, let's verify standard PlaneGeometry vertex order.
        // Standard non-indexed BufferGeometry from PlaneGeometry (1,1):
        // 0: -0.5,  0.5, 0 (TL) -> UV 0, 1
        // 1:  0.5,  0.5, 0 (TR) -> UV 1, 1
        // 2: -0.5, -0.5, 0 (BL) -> UV 0, 0
        // 3:  0.5, -0.5, 0 (BR) -> UV 1, 0
        //
        // However, standard PlaneGeometry is indexed.
        // Vertices:
        // 0: -w/2,  h/2 (TL)
        // 1:  w/2,  h/2 (TR)
        // 2: -w/2, -h/2 (BL)
        // 3:  w/2, -h/2 (BR)
        //
        // Wait, looking at the user's previous code:
        // uvs.setXY(0, uMin, vMax); // TL?
        // uvs.setXY(1, uMax, vMax); // TR?
        // uvs.setXY(2, uMin, vMin); // BL?
        // uvs.setXY(3, uMax, vMin); // BR?

        // Let's stick to the user's observed order which worked for them.
        // 0 -> (uMin, vMax) -> Top Left
        // 1 -> (uMax, vMax) -> Top Right
        // 2 -> (uMin, vMin) -> Bottom Left
        // 3 -> (uMax, vMin) -> Bottom Right
        uvs.setXY(0, uMin, vMax);
        uvs.setXY(1, uMax, vMax);
        uvs.setXY(2, uMin, vMin);
        uvs.setXY(3, uMax, vMin);

        uvs.needsUpdate = true;
    }

    /**
     * Sets UVs for a specific raw coordinates in a texture atlas on a PlaneGeometry.
     * @param {THREE.BufferGeometry} geometry - The geometry to modify (must be a quad with 4 vertices).
     * @param {{x: number, y: number}} startUV - The starting UV coordinates for the cell.
     * @param {{x: number, y: number}} sizeUV - The size of the cell in UV space.
     */
    static setAtlasRawUVs(geometry, startUV = { x: 0.0, y: 0.0 }, sizeUV = { x: 1.0, y: 1.0 }) {
        if (!geometry || !geometry.attributes || !geometry.attributes.uv) {
            console.error("GeometryUtils: Invalid geometry provided.");
            return;
        }

        const uvs = geometry.attributes.uv;
        const count = uvs.count;
        if (count !== 4) {
            console.error("GeometryUtils: Geometry must have exactly 4 vertices.");
            return;
        }

        // 0 -> (uMin, vMax) -> Top Left
        // 1 -> (uMax, vMax) -> Top Right
        // 2 -> (uMin, vMin) -> Bottom Left
        // 3 -> (uMax, vMin) -> Bottom Right
        uvs.setXY(0, startUV.x, startUV.y);
        uvs.setXY(1, startUV.x + sizeUV.x, startUV.y);
        uvs.setXY(2, startUV.x, startUV.y - sizeUV.y);
        uvs.setXY(3, startUV.x + sizeUV.x, startUV.y - sizeUV.y);

        uvs.needsUpdate = true;
    }
}
