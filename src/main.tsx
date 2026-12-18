import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { registerAppWorker } from "./pwa";
import "./index.css";

registerAppWorker();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
