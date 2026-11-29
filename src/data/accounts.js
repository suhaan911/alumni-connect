export const DEPARTMENTS = [
  "Artificial Intelligence & Data Science",
  "Computer Science",
  "Electronics",
  "Mechanical",
  "Civil",
  "Placement Cell",
  "Administration",
];

export const generatePassword = (len = 8) => {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
};

export const isValidEmail = (e) => /^\S+@\S+\.\S+$/.test(e);