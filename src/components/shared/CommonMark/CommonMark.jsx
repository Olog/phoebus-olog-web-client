import { useEffect, useState } from "react";
import { styled, Typography } from "@mui/material";
import HtmlContent from "./HtmlContent";
import { renderMarkdown } from "./markdownDialect";

const htmlToPlainText = (html) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  return doc.body.textContent || "";
};

export const CommonMark = styled(
  ({ commonmarkSrc, className, isSummary, attachments, ...props }) => {
    const [html, setHtml] = useState("");
    useEffect(() => {
      setHtml(renderMarkdown(commonmarkSrc, { attachments }));
    }, [commonmarkSrc, attachments]);

    const plainText = htmlToPlainText(html);

    if (isSummary) {
      return (
        <Typography
          className={className}
          mb={0.2}
          sx={{
            maxHeight: "22px",
            whiteSpace: "nowrap"
          }}
          noWrap
          {...props}
        >
          {plainText}
        </Typography>
      );
    }

    return (
      <HtmlContent
        className={className}
        html={html}
        {...props}
      />
    );
  }
)({});
