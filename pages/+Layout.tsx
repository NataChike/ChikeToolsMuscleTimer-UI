import type { ReactNode } from "react";
import { useEffect } from "react";
import { BrowserRouter } from "react-router-dom";
import { StaticRouter } from "react-router";
import { usePageContext } from "vike-react/usePageContext";
import App from "../src/App";
import "../src/index.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";

function AppRouter({ children }: { children: ReactNode }) {
  const { urlPathname } = usePageContext();
  const routerPath = urlPathname.startsWith("/muscle-timer/")
    ? urlPathname.slice("/muscle-timer".length)
    : urlPathname;

  if (typeof window === "undefined") {
    return <StaticRouter location={routerPath}>{children}</StaticRouter>;
  }

  return <BrowserRouter basename="/muscle-timer">{children}</BrowserRouter>;
}

export default function Layout() {
  useEffect(() => {
    void import("bootstrap/dist/js/bootstrap.bundle.min.js");
  }, []);

  return (
    <AppRouter>
      <App />
    </AppRouter>
  );
}
