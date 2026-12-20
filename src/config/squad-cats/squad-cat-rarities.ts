const SQUAD_CAT_RARITIES = Object.freeze({
    COMMON: { label: "Común", costs: [1500, 2700, 4500, 7500, 12000] },
    RARE: { label: "Raro", costs: [3000, 5400, 9000, 15000, 24000] },
    EPIC: { label: "Épico", costs: [6000, 10800, 18000, 30000, 48000] },
    LEGENDARY: { label: "Legendario", costs: [12000, 21600, 36000, 60000, 96000] },
    MYTHIC: { label: "Mítico", costs: [22500, 40500, 67500, 112500, 180000] }
} as const);

export default SQUAD_CAT_RARITIES;
