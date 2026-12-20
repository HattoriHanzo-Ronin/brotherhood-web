import type { SquadCat, NestedSquadCatSkin } from "./squad-cat";

import type { SquadCatEquipment } from "./squad-cat-squad";

export type SquadCatCalculationRequest = {
    readonly cat: SquadCat;
    readonly stars: number;
    readonly skin: NestedSquadCatSkin | null;
    readonly equipment: SquadCatEquipment | null;
};

export type SquadCatCalculatedStat = {
    readonly base: number;
    readonly skinBonus: number;
    readonly equipmentBonus: number;
    readonly total: number;
};

/** Derived combat statistics for star and skin simulation */
export type SquadCatCalculationResult = {
    readonly stats: {
        readonly attack: SquadCatCalculatedStat;
        readonly attack_speed: SquadCatCalculatedStat;
        readonly critical_chance: SquadCatCalculatedStat;
        readonly attack_range: SquadCatCalculatedStat;
    };
};
