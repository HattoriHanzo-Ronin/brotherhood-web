const SQUAD_CAT_STARS = Object.freeze([
    { attackMultiplier: 1, power: 1, cooldownReduction: 0 },
    { attackMultiplier: 1.4, power: 1.08, cooldownReduction: 0 },
    { attackMultiplier: 1.8, power: 1.18, cooldownReduction: 0.06 },
    { attackMultiplier: 2.3, power: 1.3, cooldownReduction: 0.06 },
    { attackMultiplier: 3.2, power: 1.45, cooldownReduction: 0.12 },
    { attackMultiplier: 4, power: 1.7, cooldownReduction: 0.2 }
] as const);

export default SQUAD_CAT_STARS;
