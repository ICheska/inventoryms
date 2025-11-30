import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

/* ================================
   BOOTSTRAP GLOBAL STYLES & ICONS
   ================================= */

// Core Bootstrap CSS (layout, grid, utilities)
import "bootstrap/dist/css/bootstrap.min.css";

// Bootstrap Icons (for icons like bi bi-person, bi bi-cart)
import "bootstrap-icons/font/bootstrap-icons.css";

// Bootstrap JS bundle (dropdowns, modals, offcanvas, collapse, etc.)
import "bootstrap/dist/js/bootstrap.bundle.min.js";

/* ================================
   GLOBAL APP STYLES
   ================================= */

// Your global CSS files
import "./index.css";
import "./App.css";

/* ================================
   MAIN APP COMPONENT
   ================================= */

import App from "./App.jsx";

/* ================================
   RENDER APPLICATION
   ================================= */

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
