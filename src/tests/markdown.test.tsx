import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Markdown } from "@/components/ui/Markdown";

const render = (text: string) => renderToStaticMarkup(<Markdown>{text}</Markdown>);

describe("lesson Markdown", () => {
  it("renders headings, bold text and lists", () => {
    const html = render("## Heading\n\n**Bold**\n\n- one\n- two");
    expect(html).toContain("<h2");
    expect(html).toContain("<strong");
    expect(html).toContain("<li>one</li>");
  });
  it("does not output raw HTML such as script tags", () => {
    const html = render('Hello <script>alert(1)</script> <img src=x onerror="alert(1)">');
    expect(html).not.toContain("<script");
    expect(html).not.toContain("<img");
    // the text is shown harmlessly as plain text, not as real tags
    expect(html).toContain("&lt;script&gt;");
  });
  it("does not leak internal props into the page", () => {
    expect(render("Hello\n\n[link](https://example.org)")).not.toContain("object Object");
  });
  it("removes javascript: links", () => {
    expect(render("[click](javascript:alert(1))")).not.toContain("javascript:");
  });
  it("opens external links safely in a new tab", () => {
    const html = render("[RBI](https://rbi.org.in)");
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });
});
