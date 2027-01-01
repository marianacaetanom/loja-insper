import { useState } from "react";
import { MessageSquareText } from "lucide-react";
import { HeaderAdmin } from "../../components/layout/HeaderAdmin";
import { Footer } from "../../components/layout/Footer";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { getAdminSuggestions } from "../../../data/suggestions";

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

function loadSuggestions() {
  try {
    return getAdminSuggestions();
  } catch {
    return null;
  }
}

export default function Sugestoes() {
  const [items, setItems] = useState(loadSuggestions);
  return (
    <div className="min-h-screen bg-muted/50">
      <HeaderAdmin />
      <main className="grid grid-cols-1 content-center w-full max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-wrap items-center justify-center gap-3 mb-2">
          <MessageSquareText className="text-primary" size={28} />
          <h1 className="text-3xl font-bold">Sugestões</h1>
          {items && (
            <span className="rounded-full px-3 py-1 bg-primary/10 text-primary text-sm font-semibold">
              {items.length}
            </span>
          )}
        </div>
        <p className="text-center text-muted-foreground mb-6">
          Mensagens recebidas neste navegador, da mais recente à mais antiga.
        </p>
        {items === null ? (
          <Card className="p-6 text-center">
            <p role="alert" className="mb-4">
              Não foi possível carregar as sugestões.
            </p>
            <Button onClick={() => setItems(loadSuggestions())}>
              Tentar novamente
            </Button>
          </Card>
        ) : items.length === 0 ? (
          <Card className="p-8 text-center text-muted-foreground">
            Nenhuma sugestão recebida ainda.
          </Card>
        ) : (
          <ol className="space-y-4">
            {items.map(({ id, author, createdAt, message }) => (
              <li key={id}>
                <Card className="p-5 [overflow-wrap:anywhere]">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h2 className="font-semibold">{author}</h2>
                    <time
                      className="text-sm text-muted-foreground"
                      dateTime={createdAt}
                    >
                      {dateFormat.format(new Date(createdAt))}
                    </time>
                  </div>
                  <p className="whitespace-pre-wrap leading-relaxed">
                    {message}
                  </p>
                </Card>
              </li>
            ))}
          </ol>
        )}
      </main>
      <Footer />
    </div>
  );
}
