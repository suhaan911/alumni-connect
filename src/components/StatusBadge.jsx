const labels = { pending: "Pending", accepted: "Accepted", declined: "Declined", completed: "Completed" };

export default function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{labels[status]}</span>;
}