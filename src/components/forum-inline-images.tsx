import { useCallback } from "react";
import useForumResource from "../hooks/use-forum-resource";
import type ApiUtils from "../utils/api-utils";
import type { ForumInlineImagesProps } from "../types/forum/forum-image";
import ForumAttachment from "./forum-attachment";

export default function ForumInlineImages(props: ForumInlineImagesProps) {
    const { postId, images } = props;
    const load = useCallback((api: ApiUtils) => api.getForumImages({ id: postId }), [postId]);
    const { result } = useForumResource(load);
    const available = result?.success
        ? images.filter(function isAvailable({ imageId, userId }) {
              return result.data.some((image) => image.imageId === imageId && image.userId === userId);
          })
        : [];
    if (!available.length) {
        return null;
    }

    return (
        <div className="forum-inline-images">
            {available.map(function renderImage({ userId, imageId }, index) {
                return (
                    <ForumAttachment
                        key={`${userId}:${imageId}:${index}`}
                        id={postId}
                        userId={userId}
                        imageId={imageId}
                        canDelete={false}
                        onChanged={() => undefined}
                    />
                );
            })}
        </div>
    );
}
