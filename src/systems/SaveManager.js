import { ALL_LOCATION_IDS } from '../config/locations.js';
import { TOTAL_HEARTS } from '../utils/CollectiblesData.js';

const SAVE_KEY = 'namorada_save';

export class SaveManager {
    constructor() {
        this.visited = new Set();
        this.hearts = new Set();
    }

    load() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (raw) {
                const data = JSON.parse(raw);
                if (Array.isArray(data)) {
                    // Old format: plain array of visited location IDs
                    this.visited = new Set(data);
                    this.hearts = new Set();
                } else {
                    // New format: { visited: [...], hearts: [...] }
                    if (data.visited && Array.isArray(data.visited)) {
                        this.visited = new Set(data.visited);
                    }
                    if (data.hearts && Array.isArray(data.hearts)) {
                        this.hearts = new Set(data.hearts);
                    }
                }
            }
        } catch (e) {
            this.visited = new Set();
            this.hearts = new Set();
        }
    }

    save() {
        try {
            const data = {
                visited: [...this.visited],
                hearts: [...this.hearts],
            };
            localStorage.setItem(SAVE_KEY, JSON.stringify(data));
        } catch (e) {}
    }

    markVisited(locationId) {
        if (this.visited.has(locationId)) return false;
        this.visited.add(locationId);
        this.save();
        return true;
    }

    hasVisited(locationId) {
        return this.visited.has(locationId);
    }

    hasVisitedAll() {
        return ALL_LOCATION_IDS.every((id) => this.visited.has(id));
    }

    getCount() {
        return this.visited.size;
    }

    getTotal() {
        return ALL_LOCATION_IDS.length;
    }

    // --- Heart collectibles ---

    /**
     * Collect a heart by id. Returns true if it was newly collected.
     * @param {number} id
     * @returns {boolean}
     */
    collectHeart(id) {
        if (this.hearts.has(id)) return false;
        this.hearts.add(id);
        this.save();
        return true;
    }

    /**
     * @param {number} id
     * @returns {boolean}
     */
    hasCollected(id) {
        return this.hearts.has(id);
    }

    /**
     * @returns {number}
     */
    getHeartsCount() {
        return this.hearts.size;
    }

    /**
     * @returns {number}
     */
    getTotalHearts() {
        return TOTAL_HEARTS;
    }

    reset() {
        this.visited = new Set();
        this.hearts = new Set();
        localStorage.removeItem(SAVE_KEY);
    }
}
