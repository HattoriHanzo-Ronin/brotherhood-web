import type { GameEvent } from "../events/event";
import type { ApiErrorResponse, ApiResponse } from "../api/api-response";
import type { Character, CharacterSaveResult } from "./character";
import type { Gift } from "./gift";

export type CharacterEditorProps = {
    readonly isEditing: boolean;
    readonly onEventSaved: (event: GameEvent) => void;
    readonly character?: Character;
    readonly giftCatalog: ApiResponse<Gift[]> | null;
    readonly onRefreshGifts: () => void;
    readonly onSaved: (result: CharacterSaveResult) => void;
    readonly onGiftSaved: (gift: Gift) => void;
    readonly onCancel: () => void;
};

export type GiftRow = {
    readonly key: string;
    readonly gift_id: string;
    readonly friendship_points?: number;
};
export type GiftFieldsProps = {
    readonly row: GiftRow;
    readonly gifts: readonly Gift[];
    readonly index: number;
    readonly error: ApiErrorResponse | null;
    readonly disabled: boolean;
    readonly onSelect: (id: string) => void;
    readonly onCreate: () => void;
    readonly onEdit: (gift: Gift) => void;
    readonly onRemove: () => void;
};
export type GiftAction = { readonly rowKey: string; readonly gift?: Gift };
