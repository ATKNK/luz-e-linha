import { describe, expect, it } from "vitest";
import { changePiece, favoriteSelection, type Item } from "@/lib/closet";

const top: Item = {
  id: "top",
  nome: "Regata",
  categoria: "Cima",
  vibe: "Rápido",
  basico: true,
  urlImagem: "top.png",
};
const bottom: Item = { ...top, id: "bottom", categoria: "Baixo" };
const shoe: Item = { ...top, id: "shoe", categoria: "Calçado" };
const extra: Item = { ...top, id: "extra", categoria: "Extras" };
const stock = {
  Cima: [{ ...top, id: "other" }, top],
  Baixo: [bottom],
  Calçado: [shoe],
  Extras: [extra],
};

describe("Reutilizar looks favoritos", () => {
  it("abre as quatro peças exatas do favorito", () => {
    expect(
      favoriteSelection({ id: "fav", cima: top, baixo: bottom, calcado: shoe, extra }, stock),
    ).toEqual({ Cima: 1, Baixo: 0, Calçado: 0, Extras: 0 });
  });
  it("troca uma peça sem modificar as outras categorias", () => {
    expect(changePiece({ Cima: 1, Baixo: 2, Calçado: 3, Extras: 4 }, "Cima", 0)).toEqual({
      Cima: 0,
      Baixo: 2,
      Calçado: 3,
      Extras: 4,
    });
  });
  it("não substitui silenciosamente uma peça excluída do armário", () => {
    expect(favoriteSelection({ id: "fav", cima: { ...top, id: "deleted" } }, stock).Cima).toBe(-1);
  });
});
