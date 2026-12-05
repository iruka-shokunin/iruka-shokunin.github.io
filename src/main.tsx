import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { CHRISTMAS } from "./christmas.ts";
import "./index.css";

if (CHRISTMAS) document.documentElement.classList.add("xmas");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
