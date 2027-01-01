import { ProductImage } from "../../components/product/ProductImage";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ReactSlick from "react-slick";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { PromotionBadge } from "./PromotionBadge";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const Slider = ReactSlick.default ?? ReactSlick;

const lightCarouselThemes = [
  { bg: "#9DE2CA", fg: "#0E171D" },
  { bg: "#FFE39A", fg: "#0E171D" },
  { bg: "#20364D", fg: "#FFFFFF" },
];

const darkCarouselThemes = [
  { bg: "#173C36", fg: "#EDEDED" },
  { bg: "#483A20", fg: "#EDEDED" },
  { bg: "#172B42", fg: "#FFFFFF" },
];

export const ProductCarousel = ({ products }) => {
  const navigate = useNavigate();
  const sliderRef = useRef(null);

  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });

  useEffect(() => {
    if (typeof document === "undefined") return;

    const root = document.documentElement;

    const observer = new MutationObserver(() => {
      setIsDarkMode(root.classList.contains("dark"));
    });

    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  const carouselThemes = isDarkMode ? darkCarouselThemes : lightCarouselThemes;

  const getSlideTheme = (index) =>
    carouselThemes[index % carouselThemes.length];

  const [active, setActive] = useState(0);
  const settings = {
    infinite: products.length > 1,
    speed: 500,
    autoplay: products.length > 1,
    autoplaySpeed: 5000,
    arrows: false,
    afterChange: setActive,
  };

  return (
    <div className="relative group">
      <Slider ref={sliderRef} {...settings}>
        {products.map((product, index) => {
          const theme = getSlideTheme(index);
          const descriptionColor = theme.fg;

          return (
            <div key={product.id}>
              <Card
                className="overflow-hidden relative transition-colors duration-300"
                style={{
                  backgroundColor: theme.bg,
                  color: theme.fg,
                  "--foreground": theme.fg,
                  "--offer-accent": isDarkMode || theme.fg === "#FFFFFF" ? "#FFACAB" : "#A51325",
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
                <div className="grid items-center md:grid-cols-2 gap-6 p-6 md:p-8 relative z-10">
                  <div className="flex flex-col justify-center order-2 md:order-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-[color:var(--offer-accent)] font-semibold text-sm md:text-base">
                        DESTAQUE
                      </span>
                      {product.discount && product.discount > 0 && (
                        <PromotionBadge discount={product.discount} size="md" />
                      )}
                    </div>

                    <h1 className="text-2xl md:text-4xl font-bold text-foreground mb-3 md:mb-4">
                      {product.name}
                    </h1>

                    <p
                      className="text-sm md:text-base mb-4 md:mb-6"
                      style={{ color: descriptionColor }}
                    >
                      {product.description}
                    </p>

                    <div className="flex items-baseline gap-2 md:gap-3 mb-4 md:mb-6">
                      {product.originalPrice &&
                      product.originalPrice > product.price ? (
                        <>
                          <span className="text-base md:text-lg opacity-75 line-through">
                            R$ {product.originalPrice.toFixed(2)}
                          </span>
                          <span className="text-3xl md:text-4xl font-bold text-[color:var(--offer-accent)]">
                            R$ {product.price.toFixed(2)}
                          </span>
                        </>
                      ) : (
                        <span className="text-3xl md:text-4xl font-bold text-[color:var(--offer-accent)]">
                          R$ {product.price.toFixed(2)}
                        </span>
                      )}
                    </div>

                    <Button
                      className="w-full md:w-fit"
                      onClick={() => navigate(`/produto/${product.id}`)}
                    >
                      Ver Produto
                    </Button>
                  </div>

                  <div className="rounded-lg overflow-hidden relative group/image order-1 md:order-2 h-52 md:h-80">
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover/image:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-foreground/10 to-transparent opacity-0 group-hover/image:opacity-100 transition-opacity duration-500" />
                  </div>
                </div>
              </Card>
            </div>
          );
        })}
      </Slider>

      {products.length > 1 && (
        <div className="carousel-controls">
          <button
            className="carousel-arrow"
            aria-label="Oferta anterior"
            onClick={() => sliderRef.current?.slickPrev()}
          >
            <ChevronLeft size={19} />
          </button>
          <div className="flex gap-1">
            {products.map((item, index) => (
              <button
                key={item.id}
                className="carousel-dot"
                aria-label={`Ver oferta de ${item.name}`}
                aria-current={index === active}
                onClick={() => sliderRef.current?.slickGoTo(index)}
              />
            ))}
          </div>
          <button
            className="carousel-arrow"
            aria-label="Próxima oferta"
            onClick={() => sliderRef.current?.slickNext()}
          >
            <ChevronRight size={19} />
          </button>
        </div>
      )}
    </div>
  );
};
