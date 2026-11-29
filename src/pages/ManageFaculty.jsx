import { useState } from "react";
import { Copy, KeyRound, Plus, Power, UserCog } from "lucide-react";
import Avatar from "../components/Avatar";
import ConfirmModal from "../components/ConfirmModal";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { DEPARTMENTS, generatePassword, isValidEmail } from "../data/accounts";

function AddFacultyModal({ onClose, onCreated }) {
  const { addFaculty } = useAuth();
  const [form, setForm] = useState({
    name: "", email: "", department: DEPARTMENTS[0], designation: "", password: generatePassword(),
  });
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (!form.name.trim()) err.name = "Name is required";
    if (!isValidEmail(form.email.trim())) err.email = "Enter a valid email";
    if (form.password.length < 6) err.password = "Password must be at least 6 characters";
    setErrors(err);
    if (Object.keys(err).length) return;

    const data = {
      name: form.name.trim(), email: form.email.trim(), password: form.password,
      department: form.department, designation: form.designation.trim(),
    };
    const res = addFaculty(data);
    if (!res.ok) return setErrors({ email: res.error });
    onCreated({ name: data.name, email: data.email, password: data.password });
    onClose();
  };

  return (
    <Modal title="Add Faculty Account" onClose={onClose}>
      <form onSubmit={submit}>
        <div className="field">
          <label>Full name</label>
          <input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Prof. Anita Rao" />
          {errors.name && <small className="field-error">{errors.name}</small>}
        </div>
        <div className="field">
          <label>Email</label>
          <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="name@college.edu" />
          {errors.email && <small className="field-error">{errors.email}</small>}
        </div>
        <div className="field">
          <label>Department</label>
          <select value={form.department} onChange={(e) => set("department", e.target.value)}>
            {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Designation</label>
          <input value={form.designation} onChange={(e) => set("designation", e.target.value)} placeholder="e.g. Assistant Professor" />
        </div>
        <div className="field">
          <label>Temporary password</label>
          <div className="input-row">
            <input value={form.password} onChange={(e) => set("password", e.target.value)} />
            <button type="button" className="btn btn-outline btn-sm" onClick={() => set("password", generatePassword())}>Generate</button>
          </div>
          {errors.password && <small className="field-error">{errors.password}</small>}
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary">Create account</button>
        </div>
      </form>
    </Modal>
  );
}

function ResetModal({ person, onClose }) {
  const { resetPassword } = useAuth();
  const { toast } = useToast();
  const [password, setPassword] = useState(generatePassword());
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (password.length < 6) return setError("Password must be at least 6 characters");
    resetPassword(person.id, password);
    toast(`Password reset for ${person.name}`);
    onClose();
  };

  return (
    <Modal title="Reset Password" onClose={onClose}>
      <p className="muted" style={{ marginBottom: 14 }}>Set a new temporary password for <strong>{person.name}</strong> and share it with them.</p>
      <form onSubmit={submit}>
        <div className="field">
          <label>New password</label>
          <div className="input-row">
            <input value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setPassword(generatePassword())}>Generate</button>
          </div>
          {error && <small className="field-error">{error}</small>}
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary">Reset password</button>
        </div>
      </form>
    </Modal>
  );
}

export default function ManageFaculty() {
  const { users, setAccountDisabled } = useAuth();
  const { invitations } = useData();
  const { toast } = useToast();
  const [adding, setAdding] = useState(false);
  const [created, setCreated] = useState(null);
  const [resetting, setResetting] = useState(null);
  const [toggling, setToggling] = useState(null);

  const faculty = users.filter((u) => u.role === "faculty");
  const sentBy = (id) => invitations.filter((v) => v.facultyId === id).length;

  const copyCreds = async () => {
    try {
      await navigator.clipboard.writeText(`Email: ${created.email}\nTemporary password: ${created.password}`);
      toast("Copied to clipboard");
    } catch {
      toast("Could not copy. Please select and copy manually.", "error");
    }
  };

  const confirmToggle = () => {
    const disable = toggling.status !== "disabled";
    setAccountDisabled(toggling.id, disable);
    toast(disable ? `${toggling.name} deactivated` : `${toggling.name} reactivated`, disable ? "error" : "success");
    setToggling(null);
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Faculty Accounts</h1>
          <p className="page-sub">Create and manage faculty logins. Faculty cannot register themselves.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setAdding(true)}><Plus size={17} /> Add faculty</button>
      </div>

      {faculty.length === 0 ? (
        <EmptyState icon={UserCog} title="No faculty accounts yet" text="Add the first faculty account to start inviting guests.">
          <button className="btn btn-primary" onClick={() => setAdding(true)}>Add faculty</button>
        </EmptyState>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr><th>Faculty</th><th>Department</th><th>Designation</th><th>Invitations</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {faculty.map((f) => {
                const off = f.status === "disabled";
                return (
                  <tr key={f.id}>
                    <td>
                      <div className="cell-person">
                        <Avatar name={f.name} size={38} />
                        <div><strong>{f.name}</strong><p className="muted small">{f.email}</p></div>
                      </div>
                    </td>
                    <td>{f.department || "—"}</td>
                    <td>{f.designation || "—"}</td>
                    <td>{sentBy(f.id)}</td>
                    <td><span className={"badge " + (off ? "badge-declined" : "badge-accepted")}>{off ? "Deactivated" : "Active"}</span></td>
                    <td>
                      <div className="row-actions">
                        <button className="btn btn-outline btn-sm" onClick={() => setResetting(f)}><KeyRound size={14} /> Reset</button>
                        <button className={"btn btn-sm " + (off ? "btn-success" : "btn-danger")} onClick={() => setToggling(f)}>
                          <Power size={14} /> {off ? "Activate" : "Deactivate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {adding && <AddFacultyModal onClose={() => setAdding(false)} onCreated={setCreated} />}
      {resetting && <ResetModal person={resetting} onClose={() => setResetting(null)} />}

      {created && (
        <Modal title="Faculty account created" onClose={() => setCreated(null)}>
          <p className="muted">Share these login details with <strong>{created.name}</strong>. They can change the password from My Account after logging in.</p>
          <div className="cred-box">
            Email: {created.email}<br />
            Temporary password: {created.password}
          </div>
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={copyCreds}><Copy size={15} /> Copy</button>
            <button className="btn btn-primary" onClick={() => setCreated(null)}>Done</button>
          </div>
        </Modal>
      )}

      {toggling && (
        <ConfirmModal
          title={toggling.status === "disabled" ? "Reactivate account?" : "Deactivate account?"}
          message={
            toggling.status === "disabled"
              ? `${toggling.name} will be able to log in again.`
              : `${toggling.name} will no longer be able to log in. Their past invitations stay on record.`
          }
          confirmLabel={toggling.status === "disabled" ? "Reactivate" : "Deactivate"}
          danger={toggling.status !== "disabled"}
          onConfirm={confirmToggle}
          onClose={() => setToggling(null)}
        />
      )}
    </div>
  );
}