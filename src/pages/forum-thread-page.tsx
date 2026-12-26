import { useParams } from "react-router";
import ForumThread from "../components/forum-thread";

export default function ForumThreadPage() {
    const { threadId } = useParams();
    return threadId && <ForumThread key={threadId} id={threadId} />;
}
