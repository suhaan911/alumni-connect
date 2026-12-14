export const ACH_TYPES = {
  achievement: { label: "Achievement", c1: "#6366f1", c2: "#8b5cf6" },
  certificate: { label: "Certificate", c1: "#0ea5e9", c2: "#2563eb" },
  award: { label: "Award", c1: "#f59e0b", c2: "#ef4444" },
  publication: { label: "Publication", c1: "#10b981", c2: "#0d9488" },
  project: { label: "Project", c1: "#ec4899", c2: "#a855f7" },
};

export const seedAchievements = [
  { id: 1, alumniId: 2, type: "award", title: "Star Performer of the Year", description: "Recognised for delivering a machine learning model that reduced customer churn across enterprise accounts.", date: "2026-03-15", image: "", createdAt: "2026-03-20" },
  { id: 2, alumniId: 2, type: "certificate", title: "AWS Certified Machine Learning – Specialty", description: "Completed the certification covering model training, tuning and deployment on AWS.", date: "2025-11-02", image: "", createdAt: "2025-11-05" },
  { id: 3, alumniId: 2, type: "publication", title: "Churn prediction paper at a national conference", description: "Presented a paper on explainable churn prediction for telecom data.", date: "2025-06-20", image: "", createdAt: "2025-06-22" },
  { id: 4, alumniId: 101, type: "achievement", title: "Promoted to Senior Software Engineer", description: "Moved to a senior role after leading a cloud migration for a core product.", date: "2026-01-10", image: "", createdAt: "2026-01-12" },
  { id: 5, alumniId: 101, type: "certificate", title: "Azure Solutions Architect Expert", description: "Certification in designing scalable cloud solutions.", date: "2025-08-18", image: "", createdAt: "2025-08-20" },
  { id: 6, alumniId: 102, type: "award", title: "Hackathon Winner", description: "First place at an inter-company hackathon with a logistics optimisation tool.", date: "2026-02-08", image: "", createdAt: "2026-02-10" },
  { id: 7, alumniId: 103, type: "publication", title: "NLP paper accepted at a workshop", description: "A paper on low-resource language models accepted at an NLP workshop.", date: "2026-04-25", image: "", createdAt: "2026-04-27" },
  { id: 8, alumniId: 106, type: "achievement", title: "Admitted to MS in Computer Science", description: "Secured admission with a partial scholarship. Happy to guide juniors on applications.", date: "2025-04-12", image: "", createdAt: "2025-04-14" },
  { id: 9, alumniId: 107, type: "project", title: "Launched an ed-tech MVP", description: "Took an idea from sketch to a working product with the first 200 users in 30 days.", date: "2025-09-01", image: "", createdAt: "2025-09-03" },
  { id: 10, alumniId: 110, type: "certificate", title: "Microsoft Power BI Data Analyst", description: "Certification in data modelling and dashboard design.", date: "2026-05-30", image: "", createdAt: "2026-06-01" },
];
