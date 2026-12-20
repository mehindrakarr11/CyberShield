import type { ComponentPropsWithoutRef, ElementType } from "react";
import ReactMarkdown, { type Components, type ExtraProps } from "react-markdown";

// Lesson text is Markdown written by admins. react-markdown does NOT render raw HTML
// (it shows it as plain text) and removes unsafe links such as javascript:, so admin text
// can never inject scripts (requirement NFR-SEC-05).

/** Give an element Tailwind classes. `node` is react-markdown's internal prop and must not reach the page. */
function styled<T extends ElementType>(Tag: T, className: string) {
  return function Styled({ node: _node, ...props }: ComponentPropsWithoutRef<T> & ExtraProps) {
    void _node;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const Element = Tag as any;
    return <Element className={className} {...props} />;
  };
}

const components: Components = {
  h2: styled("h2", "mb-2 mt-8 text-2xl"),
  h3: styled("h3", "mb-2 mt-6 text-xl"),
  p: styled("p", "mb-4"),
  ul: styled("ul", "mb-4 list-disc space-y-2 pl-6"),
  ol: styled("ol", "mb-4 list-decimal space-y-2 pl-6"),
  strong: styled("strong", "font-bold text-navy-950"),
  a: ({ node: _node, href, ...props }) => {
    void _node;
    const external = !!href && /^https?:/i.test(href);
    return (
      <a
        href={href}
        className="font-semibold text-teal-700 underline"
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      />
    );
  },
};

export function Markdown({ children }: { children: string }) {
  return <ReactMarkdown components={components}>{children}</ReactMarkdown>;
}
