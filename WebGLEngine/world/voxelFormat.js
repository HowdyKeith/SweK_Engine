export const VOXEL = {
    AIR: 0,

    // solids
    STONE: 1,
    DIRT: 2,
    GRASS: 3,
    SAND: 4,

    // Round 29 biome materials
    SNOW: 5,
    ASH:  6,

    // Round 251 — destruction rubble (distinct from natural dirt)
    RUBBLE: 7,

    // fluids
    WATER: 10,
    FLOWING_WATER: 11,
    LAVA: 12,

    // Round 498 — frozen water (solid, walkable, pale blue)
    ICE: 13,

    // MEDIA MATERIALS
    SCREEN: 20,

    // CIVILIZATION / AI MARKERS
    // Memory cluster obelisks placed at AI memoryField seed positions
    // so the abstract memory data has physical landmarks in the world.
    MEMORY: 30,

    // THE CITY OF BLOCKS (world/cityBlocks.mjs). Built things: no ramp is drawn against them (isBuilt in chunkMesherCore.js).
    ASPHALT: 40,
    PAVEMENT: 41,
    ROAD_LINE: 42,
    BRICK: 43,
    CREAM: 44,
    SLATE_BLUE: 45,
    TEAL: 46,
    OCHRE: 47,
    CONCRETE: 48,
    ROOF: 49,
    WINDOW: 50,
    WINDOW_LIT: 51,
    BARK: 52,
    LEAVES: 53
};