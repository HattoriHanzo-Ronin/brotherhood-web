import type { GameEvent } from "../events/event";
import type SQUAD_CAT_RARITIES from "../../config/squad-cats/squad-cat-rarities";

export type SquadCatRarity = keyof typeof SQUAD_CAT_RARITIES;

export type SquadCatEffect =
    | "damage_multiplier"
    | "damage_duration"
    | "stun_duration"
    | "slow_percentage"
    | "slow_duration"
    | "poison_percentage"
    | "poison_duration"
    | "burn_percentage"
    | "burn_duration"
    | "knockback_duration"
    | "enemy_attack_reduction"
    | "enemy_attack_reduction_duration"
    | "enemy_damage_taken_bonus"
    | "enemy_damage_taken_duration"
    | "squad_attack_bonus"
    | "squad_attack_duration"
    | "squad_attack_max_bonus"
    | "squad_attack_speed_bonus"
    | "squad_attack_speed_duration"
    | "squad_attack_speed_max_bonus"
    | "squad_critical_bonus"
    | "squad_critical_duration"
    | "squad_cooldown_reduction"
    | "wall_repair_percentage"
    | "wall_repair_duration";

export type SquadCatSkillInput = { name: string; cooldown: number } & Partial<Record<SquadCatEffect, number | null>>;
export type SquadCatSkill = { id: string; name: string; cooldown: number } & Partial<Record<SquadCatEffect, number>>;
export type SquadCatStats = {
    name: string;
    rarity: SquadCatRarity;
    attack: number;
    attack_speed: number;
    critical_chance: number;
    attack_range: number;
};
export type SquadCatSkin = { id: string; cat_id: string; name: string; attack_percentage: number };
export type NestedSquadCatSkin = Omit<SquadCatSkin, "cat_id">;
export type SquadCat = SquadCatStats & {
    id: string;
    skills: SquadCatSkill[];
    skins: NestedSquadCatSkin[];
    event_id: string | null;
    event: GameEvent | null;
};

export type SquadCatIdRequest = { readonly id: string };
export type SquadCatSkinIdRequest = Pick<SquadCatSkin, "id">;

export type CreateSquadCatRequest = SquadCatStats & { skills: SquadCatSkillInput[]; event_id?: string | null };
export type UpdateSquadCatRequest = SquadCatIdRequest & Partial<CreateSquadCatRequest>;
export type SquadCatSaveResult = { cat?: SquadCat; imageId?: string };
export type SaveSquadCatImageRequest = SquadCatIdRequest & { readonly file: File };
export type CreateSquadCatSkinRequest = Omit<SquadCatSkin, "id">;
export type UpdateSquadCatSkinRequest = SquadCatSkinIdRequest &
    Partial<Pick<SquadCatSkin, "name" | "attack_percentage">>;
export type SaveSquadCatSkinImageRequest = SquadCatSkinIdRequest & { readonly file: File };
export type SquadCatSkinSaveResult = { skin: SquadCatSkin; imageId?: string };
