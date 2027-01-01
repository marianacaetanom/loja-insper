import { changePassword, AccountError } from "../../../data/user";
import { useState } from "react";
import { Shield } from "lucide-react";
import { useFeedback } from "../ui/feedback";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";

export function PrivacyCard() {
  const show = useFeedback();
  const [editingPassword, setEditingPassword] = useState(false);
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center gap-3 mb-4">
        <Shield className="w-5 h-5 text-primary" />
        <h2 className="text-lg font-bold text-foreground">
          Privacidade e Segurança
        </h2>
      </div>

      <div className="security-actions">
        <Button
          aria-expanded={editingPassword}
          onClick={() => setEditingPassword(!editingPassword)}
        >
          {editingPassword ? "Fechar" : "Alterar senha"}
        </Button>
        <Button
          onClick={() =>
            show(
              "A exclusão de conta ainda não está disponível nesta versão. Nenhum dado foi removido.",
              { title: "Excluir conta", info: true },
            )
          }
        >
          Excluir conta
        </Button>
      </div>
      {editingPassword && (
        <form
          className="mt-5 space-y-3 max-w-sm"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            try {
              await changePassword(
                form.get("currentPassword"),
                form.get("password"),
              );
              setEditingPassword(false);
              await show("Senha atualizada com sucesso.");
            } catch (error) {
              await show(
                error instanceof AccountError
                  ? error.message
                  : "Não foi possível salvar a senha.",
                { title: "Confira sua senha", info: true },
              );
            }
          }}
        >
          <label className="block">
            Senha atual
            <input
              type="password"
              name="currentPassword"
              autoComplete="current-password"
              required
              className="block mt-2 w-full border border-border rounded-xl px-4 py-3"
            />
          </label>
          <label className="block">
            Nova senha
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              placeholder="Pelo menos 8 caracteres"
              className="block mt-2 w-full border border-border rounded-xl px-4 py-3"
            />
          </label>
          <Button type="submit">Salvar senha</Button>
        </form>
      )}
    </Card>
  );
}
