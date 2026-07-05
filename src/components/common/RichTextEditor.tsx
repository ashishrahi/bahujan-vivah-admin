"use client";

import JoditEditor from "jodit-react";
import { useRef, useMemo } from "react";

const RichTextEditor = ({
  data,
  setState,
  contentKey = "description",
}: {
  data: any;
  setState: any;
  contentKey?: string;
}) => {
  const editorRef = useRef(null);

  const config = useMemo(() => {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "";
    const uploadUrl = `${baseUrl}admin/blogs/upload-content-image`;

    return {
      readonly: false,
      placeholder: "",
      defaultActionOnPaste: "insert_as_html" as const,
      defaultLineHeight: 1.5,
      enter: "div" as const,
      statusbar: false,
      sizeLG: 900,
      sizeMD: 700,
      sizeSM: 400,
      toolbarAdaptive: false,
      uploader: {
        url: uploadUrl,
        insertImageAsBase64URI: false,
        imagesExtensions: ["jpg", "jpeg", "png", "webp", "gif"],
        withCredentials: false,
        headers: () => {
          const token =
            typeof window !== "undefined" &&
            localStorage.getItem("adminToken");
          return token ? { Authorization: `Bearer ${token}` } : {};
        },
      },
    };
  }, []);

  if (typeof window === "undefined") {
    return null;
  }

  return (
    <div className="w-full">
      <JoditEditor
        ref={editorRef}
        value={data}
        config={config}
        onChange={(htmlString) =>
          setState((prev: any) => ({ ...prev, [contentKey]: htmlString }))
        }
      />
    </div>
  );
};

export default RichTextEditor;
