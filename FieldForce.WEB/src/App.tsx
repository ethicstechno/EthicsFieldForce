import { RouterProvider } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { MenuProvider } from "./menucontext";
import { router } from "./routes/router";
import InstallAppPrompt from "./common/components/InstallAppPrompt";
import { AlertProvider } from "./common/components/AlertModal";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MenuProvider>
          <AlertProvider>
            <RouterProvider router={router} />
            <InstallAppPrompt />
          </AlertProvider>
        </MenuProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
