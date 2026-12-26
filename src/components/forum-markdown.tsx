import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ForumMessageContentProps } from "../types/forum/forum-message";

const MARKDOWN_COMPONENTS: Components = {
    img: function renderImage(props) {
        const { alt } = props;
        return alt ? <span>{alt}</span> : null;
    }
};

export default function ForumMarkdown(props: ForumMessageContentProps) {
    return (
        <div className="forum-markdown">
            <Markdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
                {props.content}
            </Markdown>
        </div>
    );
}
