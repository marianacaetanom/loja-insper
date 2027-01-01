import { useFeedback } from "../../components/ui/feedback";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Footer } from "../../components/layout/Footer";
import { HeaderAdmin } from "../../components/layout/HeaderAdmin";
import { ArrowLeft, Package, Image as ImageIcon, Save } from "lucide-react";

import {
  initialProductForm,
  finalPrice,
  productPayload,
} from "./productForm.js";

export default function ProductEditor({ product }) {
  const show = useFeedback();
  const navigate = useNavigate();

  const editing = Boolean(product);
  const [formData, setFormData] = useState(() => initialProductForm(product));
  const valorFinal = finalPrice(formData);

  const handleChange = (field) => (event) => {
    setFormData((current) => ({
      ...current,
      [field]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = productPayload(formData, product?._id);
    if (editing) {
      console.log("Produto editado (base para backend):", payload);
      await show(
        "Edição simulada. As alterações não foram gravadas no catálogo.",
      );
    } else {
      console.log("Novo produto (base para backend):", payload);
      await show("Cadastro simulado. O produto não foi gravado no catálogo.");
    }
    navigate("/admin/produtos");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-accent">
      <HeaderAdmin userName="Admin" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16">
        <button
          onClick={() => navigate("/admin/produtos")}
          className="flex items-center gap-2 text-muted-foreground hover:text-primary mb-6 transition-all duration-200 hover:translate-x-[-4px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para produtos
        </button>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Package className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">
              {editing ? "Editar Produto" : "Cadastrar Produto"}
            </h1>
          </div>
          <p className="text-muted-foreground">
            {editing
              ? "Atualize as informações do produto antes de salvar no banco."
              : "Preencha os dados do novo produto antes de salvar no banco."}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-6 lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Nome
                  </label>
                  <input
                    type="text"
                    value={formData.nome}
                    onChange={handleChange("nome")}
                    className="w-full rounded-lg border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    placeholder={editing ? undefined : "Ex: Camiseta"}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Descrição
                  </label>
                  <textarea
                    value={formData.descricao}
                    onChange={handleChange("descricao")}
                    rows={4}
                    className="w-full rounded-lg border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
                    placeholder={
                      editing ? undefined : "Ex: Camiseta preta básica"
                    }
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-foreground mb-2">
                    URL da imagem
                  </label>
                  <input
                    type="text"
                    value={formData.image_url}
                    onChange={handleChange("image_url")}
                    className="w-full rounded-lg border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    placeholder={editing ? undefined : "https://..."}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Valor
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.valor}
                    onChange={handleChange("valor")}
                    className="w-full rounded-lg border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    placeholder={editing ? undefined : "59.90"}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Desconto (%)
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    max="100"
                    value={formData.desconto}
                    onChange={handleChange("desconto")}
                    className="w-full rounded-lg border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    placeholder={editing ? undefined : "10"}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Quantidade
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={formData.quantidade}
                    onChange={handleChange("quantidade")}
                    className="w-full rounded-lg border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    placeholder={editing ? undefined : "10"}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Cor
                  </label>
                  <input
                    type="text"
                    value={formData.cor}
                    onChange={handleChange("cor")}
                    className="w-full rounded-lg border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    placeholder={editing ? undefined : "preto"}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Tamanho
                  </label>
                  <input
                    type="text"
                    value={formData.tamanho}
                    onChange={handleChange("tamanho")}
                    className="w-full rounded-lg border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    placeholder={editing ? undefined : "M"}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    SKU
                  </label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={handleChange("sku")}
                    className="w-full rounded-lg border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    placeholder={editing ? undefined : "CAM-PRE-M"}
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-end pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/admin/produtos")}
                  className="gap-2"
                >
                  Cancelar
                </Button>

                <Button type="submit" className="gap-2">
                  <Save className="w-4 h-4" />
                  {editing ? "Salvar alterações" : "Salvar produto"}
                </Button>
              </div>
            </form>
          </Card>

          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                Prévia do produto
              </h2>

              <div className="space-y-4">
                <div className="aspect-square rounded-xl overflow-hidden border border-border bg-muted flex items-center justify-center">
                  {formData.image_url ? (
                    <img
                      src={formData.image_url}
                      alt={formData.nome || "Prévia do produto"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center text-muted-foreground">
                      <ImageIcon className="w-10 h-10 mx-auto mb-2" />
                      <span className="text-sm">Sem imagem</span>
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="text-xl font-bold text-foreground">
                    {formData.nome || "Nome do produto"}
                  </h3>
                  <p className="text-muted-foreground text-sm mt-1">
                    {formData.descricao || "Descrição do produto"}
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Valor final</span>
                  <span className="text-lg font-bold text-primary">
                    R$ {valorFinal.toFixed(2)}
                  </span>
                </div>

                {!editing && (
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Quantidade</span>
                    <span className="font-semibold text-foreground">
                      {formData.quantidade || "0"} un.
                    </span>
                  </div>
                )}
              </div>
            </Card>

            {!editing && (
              <Card className="p-6 border-dashed border-border">
                <h2 className="text-lg font-semibold text-foreground mb-2">
                  Pronto para o backend
                </h2>
                <p className="text-sm text-muted-foreground">
                  Quando o Mongo estiver integrado, este formulário pode enviar
                  um
                  <code className="mx-1 px-1.5 py-0.5 rounded bg-muted">
                    POST
                  </code>
                  com os mesmos nomes do documento do banco.
                </p>
              </Card>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
