import type { GameEvent } from "../events/event";
import type SQUAD_CAT_ICONS from "../../config/squad-cats/squad-cat-icons";
import type {
    SquadCat,
    SquadCatEffect,
    SquadCatRarity,
    SquadCatSaveResult,
    SquadCatSkill,
    SquadCatStats,
    SquadCatSkin,
    NestedSquadCatSkin,
    SquadCatSkinSaveResult
} from "./squad-cat";
import type { ApiErrorResponse } from "../api/api-response";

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
export type SquadCatFormValues = Omit<SquadCatStats, "rarity"> & { rarity: SquadCatRarity | "" };

export type SquadCatEditorProps = {
    readonly cat?: SquadCat;
    readonly isEditing: boolean;
    readonly onEventSaved: (event: GameEvent) => void;
    readonly onSaved: (result: SquadCatSaveResult) => void;
    readonly onCancel: () => void;
    readonly onMissing: () => void;
};
export type SquadCatSkillRow = { readonly key: string; readonly skill?: SquadCatSkill };
export type SquadCatSkillFieldsProps = {
    readonly index: number;
    readonly skill?: SquadCatSkill;
    readonly error: ApiErrorResponse | null;
    readonly onRemove: () => void;
};
export type SquadCatCardProps = {
    readonly cat: SquadCat;
    readonly canManage: boolean;
    readonly disabled: boolean;
    readonly imageVersion: number;
    readonly onEdit: () => void;
    readonly onDelete: () => void;
    readonly skinImageVersions: Readonly<Partial<Record<string, number>>>;
    readonly onAddSkin: () => void;
    readonly onEditSkin: (skin: NestedSquadCatSkin) => void;
    readonly onDeleteSkin: (skin: NestedSquadCatSkin) => void;
};
export type SquadCatCatalogProps = {
    readonly canList: boolean;
    readonly canManage: boolean;
};
export type SquadCatAction = { kind: "create" | "edit"; cat?: SquadCat };
export type SquadCatDeletion =
    { readonly kind: "cat"; readonly cat: SquadCat } | { readonly kind: "skin"; readonly skin: SquadCatSkin };
export type SquadCatFiltersProps = {
    readonly rarity: SquadCatRarity | "";
    readonly onChange: (rarity: SquadCatRarity | "") => void;
};
export type SquadCatSkillProps = { readonly skill: SquadCatSkill; readonly stars: number };

export type SquadCatSkillPresentationRequest = { readonly skill: SquadCatSkill; readonly stars: number };

export type SquadCatIconProps = { readonly name: SquadCatIconName };

export type SquadCatSkinAction = { readonly catId: string; readonly skin?: SquadCatSkin };
export type SquadCatSkinEditorProps = SquadCatSkinAction & {
    readonly onSaved: (result: SquadCatSkinSaveResult) => void;
    readonly onCancel: () => void;
    readonly onMissing: () => void;
};
