const SQUAD_CAT_STATS = Object.freeze([
    {
        field: "attack",
        label: "Ataque",
        icon: "sword",
        integer: true,
        percent: false
    },
    {
        field: "attack_speed",
        label: "Cadencia",
        icon: "speed",
        integer: false,
        percent: false
    },
    {
        field: "critical_chance",
        label: "Crítico",
        icon: "critical",
        integer: false,
        percent: true
    },
    {
        field: "attack_range",
        label: "Alcance",
        icon: "range",
        integer: true,
        percent: false
    }
] as const);

export default SQUAD_CAT_STATS;
