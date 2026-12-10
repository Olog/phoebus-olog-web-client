// The descriptions' Markdown, as Phoebus (commonmark-java) reads it. Image
// sizes follow its ImageAttributes syntax, ![](src){width=640 height=480};
// any other {…} is text.
import markdownit from "markdown-it";
import DOMPurify from "dompurify";
import { customization } from "@/config/customization";

const IMAGE_ATTRIBUTE = /^(width|height)=([^\s=]+)$/i;

// Parses "width=640 height=480", or returns null if it isn't an image size
export const parseImageAttributes = (body) => {
  if (!body || /^\s|\s$|\n/.test(body)) {
    return null;
  }
  const attributes = {};
  for (const pair of body.split(/\s+/)) {
    const match = IMAGE_ATTRIBUTE.exec(pair);
    if (!match) {
      return null;
    }
    attributes[match[1].toLowerCase()] = match[2];
  }
  return attributes;
};

// Applies {width=… height=…} to the image right before it
const imageAttributesRule = (state, silent) => {
  if (silent || state.src[state.pos] !== "{" || state.pending) {
    return false;
  }
  const image = state.tokens[state.tokens.length - 1];
  if (image?.type !== "image") {
    return false;
  }
  const end = state.src.indexOf("}", state.pos);
  if (end === -1 || end >= state.posMax) {
    return false;
  }
  const attributes = parseImageAttributes(state.src.slice(state.pos + 1, end));
  if (!attributes) {
    return false;
  }
  // Width first, as the editor writes them
  ["width", "height"]
    .filter((name) => name in attributes)
    .forEach((name) => image.attrSet(name, attributes[name]));
  state.pos = end + 1;
  return true;
};

const imageAttributes = (md) => {
  md.inline.ruler.after("image", "image_attributes", imageAttributesRule);
};

const ATTACHMENT_SRC = /^attachment\/([^/]+)$/;

// attachment/<id> shows the local file if attached, else the server's copy
export const resolveImageSrc = (src, attachments) => {
  const id = ATTACHMENT_SRC.exec(src)?.[1];
  if (!id) {
    return src;
  }
  const attachment = attachments?.find((it) => it?.id === id);
  return attachment?.url ?? `${customization.BACKEND_URL}/attachment/${id}`;
};

// DOMPurify's default plus blob:, for attached images not yet uploaded
const ALLOWED_URI_REGEXP =
  /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix|blob):|[^a-z]|[a-z+.-]+(?:[^a-z+.:-]|$))/i;

const sanitizeHtml = (html) => DOMPurify.sanitize(html, { ALLOWED_URI_REGEXP });

const md = markdownit().use(imageAttributes);

const renderImage = md.renderer.rules.image;
md.renderer.rules.image = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  token.attrSet("src", resolveImageSrc(token.attrGet("src"), env.attachments));
  return renderImage(tokens, idx, options, env, self);
};

export const renderMarkdown = (src, { attachments } = {}) =>
  sanitizeHtml(md.render(src ?? "", { attachments }));
