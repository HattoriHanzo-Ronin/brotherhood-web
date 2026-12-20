import type { SquadCat, SquadCatIdRequest, SquadCatSaveResult, SquadCatSkinIdRequest } from "../squad-cats/squad-cat";
import type {
    SquadCatEquipment,
    SquadCatSkinRequest,
    SquadCatSquadMember,
    SquadCatStarsRequest
} from "../squad-cats/squad-cat-squad";

/** Squad, star selections, skins and equipment shared by the routed screens */
export type AppContextValue = {
    readonly squad: readonly SquadCatSquadMember[];
    readonly catStars: Readonly<Partial<Record<string, number>>>;
    readonly equippedSkins: Readonly<Partial<Record<string, string | null>>>;
    readonly setCatSkin: (params: SquadCatSkinRequest) => void;
    readonly equipment: SquadCatEquipment | null;
    readonly setEquipment: (equipment: SquadCatEquipment | null) => void;
    readonly toggleSquadCat: (member: SquadCatSquadMember) => void;
    readonly removeSquadCat: (params: SquadCatIdRequest) => void;
    readonly setCatStars: (params: SquadCatStarsRequest) => void;
    readonly skinImageVersions: Readonly<Partial<Record<string, number>>>;
    readonly refreshSkinImage: (params: SquadCatSkinIdRequest) => void;
    readonly syncSquadCat: (result: SquadCatSaveResult) => void;
    readonly syncSquadCats: (cats: readonly SquadCat[]) => void;
};
