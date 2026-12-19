import type { ApiFeedbackProps } from "../types/api/api-feedback";

export default function ApiFeedback(props: ApiFeedbackProps) {
    const { error, field, exact = false, fields = [] } = props;
    if (!error) {
        return null;
    }

    const { details, message } = error;
    const matchesField = (path: string | undefined, name: string) => path === name || path?.startsWith(`${name}.`);
    const messages = details?.length
        ? details
              .filter(function isVisibleDetail({ field: path }) {
                  if (field) {
                      return exact ? path === field : matchesField(path, field);
                  }

                  return !fields.some((name) => matchesField(path, name));
              })
              .map(({ message: detail }) => detail)
        : field
          ? []
          : [message];
    if (!messages.length) {
        return null;
    }

    return (
        <p className="api-feedback-error" role="alert">
            {messages.join(" ")}
        </p>
    );
}
