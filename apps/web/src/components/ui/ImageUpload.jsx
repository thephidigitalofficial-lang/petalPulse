import { useState, useRef, useCallback } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import client from '../../api/client';

export default function ImageUpload({ value = [], onChange, maxFiles = 5 }) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState([]);
  const [errors, setErrors] = useState([]);
  const inputRef = useRef(null);

  const uploadFile = async (file) => {
    const fd = new FormData();
    fd.append('file', file);
    const { data } = await client.post('/upload', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.url;
  };

  const handleFiles = useCallback(async (files) => {
    const slots = maxFiles - value.length;
    const toUpload = Array.from(files).slice(0, slots);
    if (!toUpload.length) return;
    setErrors([]);

    const ids = toUpload.map((_, i) => Date.now() + i);
    setUploading(prev => [...prev, ...ids]);

    const results = await Promise.allSettled(toUpload.map(uploadFile));

    const urls = [];
    const errs = [];
    results.forEach((r, i) => {
      if (r.status === 'fulfilled') urls.push(r.value);
      else errs.push(`${toUpload[i].name}: ${r.reason?.response?.data?.message ?? r.reason?.message}`);
    });

    if (urls.length) onChange([...value, ...urls]);
    if (errs.length) setErrors(errs);
    setUploading(prev => prev.filter(id => !ids.includes(id)));
  }, [value, onChange, maxFiles]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const removeImage = (url) => onChange(value.filter(u => u !== url));

  const isAtMax = value.length >= maxFiles;

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700">
        Images <span className="text-gray-400 font-normal">({value.length}/{maxFiles})</span>
      </label>

      {!isAtMax && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-colors ${
            dragging ? 'border-emerald-400 bg-emerald-50' : 'border-gray-200 hover:border-emerald-300 hover:bg-gray-50'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <Upload className="w-5 h-5 text-gray-400 mx-auto mb-1.5" />
          <p className="text-sm text-gray-500">
            <span className="text-emerald-600 font-medium">Click to upload</span> or drag & drop
          </p>
          <p className="text-xs text-gray-400 mt-0.5">PNG, JPG, WebP — up to 10 MB each</p>
        </div>
      )}

      {uploading.length > 0 && (
        <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-3 py-2 rounded-lg">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
          Uploading {uploading.length} image{uploading.length > 1 ? 's' : ''}…
        </div>
      )}

      {errors.map((err, i) => (
        <p key={i} className="text-xs text-red-600">{err}</p>
      ))}

      {value.length > 0 && (
        <div className="grid grid-cols-4 gap-2 pt-1">
          {value.map((url, i) => (
            <div key={i} className="relative group aspect-square">
              <img
                src={url}
                alt={`Image ${i + 1}`}
                className="w-full h-full object-cover rounded-lg border border-gray-200"
              />
              <button
                type="button"
                onClick={() => removeImage(url)}
                className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
              {i === 0 && (
                <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded">
                  Cover
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
