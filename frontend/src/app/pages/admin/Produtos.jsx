import { ProductImage } from "../../components/product/ProductImage";
import { useNavigate } from "react-router-dom";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Footer } from "../../components/layout/Footer";
import { HeaderAdmin } from "../../components/layout/HeaderAdmin";
import { Package, Plus, Edit } from "lucide-react";
import { getUniqueBackendProductsByName } from "../../../data/products";

const formatCurrency = (value) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("pt-BR") : "—";

export default function Produtos() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-accent">
      <HeaderAdmin userName="Admin" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16">
        <div className="flex flex-wrap gap-4 items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Package className="w-8 h-8 text-primary" />
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
                Produtos
              </h1>
            </div>
            <p className="text-muted-foreground">
              Gerencie o catálogo completo de produtos
            </p>
          </div>

          <Button
            className="gap-2"
            onClick={() => navigate("/admin/produtos/cadastrar")}
          >
            <Plus className="w-4 h-4" />
            Novo Produto
          </Button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {getUniqueBackendProductsByName().map((product) => (
            <Card
              key={product._id}
              className="min-w-0 overflow-hidden flex flex-col"
            >
              <div className="relative">
                <ProductImage
                  src={product.image_url}
                  alt={product.nome}
                  className="aspect-[16/9] w-full object-cover"
                />
                {product.desconto > 0 && (
                  <span className="absolute top-3 right-3 rounded-full bg-white text-red-700 px-3 py-1 text-sm font-semibold">
                    −{product.desconto}%
                  </span>
                )}
              </div>
              <div className="p-5 flex flex-col flex-1">
                <h2 className="font-bold text-lg">{product.nome}</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {product.sku} · {product.cor} · {product.tamanho}
                </p>
                <div className="mt-5 flex items-center justify-between flex-wrap gap-2">
                  <strong className="text-lg">
                    {formatCurrency(product.valor_final ?? product.valor)}
                  </strong>
                  {product.desconto > 0 && (
                    <s className="text-muted-foreground text-sm">
                      {formatCurrency(product.valor)}
                    </s>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 justify-between text-xs mt-3 mb-5">
                  <span className="font-semibold">
                    {product.quantidade} em estoque
                  </span>
                  <span className="text-muted-foreground">
                    Criado em {formatDate(product.created_at)}
                  </span>
                </div>
                <Button
                  className="w-full mt-auto"
                  onClick={() =>
                    navigate(`/admin/produtos/editar/${product._id}`)
                  }
                >
                  <Edit size={16} />
                  Editar produto
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
