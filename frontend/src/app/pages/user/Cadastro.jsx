import { NameFields } from "../../components/auth/NameFields";
import { registerUser } from "../../../data/user";
import { useFeedback } from "../../components/ui/feedback";
import { AuthLayout } from "../../components/auth/AuthLayout";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";

export default function Cadastro() {
  const show = useFeedback();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [acceptPromotions, setAcceptPromotions] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      await show("As senhas não coincidem.", {
        title: "Confira sua senha",
        info: true,
      });
      return;
    }
    if (saving) return;
    setSaving(true);
    try {
      const { firstName, lastName } = e.currentTarget.elements;
      const created = await registerUser(email, password, acceptPromotions, {
        firstName: firstName.value,
        lastName: lastName.value,
      });
      if (!created) {
        await show("Este e-mail já está cadastrado. Entre com sua senha.", {
          title: "Conta existente",
          info: true,
        });
        return;
      }
      await show("Use seu e-mail e senha para entrar neste navegador.", {
        title: "Conta criada",
      });
      navigate("/login", { state: { email: email.trim().toLowerCase() } });
    } catch {
      await show(
        "Use localhost ou HTTPS e verifique se o navegador permite salvar dados neste site.",
        { title: "Não foi possível criar a conta", info: true },
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthLayout register>
      <form onSubmit={handleSubmit} className="space-y-4">
        <NameFields />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="seu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Input
          label="Senha"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <Input
          label="Confirmar Senha"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />

        <label className="flex items-start gap-2 cursor-pointer pt-2">
          <input
            type="checkbox"
            className="mt-1 w-4 h-4 rounded border-border accent-primary cursor-pointer"
            checked={acceptPromotions}
            onChange={(e) => setAcceptPromotions(e.target.checked)}
          />
          <span className="text-sm text-foreground">
            Quero receber promoções e novidades por email
          </span>
        </label>

        <p className="text-sm text-muted-foreground">
          Conta de demonstração salva apenas neste navegador. Use uma senha de
          teste.
        </p>
        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => navigate("/login")}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={saving} className="w-full">
            {saving ? "Salvando…" : "Cadastrar"}
          </Button>
        </div>
      </form>

      <div className="mt-6 pt-5 border-t border-border">
        <p className="text-sm text-muted-foreground">
          Já tem uma conta?{" "}
          <Link
            to="/login"
            className="text-primary font-semibold hover:text-primary/80 hover:underline transition-colors"
          >
            Entrar
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
