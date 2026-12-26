import { useCallback } from "react";
import type { ForumPostImagesProps } from "../types/forum/forum-image";
import type ApiUtils from "../utils/api-utils";
import ForumImageUtils from "../utils/forum-image-utils";
import useForumResource from "../hooks/use-forum-resource";
import ApiFeedback from "./api-feedback";
import ForumAttachment from "./forum-attachment";
import { useOperationContext } from "./operation-provider";

export default function ForumPostImages(props: ForumPostImagesProps) {
    const { postId, canModerate, isEditing, content } = props;
    const { user } = useOperationContext();
    const load = useCallback((api: ApiUtils) => api.getForumImages({ id: postId }), [postId]);
    const { result, refresh } = useForumResource(load);
    const references = ForumImageUtils.references(content.replaceAll("&#91;", "["));
    const images = result?.success
        ? result.data.filter(function isUnplacedImage({ imageId, userId }) {
              return isEditing || !references.some((image) => image.imageId === imageId && image.userId === userId);
          })
        : [];
    return (
        <section className="forum-post-images" aria-label="Imágenes del mensaje">
            {images.length > 0 && (
                <ul className="forum-attachments">
                    {images.map(function renderImage({ userId, imageId }) {
                        return (
                            <li key={`${userId}:${imageId}`}>
                                <ForumAttachment
                                    id={postId}
                                    userId={userId}
                                    imageId={imageId}
                                    canDelete={isEditing && (canModerate || userId === user?.id)}
                                    onChanged={refresh}
                                />
                            </li>
                        );
                    })}
                </ul>
            )}
            {result?.success === false && <ApiFeedback error={result.error} />}
        </section>
    );
}
