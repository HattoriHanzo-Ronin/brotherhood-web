import type { SquadCat, SquadCatIdRequest, NestedSquadCatSkin } from "./squad-cat";
export type SquadCatPortraitProps = {
    readonly id: string;
    readonly name: string;
    readonly imageVersion: number;
    readonly kind?: "cat" | "skin";
};

export type SquadCatSkinRequest = SquadCatIdRequest & { readonly skinId: NestedSquadCatSkin["id"] | null };
export type SquadCatStarsRequest = SquadCatIdRequest & { readonly stars: number };

export type SquadCatEquipment = { readonly attackPercent: number; readonly attackSpeedPercent: number };
export type SquadCatSquadMember = { readonly cat: SquadCat; readonly imageVersion: number };
export type SquadCatSquadMenuProps = { readonly target: HTMLElement | null };
