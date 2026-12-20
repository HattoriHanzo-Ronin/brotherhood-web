import type { SquadCatEffectDefinition } from "../../types/squad-cats/squad-cat-presentation";

const SQUAD_CAT_EFFECTS: readonly SquadCatEffectDefinition[] = Object.freeze([
    {
        field: "damage_multiplier",
        label: "Daño",
        icon: "sword",
        tone: "damage",
        unit: "multiplier",
        duration: "damage_duration"
    },
    {
        field: "damage_duration",
        label: "Duración del daño",
        icon: "sword",
        tone: "damage",
        unit: "duration"
    },
    { field: "stun_duration", label: "Aturdimiento", icon: "stun", tone: "control", unit: "duration" },
    {
        field: "slow_percentage",
        label: "Ralentiza",
        icon: "slow",
        tone: "ice",
        unit: "percent",
        duration: "slow_duration"
    },
    {
        field: "slow_duration",
        label: "Duración de ralentización",
        icon: "slow",
        tone: "ice",
        unit: "duration"
    },
    {
        field: "poison_percentage",
        label: "Veneno",
        icon: "poison",
        tone: "poison",
        unit: "percent",
        duration: "poison_duration"
    },
    {
        field: "poison_duration",
        label: "Duración del veneno",
        icon: "poison",
        tone: "poison",
        unit: "duration"
    },
    {
        field: "burn_percentage",
        label: "Quemadura",
        icon: "burn",
        tone: "fire",
        unit: "percent",
        duration: "burn_duration"
    },
    {
        field: "burn_duration",
        label: "Duración de la quemadura",
        icon: "burn",
        tone: "fire",
        unit: "duration"
    },
    { field: "knockback_duration", label: "Empuje", icon: "wind", tone: "ice", unit: "duration" },
    {
        field: "enemy_attack_reduction",
        label: "Reducción de ataque del enemigo",
        icon: "down",
        tone: "damage",
        unit: "percent",
        duration: "enemy_attack_reduction_duration"
    },
    {
        field: "enemy_attack_reduction_duration",
        label: "Duración de la reducción de ataque",
        icon: "down",
        tone: "damage",
        unit: "duration"
    },
    {
        field: "enemy_damage_taken_bonus",
        label: "Aumento de daño al enemigo",
        icon: "sword",
        tone: "damage",
        unit: "percent",
        duration: "enemy_damage_taken_duration"
    },
    {
        field: "enemy_damage_taken_duration",
        label: "Duración del aumento de daño",
        icon: "down",
        tone: "damage",
        unit: "duration"
    },
    {
        field: "squad_attack_bonus",
        label: "Ataque del escuadrón",
        icon: "sword",
        tone: "control",
        unit: "percent",
        duration: "squad_attack_duration",
        maximum: "squad_attack_max_bonus"
    },
    {
        field: "squad_attack_duration",
        label: "Duración de la bonificación de ataque",
        icon: "sword",
        tone: "control",
        unit: "duration"
    },
    {
        field: "squad_attack_max_bonus",
        label: "Bonificación máxima de ataque",
        icon: "sword",
        tone: "control",
        unit: "percent"
    },
    {
        field: "squad_attack_speed_bonus",
        label: "Cadencia del escuadrón",
        icon: "speed",
        tone: "control",
        unit: "percent",
        duration: "squad_attack_speed_duration",
        maximum: "squad_attack_speed_max_bonus"
    },
    {
        field: "squad_attack_speed_duration",
        label: "Duración de la bonificación de cadencia",
        icon: "speed",
        tone: "control",
        unit: "duration"
    },
    {
        field: "squad_attack_speed_max_bonus",
        label: "Bonificación máxima de cadencia",
        icon: "speed",
        tone: "control",
        unit: "percent"
    },
    {
        field: "squad_critical_bonus",
        label: "Crítico del escuadrón",
        icon: "critical",
        tone: "critical",
        unit: "percent",
        duration: "squad_critical_duration"
    },
    {
        field: "squad_critical_duration",
        label: "Duración de la bonificación de crítico",
        icon: "critical",
        tone: "critical",
        unit: "duration"
    },
    {
        field: "squad_cooldown_reduction",
        label: "Reducción del enfriamiento del escuadrón",
        icon: "clock",
        tone: "ice",
        unit: "percent"
    },
    {
        field: "wall_repair_percentage",
        label: "Reparación de muralla",
        icon: "shield",
        tone: "poison",
        unit: "percent",
        duration: "wall_repair_duration"
    },
    {
        field: "wall_repair_duration",
        label: "Duración de la reparación",
        icon: "shield",
        tone: "poison",
        unit: "duration"
    }
]);

export default SQUAD_CAT_EFFECTS;
