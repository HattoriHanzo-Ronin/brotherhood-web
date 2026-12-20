import type { Gift } from "./gift";

type CharacterIdentity = { readonly id: string; readonly name: string };

export type CharacterGift = Gift & { readonly friendship_points: number };
export type Character = CharacterIdentity & { readonly gifts: CharacterGift[] };

type CharacterInteraction = { readonly last_gift_date: string | null; readonly last_talk_date: string | null };

export type CharacterListItem = Character & { readonly interaction: CharacterInteraction | null };
export type CharacterGiftInput = { readonly gift_id: string; readonly friendship_points: number };
export type CreateCharacterRequest = { readonly name: string; readonly gifts: CharacterGiftInput[] };
export type UpdateCharacterRequest = Pick<Character, "id"> &
    (
        | { readonly name: string; readonly gifts?: CharacterGiftInput[] }
        | { readonly name?: string; readonly gifts: CharacterGiftInput[] }
    );

export type SaveCharacterImageRequest = Pick<Character, "id"> & { readonly file: File };

export type InteractionResponse = CharacterInteraction & { readonly character_id: string };
export type UpdateInteractionRequest = Pick<Character, "id"> &
    (
        | { readonly last_gift_date: string; readonly last_talk_date?: string }
        | { readonly last_gift_date?: string; readonly last_talk_date: string }
    );

/** Identifies the character data saved by the editor and an image that needs reloading */
export type CharacterSaveResult = { readonly character?: Character; readonly imageId?: string };
