import { AuthLayout } from "../../components/auth/AuthLayout";
import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { authenticateUser } from "../../../data/user";
import { signIn } from "../../utils/auth";

export default function Login() {
  const navigate = useNavigate();

  const { state } = useLocation();
  const [busy, setBusy] = useState(false);
  const [formData, setFormData] = useState({
    email: state?.email ?? "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (field) => (event) => {
    setFormData((current) => ({
      ...current,
      [field]: event.target.value,
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (busy) return;
    setBusy(true);
    try {
      const user = await authenticateUser(formData.email, formData.password);
      if (!user) {
        setError(
          "E-mail ou senha incorretos. Se o cadastro foi feito na versão anterior, crie a conta novamente.",
        );
        return;
      }
      signIn(user._id);
      navigate(user.isAdmin ? "/admin/dashboard" : "/");
    } catch {
      setError(
        "Não foi possível acessar a conta neste navegador. Verifique as permissões de armazenamento e use localhost ou HTTPS.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={handleLogin} className="space-y-6">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="seu@email.com"
          value={formData.email}
          onChange={handleChange("email")}
          required
        />

        <Input
          label="Senha"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={formData.password}
          onChange={handleChange("password")}
          required
        />

        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between text-sm">
          <Link to="/recuperar-senha" className="text-primary hover:underline">
            Esqueceu a senha?
          </Link>
        </div>

        <Button disabled={busy} type="submit" className="w-full mt-4" size="lg">
          {busy ? "Entrando…" : "Entrar"}
        </Button>
      </form>

      <div className="mt-6 pt-5 border-t border-border text-sm text-muted-foreground">
        Não tem conta?{" "}
        <Link to="/cadastro" className="text-primary hover:underline">
          Criar conta
        </Link>
      </div>
    </AuthLayout>
  );
}
