import type { ForumId } from "./forum";

export type ForumImage = { readonly userId: string; readonly imageId: string };
export type ForumImageRequest = ForumId & ForumImage;
export type ForumImageUpload = ForumId & { readonly file: File };
export type ForumPostImagesProps = {
    readonly postId: string;
    readonly canModerate: boolean;
    readonly isEditing: boolean;
    readonly content: string;
};
export type ForumAttachmentProps = ForumImageRequest & {
    readonly canDelete: boolean;
    readonly onChanged: () => void;
};
export type ForumImageFailure = { readonly file: File; readonly message: string };

export type ForumPendingImage = { readonly key: string; readonly file: File };
/** Stored attachment identifiers and the exact message token that references them */
export type ForumImageReference = ForumImage & { readonly token: string };
export type ForumInlineImagesProps = { readonly postId: string; readonly images: readonly ForumImageReference[] };
