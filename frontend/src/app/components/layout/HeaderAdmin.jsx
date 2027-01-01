import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  Package,
  MessageSquareText,
  LogOut,
} from "lucide-react";
import { Button } from "../ui/Button";
import { ThemeToggle } from "../ui/ThemeToggle";
import logoTextLight from "../../../assets/loja-insper.png";
import { signOut } from "../../utils/auth";

export const HeaderAdmin = () => {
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

            <Button
              aria-label="Dashboard"
              variant="ghost"
              size="sm"
              onClick={() => navigate("/admin/dashboard")}
              className="gap-1.5"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden md:inline">Dashboard</span>
            </Button>

            <Button
              aria-label="Reservas"
              variant="ghost"
              size="sm"
              onClick={() => navigate("/admin/agendamentos")}
              className="gap-1.5"
            >
              <CalendarDays className="w-4 h-4" />
              <span className="hidden md:inline">Reservas</span>
            </Button>

            <Button
              aria-label="Produtos"
              variant="ghost"
              size="sm"
              onClick={() => navigate("/admin/produtos")}
              className="gap-1.5"
            >
              <Package className="w-4 h-4" />
              <span className="hidden md:inline">Produtos</span>
            </Button>

            <Button
              aria-label="Sugestões"
              title="Sugestões"
              onClick={() => navigate("/admin/sugestoes")}
            >
              <MessageSquareText size={16} />
              <span className="hidden md:inline">Sugestões</span>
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
          </nav>
        </div>
      </div>
    </header>
  );
};
