import React, { useRef, useState } from 'react';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';

export default function ImageUploader({
  files = [],
  onChange,
  multiple = false,
  maxFiles = 4,
  label = 'Upload Civic Issue Photo',
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (incomingList) => {
    const valid = Array.from(incomingList || []).filter((f) =>
      ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(f.type)
    );
    if (valid.length === 0) return;

    if (multiple) {
      const merged = [...files, ...valid].slice(0, maxFiles);
      onChange(merged);
    } else {
      onChange([valid[0]]);
    }
  };

  const removeAt = (idx) => {
    onChange(files.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
          dragging
            ? 'border-civic-500 bg-civic-50'
            : 'border-slate-300 bg-slate-50/70 hover:border-civic-400 hover:bg-slate-50'
        }`}
      >
        <UploadCloud className="h-8 w-8 text-civic-600" />
        <p className="mt-2 text-sm font-medium text-navy-900">{label}</p>
        <p className="mt-1 text-xs text-slate-500">
          Drag &amp; drop JPG, PNG, or WEBP (max 5 MB) or click to browse
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={multiple}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
      </div>

      {files.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {files.map((file, idx) => {
            const previewUrl = URL.createObjectURL(file);
            return (
              <div
                key={`${file.name}-${idx}`}
                className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <img
                  src={previewUrl}
                  alt={file.name}
                  className="h-28 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeAt(idx)}
                  className="absolute right-1.5 top-1.5 rounded-full bg-navy-950/80 p-1 text-white hover:bg-rose-600"
                  aria-label="Remove image"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
                <div className="flex items-center gap-1 px-2 py-1 text-[11px] text-slate-600">
                  <ImageIcon className="h-3 w-3 shrink-0" />
                  <span className="truncate">{file.name}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
