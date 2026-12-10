import { renderMarkdown } from "components/shared/CommonMark/markdownDialect";

// Outside <pre>, the amount of whitespace doesn't change the rendering
const normalizeWhitespace = (html) =>
  html
    .split(/(<pre[\s\S]*?<\/pre>)/)
    .map((part, index) => (index % 2 === 1 ? part : part.replace(/\s+/g, " ")))
    .join("")
    .trim();

// Whether the editor would change how the Markdown renders. Rewrites that
// render the same, like _em_ to *em*, don't count.
export const roundTripChangesRendering = (markdown, editor) => {
  let roundTripped;
  try {
    const doc = editor.schema.nodeFromJSON(editor.markdown.parse(markdown));
    roundTripped = editor.markdown.serialize(doc.toJSON());
  } catch {
    return true;
  }
  return (
    normalizeWhitespace(renderMarkdown(markdown)) !==
    normalizeWhitespace(renderMarkdown(roundTripped))
  );
};
