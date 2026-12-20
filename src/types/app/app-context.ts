import type { SquadCatSkinRequest, SquadCatStarsRequest } from "../squad-cats/squad-cat-squad";

/** Star counts and selected skin identifiers shared by the routed screens */
export type AppContextValue = {
    readonly catStars: Readonly<Partial<Record<string, number>>>;
    readonly equippedSkins: Readonly<Partial<Record<string, string | null>>>;
    readonly setCatSkin: (params: SquadCatSkinRequest) => void;
    readonly setCatStars: (params: SquadCatStarsRequest) => void;
};
