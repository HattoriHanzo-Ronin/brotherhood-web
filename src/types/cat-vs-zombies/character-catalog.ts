import type { ApiErrorResponse } from "../api/api-response";
import type { Character, CharacterListItem } from "./character";

export type CharacterPortraitProps = Pick<Character, "id" | "name">;

export type CharacterAction =
    { readonly kind: "create" | "delete" } | { readonly kind: "edit"; readonly character?: Character };
export type CharacterDeleteTarget = Pick<Character, "id"> & Partial<Pick<Character, "name">>;
export type CharacterCatalogProps = {
    readonly canInteract: boolean;
    readonly canManage: boolean;
};
export type CharacterDeleteFormProps = {
    readonly error: ApiErrorResponse | null;
    readonly isDeleting: boolean;
    readonly onDelete: (target: CharacterDeleteTarget) => void;
    readonly onCancel: () => void;
};
type CharacterCardManagement = {
    readonly onEdit: () => void;
    readonly onDelete: () => void;
    readonly disabled: boolean;
};

export type CharacterCardProps = {
    readonly character: CharacterListItem;
    readonly imageVersion: number;
    readonly management?: CharacterCardManagement;
};
