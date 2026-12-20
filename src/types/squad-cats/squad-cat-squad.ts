import type { SquadCatIdRequest, NestedSquadCatSkin } from "./squad-cat";
export type SquadCatPortraitProps = {
    readonly id: string;
    readonly name: string;
    readonly imageVersion: number;
    readonly kind?: "cat" | "skin";
};

export type SquadCatSkinRequest = SquadCatIdRequest & { readonly skinId: NestedSquadCatSkin["id"] | null };
export type SquadCatStarsRequest = SquadCatIdRequest & { readonly stars: number };
