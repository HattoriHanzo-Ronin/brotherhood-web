import type { ApiResponse } from "../types/api/api-response";
import type { ForumStructure } from "../types/forum/forum";
import type ApiUtils from "../utils/api-utils";
import useForumResource from "./use-forum-resource";

async function loadStructure(api: ApiUtils): Promise<ApiResponse<ForumStructure>> {
    const [groups, categories] = await Promise.all([api.getForumGroups(), api.getForumCategories()]);
    if (!groups.success) {
        return groups;
    }

    if (!categories.success) {
        return categories;
    }

    return { success: true, data: { groups: groups.data, categories: categories.data } };
}

export default function useForumStructure() {
    return useForumResource(loadStructure);
}
