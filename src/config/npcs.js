import { TILE_SIZE } from './constants.js';

/**
 * 8 NPC configs for the city map.
 * behavior: 'wander' | 'path'
 * pathPoints: [{x,y}] in tile coords — only for 'path'
 * dialogLines: string[] — one is picked randomly on interaction
 */
export const NPCS = [
    // --- Wanderers ---
    {
        name: 'Carlos',
        palette: 0,
        behavior: 'wander',
        x: 21,
        y: 15,
        dialogLines: [
            'Bom dia! O centro tá movimentado hoje.',
            'Essa cidade tem sempre algo novo pra ver.',
        ],
        color: '#c0392b',
    },
    {
        name: 'Bia',
        palette: 1,
        behavior: 'wander',
        x: 39,
        y: 15,
        dialogLines: [
            'Oi! Que friozinho gostoso hoje, né?',
            'Adoro caminar pela cidade com você.',
        ],
        color: '#2980b9',
    },
    {
        name: 'Marcos',
        palette: 2,
        behavior: 'wander',
        x: 20,
        y: 26,
        dialogLines: [
            'E aí! Você viu o novo restaurante ali?',
            'Porto Alegre tá cada vez mais bonita.',
        ],
        color: '#27ae60',
    },
    {
        name: 'Lúcia',
        palette: 3,
        behavior: 'wander',
        x: 40,
        y: 26,
        dialogLines: [
            'Olá, querido! Como vai o dia?',
            'Esses cafés de Porto Alegre são os melhores.',
        ],
        color: '#8e44ad',
    },

    // --- Pathers ---
    {
        name: 'Dudu',
        palette: 0,
        behavior: 'path',
        x: 21,
        y: 13,
        pathPoints: [
            { x: 21, y: 13 },
            { x: 27, y: 13 },
            { x: 27, y: 16 },
            { x: 21, y: 16 },
        ],
        dialogLines: [
            'Beleza! Sempre a caminho de algum lugar.',
            'Vem comigo, tenho muito pra mostrar.',
        ],
        color: '#c0392b',
    },
    {
        name: 'Sofia',
        palette: 1,
        behavior: 'path',
        x: 35,
        y: 35,
        pathPoints: [
            { x: 35, y: 35 },
            { x: 38, y: 35 },
            { x: 38, y: 38 },
            { x: 35, y: 38 },
        ],
        dialogLines: [
            'Adoro dar uma volta pelo bairro.',
            'A cidade fica tão bonita à noite.',
        ],
        color: '#2980b9',
    },
    {
        name: 'Pedro',
        palette: 2,
        behavior: 'path',
        x: 25,
        y: 28,
        pathPoints: [
            { x: 25, y: 28 },
            { x: 29, y: 28 },
            { x: 29, y: 31 },
            { x: 25, y: 31 },
        ],
        dialogLines: [
            'Porto Alegre tem os melhores cantos.',
            '每次散步都觉得这座城市很美。',
        ],
        color: '#27ae60',
    },
    {
        name: 'Ana',
        palette: 3,
        behavior: 'path',
        x: 15,
        y: 22,
        pathPoints: [
            { x: 15, y: 22 },
            { x: 18, y: 22 },
            { x: 18, y: 25 },
            { x: 15, y: 25 },
        ],
        dialogLines: [
            'Oi! Que bom te ver por aqui!',
            'Sempre tem algo interessante acontecendo.',
        ],
        color: '#8e44ad',
    },
];