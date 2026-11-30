import { Children, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { Provider } from "react-redux";
import { appStore } from "./app/store";
import { Toaster } from "./components/ui/sooner";
import { useLoadUserQuery } from "./features/api/authApi";
import LoadingSpinner from "./components/LoadingSpinner";
import { ThemeProvider } from "next-themes";

const Custom = ({ children }) => {
  const { isLoading } = useLoadUserQuery();
  return <>{isLoading ? <LoadingSpinner/> : <>{children}</>}</>;
};

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={appStore}>
      {/* adds "dark" class on <html> when dark mode is chosen */}
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <Custom>
          <App />
          <Toaster />
        </Custom>
      </ThemeProvider>
    </Provider>
  </StrictMode>,
);
