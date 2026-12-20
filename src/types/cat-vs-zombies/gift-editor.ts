import type { Gift } from "./gift";

export type GiftEditorProps = {
    readonly gift?: Gift;
    readonly onSaved: (gift: Gift) => void;
    readonly onCancel: () => void;
};
