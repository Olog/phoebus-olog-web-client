import { useEffect, useState } from "react";
import { Typography } from "@mui/material";
import markdownit from "markdown-it";
import markdownItAttrs from "markdown-it-attrs";
import DOMPurify from "dompurify";
import { HtmlContent } from "./HtmlContent";
import { parseEmbeddedImages } from "@/utils/parseEmbeddedImages";

const md = markdownit().use(markdownItAttrs);

const htmlToPlainText = (html) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  return doc.body.textContent || "";
};

export const CommonMark = ({
  commonmarkSrc,
  isSummary,
  isPreview,
  sx,
  ...props
}) => {
  const [html, setHtml] = useState("");
  useEffect(() => {
    const parsedEmbeddedImages = parseEmbeddedImages(commonmarkSrc);
    const renderedHtml = md.render(parsedEmbeddedImages ?? commonmarkSrc);
    if (isPreview) {
      setHtml(renderedHtml);
    } else {
      setHtml(DOMPurify.sanitize(renderedHtml));
    }
  }, [commonmarkSrc, isPreview]);

  const plainText = htmlToPlainText(html);

  if (isSummary) {
    return (
      <Typography
        mb={0.2}
        sx={[
          { maxHeight: "22px", whiteSpace: "nowrap" },
          ...(Array.isArray(sx) ? sx : [sx])
        ]}
        noWrap
        {...props}
      >
        {plainText}
      </Typography>
    );
  }

  return (
    <HtmlContent
      sx={sx}
      html={html}
      {...props}
    />
  );
};
