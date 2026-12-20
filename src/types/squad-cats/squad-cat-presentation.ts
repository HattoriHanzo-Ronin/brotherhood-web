import type SQUAD_CAT_ICONS from "../../config/squad-cats/squad-cat-icons";
import type { SquadCat, SquadCatEffect, SquadCatRarity, SquadCatSkill } from "./squad-cat";

export type SquadCatIconName = keyof typeof SQUAD_CAT_ICONS;

export type SquadCatEffectDefinition = {
    readonly field: SquadCatEffect;
    readonly label: string;
    readonly icon: SquadCatIconName;
    readonly tone: string;
    readonly unit: "percent" | "multiplier" | "duration";
    readonly duration?: SquadCatEffect;
    readonly maximum?: SquadCatEffect;
};
export type SquadCatEffectDisplay = {
    field: SquadCatEffect;
    label: string;
    icon: SquadCatIconName;
    tone: string;
    text: string;
};
export type SquadCatCardProps = {
    readonly cat: SquadCat;
    readonly imageVersion: number;
};
export type SquadCatCatalogProps = {
    readonly canList: boolean;
};
export type SquadCatFiltersProps = {
    readonly rarity: SquadCatRarity | "";
    readonly onChange: (rarity: SquadCatRarity | "") => void;
};
export type SquadCatSkillProps = { readonly skill: SquadCatSkill; readonly stars: number };

export type SquadCatSkillPresentationRequest = { readonly skill: SquadCatSkill; readonly stars: number };

export type SquadCatIconProps = { readonly name: SquadCatIconName };
