import './hideHeader.js'
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./redesign.css";
import "./college.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);