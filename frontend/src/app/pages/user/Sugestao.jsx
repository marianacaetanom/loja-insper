import { MAX_LENGTH, submitSuggestion } from "../../../data/suggestions";
import { useFeedback } from "../../components/ui/feedback";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "../../components/layout/Header";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { MessageSquarePlus } from "lucide-react";
import { Footer } from "../../components/layout/Footer";
import { isAuthenticated } from "../../utils/auth";
import { currentUser as getCurrentUser } from "../../../data/user";

export default function Sugestao() {
  const show = useFeedback();
  const navigate = useNavigate();
  const [sending, setSending] = useState(false);
  const [suggestion, setSuggestion] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending || !suggestion.trim()) return;
    setSending(true);
    try {
      await submitSuggestion(suggestion);
    } catch {
      setSending(false);
      await show(
        "Não foi possível salvar sua sugestão. Seu texto foi mantido para você tentar novamente.",
        { title: "Falha no envio", info: true },
      );
      return;
    }
    await show("A equipe da loja já pode consultar sua mensagem.", {
      title: "Sugestão enviada",
    });
    setSuggestion("");
    navigate("/");
  };

  const isLoggedIn = isAuthenticated();
  const currentUser = getCurrentUser();

  return (
    <div className="min-h-screen bg-muted/50">
      <Header isLoggedIn={isLoggedIn} userName={currentUser?.nome ?? ""} />

      <main className="grid grid-cols-1 content-center max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="text-center mb-5">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
            <MessageSquarePlus className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Envie sua sugestão
          </h1>
          <p className="text-muted-foreground">
            Sua opinião é muito importante para melhorarmos a Loja Insper
          </p>
        </div>

        <Card className="p-4 sm:p-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="suggestion"
                className="block text-sm font-semibold text-foreground mb-2"
              >
                Descreva sua sugestão
              </label>
              <textarea
                id="suggestion"
                maxLength={MAX_LENGTH}
                disabled={sending}
                value={suggestion}
                onChange={(e) => setSuggestion(e.target.value)}
                placeholder="Digite aqui sua sugestão de produto, melhoria ou qualquer outro feedback..."
                className="w-full h-40 px-4 py-3 bg-input-background border-2 border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200 resize-none text-foreground placeholder:text-muted-foreground"
                required
              />
              <p className="text-xs text-muted-foreground mt-2">
                A equipe da loja receberá seu nome e sua mensagem.
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                disabled={sending}
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => navigate("/")}
              >
                Cancelar
              </Button>
              <Button
                disabled={sending || !suggestion.trim()}
                type="submit"
                className="w-full"
              >
                {sending ? "Enviando…" : "Enviar Sugestão"}
              </Button>
            </div>
          </form>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
