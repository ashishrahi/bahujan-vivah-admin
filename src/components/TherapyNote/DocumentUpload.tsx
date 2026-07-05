"use client";

import { ChangeEvent, useState, useRef } from "react";
import {
  IoCloudUpload as UploadCloudIcon,
  IoDocumentText as FileTextIcon,
  IoImage as ImageIcon,
  IoFilm as VideoIcon,
  IoMic as AudioIcon,
  IoDocumentText as FileIcon,
  IoTrash as TrashIcon,
} from "react-icons/io5";
import Zoom from "react-medium-image-zoom";
import "react-medium-image-zoom/dist/styles.css";

interface DocumentUploadProps {
  documentFile: File | null;
  existingDocument?: string | null;
  onFileChange: (file: File | null) => void;
  errors: any;
}

const DocumentUpload: React.FC<DocumentUploadProps> = ({
  documentFile,
  existingDocument,
  onFileChange,
  errors,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFile = (file: File) => {
    onFileChange(file);

    let progress = 0;
    setUploadProgress(0);

    const interval = setInterval(() => {
      progress += 20;
      setUploadProgress(progress);
      if (progress >= 100) clearInterval(interval);
    }, 100);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemove = () => {
    onFileChange(null);
    setUploadProgress(0);
    if (inputRef.current) inputRef.current.value = "";
  };

  /* ================= PREVIEW ================= */

  const renderPreview = () => {
    const file = documentFile;

    const url =
      file
        ? URL.createObjectURL(file)
        : existingDocument && existingDocument.startsWith("http")
        ? existingDocument
        : null;

    if (!url) {
      return (
        <div className="text-center text-gray-400">
          <FileIcon size={40} className="mx-auto mb-2" />
          <p>No preview available</p>
        </div>
      );
    }

    const lowerUrl = url.toLowerCase();

    const isImage =
      file?.type?.startsWith("image") ||
      /\.(jpg|jpeg|png|webp|gif|bmp|svg)/.test(lowerUrl);

    const isPDF =
      file?.type === "application/pdf" ||
      lowerUrl.includes(".pdf");

    const isVideo =
      file?.type?.startsWith("video") ||
      /\.(mp4|webm|ogg)/.test(lowerUrl);

    const isAudio =
      file?.type?.startsWith("audio") ||
      /\.(mp3|wav|ogg)/.test(lowerUrl);

    /* ================= IMAGE (ZOOM ENABLED) ================= */
    if (isImage) {
      return (
        <Zoom>
          {/* blob: and dynamic remote URLs; Zoom expects a native img for preview */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt="preview"
            className="w-full max-h-64 object-contain rounded-lg cursor-zoom-in"
          />
        </Zoom>
      );
    }

    /* ================= PDF ================= */
    if (isPDF) {
      return (
        <iframe
          src={url}
          className="w-full h-72 rounded-lg border"
          title="PDF Preview"
        />
      );
    }

    /* ================= VIDEO ================= */
    if (isVideo) {
      return (
        <video controls className="w-full max-h-64 rounded-lg">
          <source src={url} />
        </video>
      );
    }

    /* ================= AUDIO ================= */
    if (isAudio) {
      return (
        <audio controls className="w-full">
          <source src={url} />
        </audio>
      );
    }

    return (
      <div className="text-center">
        <FileTextIcon size={40} className="mx-auto mb-2 text-gray-500" />
        <a
          href={url}
          target="_blank"
          className="text-blue-500 underline text-sm"
        >
          Open / Download File
        </a>
      </div>
    );
  };

  const renderFileIcon = () => {
    if (!documentFile && !existingDocument) return <UploadCloudIcon size={32} />;

    const name = documentFile?.name || existingDocument || "";
    const lower = name.toLowerCase();

    if (/\.(jpg|jpeg|png|webp|gif|svg)/.test(lower))
      return <ImageIcon size={32} />;
    if (lower.includes(".pdf")) return <FileTextIcon size={32} />;
    if (/\.(mp4|webm|ogg)/.test(lower)) return <VideoIcon size={32} />;
    if (/\.(mp3|wav|ogg)/.test(lower)) return <AudioIcon size={32} />;

    return <FileIcon size={32} />;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

      {/* LEFT */}
      <div
        className={`border-2 border-dashed rounded-xl p-6 text-center transition ${
          isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center gap-3">
          {renderFileIcon()}

          <p className="text-sm text-gray-500">
            Drag & drop file or click to upload
          </p>

          <input
            ref={inputRef}
            type="file"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="bg-blue-500 text-white px-4 py-1 rounded text-sm"
          >
            Choose File
          </button>
          {errors.documentFile && <p className="text-red-500 text-xs">{errors.documentFile}</p>}
              </div>

        {documentFile && (
          <div className="mt-4 flex flex-col items-center gap-2">
            <p className="text-green-600 text-sm">
              {documentFile.name}
            </p>

            <button
              type="button"
              onClick={handleRemove}
              className="flex items-center gap-1 text-red-500 text-xs"
            >
              <TrashIcon size={14} />
              Remove
            </button>
          </div>
        )}

        {!documentFile && existingDocument && (
          <div className="mt-4">
            <a
              href={existingDocument}
              target="_blank"
              className="text-blue-500 text-sm underline"
            >
              View existing document
            </a>
          </div>
        )}
      </div>

      {/* RIGHT */}
      <div className="flex items-center justify-center border rounded-xl p-4 bg-gray-50 min-h-[240px]">
        {renderPreview()}
      </div>
    </div>
  );
};

export default DocumentUpload;