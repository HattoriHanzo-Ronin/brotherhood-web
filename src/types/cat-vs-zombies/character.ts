import type { GameEvent } from "../events/event";
import type { Gift } from "./gift";

type CharacterIdentity = { readonly id: string; readonly name: string };

export type CharacterGift = Gift & { readonly friendship_points: number };
export type Character = CharacterIdentity & {
    readonly gifts: CharacterGift[];
    readonly event_id: string | null;
    readonly event: GameEvent | null;
};

type CharacterInteraction = { readonly last_gift_date: string | null; readonly last_talk_date: string | null };

export type CharacterListItem = Character & { readonly interaction: CharacterInteraction | null };
export type CharacterGiftInput = { readonly gift_id: string; readonly friendship_points: number };
export type CreateCharacterRequest = {
    readonly name: string;
    readonly gifts: CharacterGiftInput[];
    readonly event_id?: string | null;
};
export type UpdateCharacterRequest = Pick<Character, "id"> & Partial<CreateCharacterRequest>;

export type SaveCharacterImageRequest = Pick<Character, "id"> & { readonly file: File };

export type InteractionResponse = CharacterInteraction & { readonly character_id: string };
export type UpdateInteractionRequest = Pick<Character, "id"> &
    (
        | { readonly last_gift_date: string; readonly last_talk_date?: string }
        | { readonly last_gift_date?: string; readonly last_talk_date: string }
    );

export type CharacterSaveResult = { readonly character?: Character; readonly imageId?: string };
