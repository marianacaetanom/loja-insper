import { useEffect } from "react";
import { retryAdminLogout } from "../data/adminSession";
import { USER_ID_KEY } from "../data/user";
import { FeedbackProvider } from "./components/ui/FeedbackProvider";
import { RouterProvider } from "react-router-dom";
import { router } from "./routes";
import { ThemeProvider } from "./context/ThemeContext";

export default function App() {
  useEffect(() => {
    function onSessionChange(event) {
      if (
        (event.key === USER_ID_KEY || event.key === null) &&
        !event.newValue
      ) {
        router.navigate("/login", { replace: true });
      }
    }

    retryAdminLogout();
    window.addEventListener("storage", onSessionChange);
    window.addEventListener("online", retryAdminLogout);
    window.addEventListener("focus", retryAdminLogout);
    return () => {
      window.removeEventListener("storage", onSessionChange);
      window.removeEventListener("online", retryAdminLogout);
      window.removeEventListener("focus", retryAdminLogout);
    };
  }, []);

  return (
    <ThemeProvider>
      <FeedbackProvider>
        <RouterProvider router={router} />
      </FeedbackProvider>
    </ThemeProvider>
  );
}
