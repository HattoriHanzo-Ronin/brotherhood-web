import { useParams } from "react-router";
import ForumCategory from "../components/forum-category";

export default function ForumCategoryPage() {
    const { categoryId } = useParams();
    return categoryId && <ForumCategory key={categoryId} id={categoryId} />;
}
