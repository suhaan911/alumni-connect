import { useRef } from "react";
import { Camera, Trash2 } from "lucide-react";
import Avatar from "./Avatar";
import { useToast } from "../context/ToastContext";
import { resizeImage } from "../data/profile";
import "../profile.css";

export default function PhotoUpload({ name, value, onChange }) {
  const input = useRef(null);
  const { toast } = useToast();

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast("Please choose an image file", "error");
    try {
      onChange(await resizeImage(file, { size: 320, quality: 0.85 }));
    } catch {
      toast("Could not read that image", "error");
    }
  };

  return (
    <div className="pf-photo-edit">
      <div className="pf-ring pf-ring-sm">
        <Avatar name={name || "?"} size={92} src={value || ""} />
      </div>
      <div>
        <strong>Profile photo</strong>
        <p className="muted small">A clear, square photo of your face works best.</p>
        <div className="pf-photo-actions">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => input.current?.click()}>
            <Camera size={15} /> {value ? "Change photo" : "Upload photo"}
          </button>
          {value && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onChange("")}>
              <Trash2 size={15} /> Remove
            </button>
          )}
        </div>
        <input ref={input} type="file" accept="image/*" hidden onChange={pick} />
      </div>
    </div>
  );
}
