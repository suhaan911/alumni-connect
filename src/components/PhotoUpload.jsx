import { useRef, useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import Avatar from "./Avatar";
import { useToast } from "../context/ToastContext";
import { fileToDataUrl } from "../utils/image";

export default function PhotoUpload({ value, name, onChange }) {
  const { toast } = useToast();
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      onChange(await fileToDataUrl(file, { maxSize: 320, square: true, quality: 0.85 }));
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="photo-upload">
      <Avatar name={name || "?"} size={96} src={value || ""} />
      <div>
        <div className="photo-actions">
          <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => inputRef.current?.click()}>
            <Camera size={15} /> {value ? "Change photo" : "Upload photo"}
          </button>
          {value && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onChange("")}>
              <Trash2 size={14} /> Remove
            </button>
          )}
        </div>
        <p className="muted small" style={{ marginTop: 8 }}>JPG or PNG. The image is cropped to a square and resized automatically.</p>
        <input ref={inputRef} type="file" accept="image/*" hidden onChange={pick} />
      </div>
    </div>
  );
}
