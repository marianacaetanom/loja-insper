import ProductEditor from "./ProductEditor";
import { useNavigate, useParams } from "react-router-dom";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Footer } from "../../components/layout/Footer";
import { HeaderAdmin } from "../../components/layout/HeaderAdmin";
import { Package } from "lucide-react";
import { getBackendProductById } from "../../../data/products";

export default function EditarProduto() {
  const navigate = useNavigate();
  const { id } = useParams();

  const product = getBackendProductById(id);
  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <HeaderAdmin userName="Admin" />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Card className="p-8 text-center">
            <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h1 className="text-2xl font-bold text-foreground mb-2">
              Produto não encontrado
            </h1>
            <p className="text-muted-foreground mb-6">
              Não foi possível localizar o produto para edição.
            </p>
            <Button onClick={() => navigate("/admin/produtos")}>
              Voltar para produtos
            </Button>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return <ProductEditor key={id} product={product} />;
}
