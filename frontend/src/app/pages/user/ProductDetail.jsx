import { ProductImage } from "../../components/product/ProductImage";
import { useFeedback } from "../../components/ui/feedback";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Header } from "../../components/layout/Header";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { PromotionBadge } from "../../components/product/PromotionBadge";
import { ArrowLeft, Minus, Plus } from "lucide-react";
import { Footer } from "../../components/layout/Footer";
import { isAuthenticated } from "../../utils/auth";
import { currentUser as getCurrentUser } from "../../../data/user";
import {
  getBackendProductGroupById,
  getVariantSizes,
  getVariantColors,
  getClosestVariant,
} from "../../../data/products";
import { createReservation } from "../../../data/reservas";

const formatCurrency = (value) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(value || 0));

const getLocalDateInputValue = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function ProductDetail() {
  const { id } = useParams();
  return <ProductSelection key={id} id={id} />;
}

function ProductSelection({ id }) {
  const show = useFeedback();
  const navigate = useNavigate();

  const isLoggedIn = isAuthenticated();
  const currentUser = getCurrentUser();

  const { selectedProduct, variants } = useMemo(
    () => getBackendProductGroupById(id),
    [id],
  );

  const [selectedSize, setSelectedSize] = useState(variants[0]?.tamanho ?? "");
  const [selectedColor, setSelectedColor] = useState(variants[0]?.cor ?? "");
  const [quantity, setQuantity] = useState(1);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  const availableSizes = useMemo(() => getVariantSizes(variants), [variants]);
  const availableColors = useMemo(() => getVariantColors(variants), [variants]);

  const currentVariant = useMemo(() => {
    return getClosestVariant(variants, selectedSize, selectedColor);
  }, [variants, selectedSize, selectedColor]);

  const limitQuantity = (variant) => {
    if (variant && quantity > variant.quantidade) {
      setQuantity(variant.quantidade || 1);
    }
  };

  const handleSelectSize = (size) => {
    const nextVariant =
      variants.find(
        (variant) => variant.tamanho === size && variant.cor === selectedColor,
      ) ||
      variants.find((variant) => variant.tamanho === size) ||
      null;

    limitQuantity(nextVariant);
    setSelectedSize(size);
    if (nextVariant?.cor) {
      setSelectedColor(nextVariant.cor);
    }
  };

  const handleSelectColor = (color) => {
    const nextVariant =
      variants.find(
        (variant) => variant.cor === color && variant.tamanho === selectedSize,
      ) ||
      variants.find((variant) => variant.cor === color) ||
      null;

    limitQuantity(nextVariant);
    setSelectedColor(color);
    if (nextVariant?.tamanho) {
      setSelectedSize(nextVariant.tamanho);
    }
  };

  const handleQuantityChange = (delta) => {
    setQuantity((current) => {
      const next = current + delta;
      if (!currentVariant) return 1;
      return Math.max(1, Math.min(next, currentVariant.quantidade || 1));
    });
  };

  const handleReserve = async () => {
    if (!currentUser) {
      await show("Você precisa estar logado para agendar.", {
        title: "Confira os dados",
        info: true,
      });
      return;
    }

    if (!currentVariant) return;

    if (!selectedDate || !selectedTime) {
      await show("Selecione o dia e o horário do agendamento.", {
        title: "Confira os dados",
        info: true,
      });
      return;
    }

    const scheduledAt = new Date(`${selectedDate}T${selectedTime}:00`);

    if (Number.isNaN(scheduledAt.getTime())) {
      await show("Selecione um dia e horário válidos.", {
        title: "Confira os dados",
        info: true,
      });
      return;
    }

    const confirmed = await show(
      <div className="divide-y divide-border">
        <p className="pb-3 font-semibold text-foreground">
          {currentVariant.nome} · {currentVariant.cor} ·{" "}
          {currentVariant.tamanho}
        </p>
        <p className="py-3">
          Retirada em {scheduledAt.toLocaleDateString("pt-BR")} às{" "}
          {selectedTime}
        </p>
        <p className="pt-3 flex justify-between">
          {quantity} un.
          <strong className="text-foreground">
            {formatCurrency(
              quantity * (currentVariant.valor_final ?? currentVariant.valor),
            )}
          </strong>
        </p>
      </div>,
      { title: "Revise sua reserva", confirm: "Confirmar reserva" },
    );
    if (!confirmed) return;
    createReservation({
      userId: currentUser.id,
      productId: currentVariant._id,
      quantity,
      scheduledAt: scheduledAt.toISOString(),
    });

    await show("Confira os detalhes em Próximas retiradas, no seu perfil.", {
      title: "Reserva confirmada",
    });
    navigate("/perfil");
  };

  if (!selectedProduct || !currentVariant) {
    return (
      <div className="min-h-screen bg-background">
        <Header isLoggedIn={isLoggedIn} userName={currentUser?.nome ?? ""} />

        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Card className="p-8 text-center">
            <p className="text-muted-foreground mb-4">
              Produto não encontrado.
            </p>
            <Button onClick={() => navigate("/")}>Voltar para a home</Button>
          </Card>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-accent">
      <Header isLoggedIn={isLoggedIn} userName={currentUser?.nome ?? ""} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-muted-foreground hover:text-primary mb-6 transition-all duration-200 hover:translate-x-[-4px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <Card className="overflow-hidden lg:sticky lg:top-24">
            <div className="aspect-square bg-muted">
              <ProductImage
                src={currentVariant.image_url}
                alt={currentVariant.nome}
                className="w-full h-full object-cover"
              />
            </div>
          </Card>

          <div className="space-y-4 min-w-0">
            <div>
              <div className="flex items-center gap-3 mb-3">
                {currentVariant.desconto > 0 && (
                  <PromotionBadge discount={currentVariant.desconto} />
                )}
                <span className="text-sm text-muted-foreground">
                  SKU: {currentVariant.sku}
                </span>
              </div>

              <h1 className="text-4xl font-bold text-foreground mb-3">
                {currentVariant.nome}
              </h1>

              <p className="text-muted-foreground leading-relaxed">
                {currentVariant.descricao}
              </p>
            </div>

            <div className="flex items-end gap-3">
              <span className="text-3xl font-bold text-primary">
                {formatCurrency(currentVariant.valor_final)}
              </span>
              {currentVariant.desconto > 0 && (
                <span className="text-lg text-muted-foreground line-through">
                  {formatCurrency(currentVariant.valor)}
                </span>
              )}
            </div>

            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground">
                  Tamanho
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {availableSizes.map((size) => (
                  <button
                    key={size}
                    aria-pressed={selectedSize === size}
                    onClick={() => handleSelectSize(size)}
                    className={`choice px-4 py-2 rounded-full border transition-colors ${
                      selectedSize === size
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background text-foreground border-border hover:border-primary"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground">Cor</h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {availableColors.map((color) => (
                  <button
                    key={color}
                    aria-pressed={selectedColor === color}
                    onClick={() => handleSelectColor(color)}
                    className={`choice px-4 py-2 rounded-full border transition-colors capitalize ${
                      selectedColor === color
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background text-foreground border-border hover:border-primary"
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground">
                  Quantidade
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Diminuir quantidade"
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                >
                  <Minus className="w-4 h-4" />
                </Button>

                <output className="w-10 text-center font-semibold">
                  {quantity}
                </output>

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Aumentar quantidade"
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= (currentVariant.quantidade || 1)}
                >
                  <Plus className="w-4 h-4" />
                </Button>

                <span className="text-sm text-muted-foreground">
                  {currentVariant.quantidade} em estoque
                </span>
              </div>
            </Card>

            <Card className="p-5">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-foreground mb-1">
                  Agendamento
                </h2>
                <p className="text-sm text-muted-foreground">
                  Selecione o dia e o horário para retirar o produto.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <Input
                  label="Dia do agendamento"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={getLocalDateInputValue()}
                />

                <Input
                  label="Horário do agendamento"
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                />
              </div>
            </Card>

            <Button
              className="w-full"
              size="lg"
              onClick={handleReserve}
              disabled={
                !selectedDate || !selectedTime || !currentVariant.quantidade
              }
            >
              Revisar reserva
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
