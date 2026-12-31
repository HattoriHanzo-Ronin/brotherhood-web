export type ForumMessageEditorProps = {
    readonly label: string;
    readonly rows: number;
    readonly value?: string;
    readonly defaultValue?: string;
    readonly onChange?: (value: string) => void;
};

export type ForumMessageContentProps = { readonly content: string; readonly postId?: string };

export type ForumMessageTag = keyof typeof import("../../config/forum-message-format").default;
/** Message text paired with the permitted formatting tags that apply to it */
export type ForumMessageSegment = {
    readonly text: string;
    readonly tags: readonly ForumMessageTag[];
    readonly href?: string;
};

/** Original visual draft and its Markdown conversion used for a lossless mode switch */
export type ForumMessageModeSnapshot = { readonly visual: string; readonly source: string };
