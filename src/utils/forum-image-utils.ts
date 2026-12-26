import type { ForumImage, ForumImageReference } from "../types/forum/forum-image";

/**
 * Forum attachment references in message text
 *
 * @author HattoriHanzo-Ronin
 */
export default class ForumImageUtils {
    private static readonly REFERENCE = /\[image:([^:\]\s]+):([^\]\s]+)\]/g;

    /**
     * Returns image references from a message
     *
     * @param content Stored message
     * @returns Referenced attachments
     */
    static references(content: string): ForumImageReference[] {
        return [...content.matchAll(ForumImageUtils.REFERENCE)].map(function readReference([token, userId, imageId]) {
            return { token, userId, imageId };
        });
    }

    /**
     * Returns the reference for an uploaded image
     *
     * @param params.userId Uploader identifier
     * @param params.imageId Attachment identifier
     * @returns Message reference
     */
    static token({ userId, imageId }: ForumImage): string {
        return `[image:${userId}:${imageId}]`;
    }

    /**
     * Replaces temporary references after uploading
     *
     * @param content Message text
     * @param key Local image identifier
     * @param image Uploaded image identifiers
     * @returns Updated message text
     */
    static resolve(content: string, key: string, image: ForumImage): string {
        return content
            .replaceAll(`[image:pending:${key}]`, ForumImageUtils.token(image))
            .replaceAll(`&#91;image:pending:${key}]`, `&#91;image:${image.userId}:${image.imageId}]`);
    }
}
