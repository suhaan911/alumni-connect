import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import Modal from "./Modal";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";

export default function EventModal({ event, onClose }) {
  const { user } = useAuth();
  const { addEvent, updateEvent } = useData();
  const { toast } = useToast();
  const today = new Date().toLocaleDateString("en-CA");

  const [form, setForm] = useState(() =>
    event
      ? { name: event.name, date: event.date, venue: event.venue, description: event.description || "", banner: event.banner || "" }
      : { name: "", date: "", venue: "", description: "", banner: "" }
  );
  const fileRef = useRef(null);
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const onBanner = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Please select an image file", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => set("banner", reader.result);
    reader.onerror = () => toast("Could not load image", "error");
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (!form.name.trim()) err.name = "Event name is required";
    if (!form.date) err.date = "Pick the event date";
    else if (!event && form.date < today) err.date = "Date cannot be in the past";
    if (!form.venue.trim()) err.venue = "Venue is required";
    setErrors(err);
    if (Object.keys(err).length) return;

    const data = {
      name: form.name.trim(), date: form.date, venue: form.venue.trim(), description: form.description.trim(), banner: form.banner,
    };
    if (event) {
      updateEvent({ ...event, ...data });
      toast("Event updated");
    } else {
      addEvent({ facultyId: user.id, facultyName: user.name, ...data });
      toast("Event created");
    }
    onClose();
  };

  return (
    <Modal title={event ? "Edit Event" : "New Event"} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="field">
          <label>Event name</label>
          <input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Annual Day 2026" />
          {errors.name && <small className="field-error">{errors.name}</small>}
        </div>
        <div className="form-grid">
          <div className="field">
            <label>Date</label>
            <input type="date" value={form.date} min={event ? undefined : today} onChange={(e) => set("date", e.target.value)} />
            {errors.date && <small className="field-error">{errors.date}</small>}
          </div>
          <div className="field">
            <label>Venue</label>
            <input value={form.venue} onChange={(e) => set("venue", e.target.value)} placeholder="e.g. Main Auditorium" />
            {errors.venue && <small className="field-error">{errors.venue}</small>}
          </div>
        </div>
        <div className="field">
          <label>Description (optional)</label>
          <textarea rows={3} value={form.description} onChange={(e) => set("description", e.target.value)}
            placeholder="What is the event about?" />
        </div>
        <div className="field">
          <label>Event Banner / Poster (optional)</label>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onBanner} />
          {form.banner ? (
            <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", border: "1px solid var(--border)" }}>
              <img src={form.banner} alt="Event banner" style={{ width: "100%", maxHeight: 160, objectFit: "cover", display: "block" }} />
              <button type="button" className="icon-btn" onClick={() => set("banner", "")} aria-label="Remove banner"
                style={{ position: "absolute", top: 8, right: 8, background: "rgba(0,0,0,.6)", color: "#fff" }}>
                <X size={15} />
              </button>
            </div>
          ) : (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current?.click()}>
              <ImagePlus size={15} /> Upload Banner / Poster
            </button>
          )}
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary">{event ? "Save Changes" : "Create Event"}</button>
        </div>
      </form>
    </Modal>
  );
}