export default function EmptyState({ icon: Icon, title, text, children }) {
  return (
    <div className="card empty-state">
      {Icon && <Icon size={40} />}
      <h3>{title}</h3>
      {text && <p className="muted">{text}</p>}
      {children}
    </div>
  );
}