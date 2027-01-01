import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { signOut } from "../../utils/auth";
import { Button } from "../ui/Button";

export function SignOutButton() {
  const navigate = useNavigate();

  function handleSignOut() {
    signOut();
    navigate("/login", { replace: true });
  }

  return (
    <Button
      aria-label="Sair"
      variant="outline"
      size="sm"
      onClick={handleSignOut}
      className="sign-out"
    >
      <LogOut className="w-4 h-4" />
      <span className="hidden sm:inline">Sair</span>
    </Button>
  );
}
