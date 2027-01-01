import { StoreHours } from "./StoreHours";
import { Link, useNavigate } from "react-router-dom";
import { User, LogOut, MessageSquarePlus } from "lucide-react";
import { Button } from "../ui/Button";
import { ThemeToggle } from "../ui/ThemeToggle";
import logoTextLight from "../../../assets/loja-insper.png";
import { signOut } from "../../utils/auth";

export const Header = ({ isLoggedIn = false }) => {
  const navigate = useNavigate();

  return (
    <header className="bg-background/95 backdrop-blur-sm border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          <Link to="/" className="min-w-0 mr-3">
            <img
              src={logoTextLight}
              alt="Loja Insper"
              className="w-32 sm:w-auto sm:h-10 max-w-full object-contain dark:invert"
            />
          </Link>

          <nav className="flex shrink-0 items-center gap-2 sm:gap-4">
            <ThemeToggle />
            <StoreHours />

            {isLoggedIn ? (
              <>
                <Button
                  aria-label="Enviar sugestão"
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/sugestao")}
                  className="suggestion-button"
                >
                  <MessageSquarePlus className="w-4 h-4" />
                  <span className="hidden md:inline">Enviar sugestão</span>
                </Button>

                <Button
                  aria-label="Perfil"
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/perfil")}
                  className="profile-button"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">Perfil</span>
                </Button>

                <Button
                  aria-label="Sair"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    signOut();
                    navigate("/login");
                  }}
                  className="sign-out"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Sair</span>
                </Button>
              </>
            ) : (
              <Button size="sm" onClick={() => navigate("/login")}>
                Login
              </Button>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};
