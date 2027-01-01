export function initialProductForm(product = {}) {
  return {
    nome: product.nome || "",
    descricao: product.descricao || "",
    valor: String(product.valor ?? ""),
    desconto: String(product.desconto ?? 0),
    quantidade: String(product.quantidade ?? ""),
    cor: product.cor || "",
    tamanho: product.tamanho || "",
    sku: product.sku || "",
    image_url: product.image_url || "",
  };
}

export function finalPrice(form) {
  const price = Number(form.valor) || 0;
  const discount = Number(form.desconto) || 0;
  return price - price * (discount / 100);
}

export function productPayload(form, id) {
  return {
    ...(id ? { _id: id } : {}),
    ...form,
    valor: Number(form.valor),
    desconto: Number(form.desconto),
    quantidade: Number(form.quantidade),
    valor_final: finalPrice(form),
  };
}
