import { useEffect, useState } from "react";
import { Typography } from "@mui/material";
import { HtmlContent } from "./HtmlContent";
import { renderMarkdown } from "./markdownDialect";

const htmlToPlainText = (html) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  return doc.body.textContent || "";
};

export const CommonMark = ({
  commonmarkSrc,
  isSummary,
  attachments,
  sx,
  ...props
}) => {
  const [html, setHtml] = useState("");
  useEffect(() => {
    setHtml(renderMarkdown(commonmarkSrc, { attachments }));
  }, [commonmarkSrc, attachments]);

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
