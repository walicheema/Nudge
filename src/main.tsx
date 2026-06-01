import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./app/App";
import { RibbonApp } from "./ribbon/RibbonApp";
import "./styles/index.css";

const isRibbon = new URLSearchParams(window.location.search).has("ribbon");
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>{isRibbon ? <RibbonApp /> : <App />}</React.StrictMode>,
);
