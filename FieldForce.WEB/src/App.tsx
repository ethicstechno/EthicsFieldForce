import { RouterProvider } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { MenuProvider } from "./menucontext";
import { router } from "./routes/router";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MenuProvider>
          <RouterProvider router={router} />
        </MenuProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
