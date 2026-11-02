import { useState } from "react";
import { X } from "lucide-react";

export default function TagInput({ value = [], onChange, placeholder = "Type and press Enter" }) {
  const [text, setText] = useState("");

  const add = () => {
    const t = text.trim().replace(/,$/, "");
    if (!t) return;
    if (!value.some((v) => v.toLowerCase() === t.toLowerCase())) onChange([...value, t]);
    setText("");
  };

  const onKey = (e) => {
    if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); }
    else if (e.key === "Backspace" && !text && value.length) onChange(value.slice(0, -1));
  };

  return (
    <div className="tag-input">
      {value.map((t) => (
        <span className="tag" key={t}>
          {t}
          <button type="button" onClick={() => onChange(value.filter((v) => v !== t))} aria-label={`Remove ${t}`}>
            <X size={12} />
          </button>
        </span>
      ))}
      <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKey} onBlur={add}
        placeholder={value.length ? "" : placeholder} />
    </div>
  );
}