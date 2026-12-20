import type { Character } from "../cat-vs-zombies/character";
import type { SquadCat } from "../squad-cats/squad-cat";
import type { ApiErrorResponse } from "../api/api-response";

export type GameEvent = {
    readonly id: string;
    readonly name: string;
    readonly start_date: string;
    readonly end_date: string;
};
export type CreateEventRequest = Omit<GameEvent, "id">;
export type UpdateEventRequest = Pick<GameEvent, "id"> & Partial<CreateEventRequest>;
export type EventResource = Character | SquadCat;
export type EventFieldProps = {
    readonly event?: GameEvent | null;
    readonly manual: boolean;
    readonly onEventSaved: (event: GameEvent) => void;
    readonly error: ApiErrorResponse | null;
};

export type EventAction = { readonly event?: GameEvent };
export type EventEditorProps = {
    readonly event?: GameEvent;
    readonly onSaved: (event: GameEvent) => void;
    readonly onCancel: () => void;
};
