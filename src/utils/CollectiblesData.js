/**
 * Heart collectible positions on the 60×40 tile map.
 * 24 hearts spread across the city, avoiding roads and building collision areas.
 * Placed in grassy areas, near decorations, and near each major location.
 */
export const COLLECTIBLE_HEARTS = [
    // Near Roister (NW area)
    { id: 0, x: 10, y: 7 },
    { id: 1, x: 17, y: 8 },

    // Near Mesa POA (NE area)
    { id: 2, x: 38, y: 7 },
    { id: 3, x: 46, y: 13 },

    // Near Garibaldi / Serra (W side)
    { id: 4, x: 6, y: 22 },
    { id: 5, x: 13, y: 20 },

    // Near Puppi (SE area)
    { id: 6, x: 52, y: 15 },
    { id: 7, x: 55, y: 22 },

    // Near Troca de Figurinhas
    { id: 8, x: 38, y: 26 },
    { id: 9, x: 46, y: 30 },

    // Near UFRGS (center)
    { id: 10, x: 26, y: 20 },
    { id: 11, x: 36, y: 22 },

    // Near Asiana (S-center)
    { id: 12, x: 13, y: 30 },
    { id: 13, x: 20, y: 32 },

    // Near Pontal / Rua Iluminada (S)
    { id: 14, x: 26, y: 37 },
    { id: 15, x: 35, y: 36 },

    // Hidden in corners and edges
    { id: 16, x: 4, y: 12 },
    { id: 17, x: 56, y: 10 },
    { id: 18, x: 56, y: 34 },
    { id: 19, x: 3, y: 34 },

    // Between landmarks (scattered fill)
    { id: 20, x: 30, y: 14 },
    { id: 21, x: 22, y: 24 },
    { id: 22, x: 48, y: 24 },
    { id: 23, x: 16, y: 16 },
];

export const TOTAL_HEARTS = COLLECTIBLE_HEARTS.length; // 24