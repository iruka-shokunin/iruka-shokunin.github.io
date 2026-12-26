import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { CHRISTMAS } from "./christmas.ts";
import { NEWYEAR } from "./newyear.ts";
import "./index.css";

if (CHRISTMAS) document.documentElement.classList.add("xmas");
if (NEWYEAR) document.documentElement.classList.add("newyear");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
