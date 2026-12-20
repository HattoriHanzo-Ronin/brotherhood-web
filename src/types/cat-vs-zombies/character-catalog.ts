import type INTERACTION_FILTER from "../../config/cat-vs-zombies/interaction-filter";
import type { ApiErrorResponse } from "../api/api-response";
import type { Character, CharacterGift, CharacterListItem, InteractionResponse } from "./character";

export type CharacterPortraitProps = Pick<Character, "id" | "name">;
export type InteractionDateField = keyof Omit<InteractionResponse, "character_id">;

export type CharacterAction =
    { readonly kind: "create" | "delete" } | { readonly kind: "edit"; readonly character?: Character };
export type CharacterDeleteTarget = Pick<Character, "id"> & Partial<Pick<Character, "name">>;
export type CharacterCatalogProps = {
    readonly canInteract: boolean;
    readonly canManage: boolean;
};

export type InteractionFilter = (typeof INTERACTION_FILTER)[keyof typeof INTERACTION_FILTER];
export type CharacterInteractionFilters = {
    readonly conversation: InteractionFilter;
    readonly gift: InteractionFilter;
    readonly giftName: string;
};
export type CharacterInteractionStatus = { readonly talked: boolean; readonly gifted: boolean };
export type CharacterFiltersMenuProps = {
    readonly filters: CharacterInteractionFilters;
    readonly giftNames: readonly string[];
    readonly canInteract: boolean;
    readonly onChange: (filters: CharacterInteractionFilters) => void;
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
    readonly interactionStatus?: CharacterInteractionStatus;
    readonly onInteractionSaved?: (response: InteractionResponse) => void;
    readonly management?: CharacterCardManagement;
};

export type CharacterGiftsProps = {
    readonly gifts: readonly CharacterGift[];
};
