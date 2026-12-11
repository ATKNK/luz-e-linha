export const CATEGORIES = ["Cima", "Baixo", "Calçado", "Extras"] as const;
export type Category = (typeof CATEGORIES)[number];
export type Item = {
  id: string;
  nome: string;
  categoria: Category;
  vibe: string;
  basico: boolean;
  urlImagem: string;
};
export type Favorite = {
  id: string;
  cima?: Item | undefined;
  baixo?: Item | undefined;
  calcado?: Item | undefined;
  extra?: Item | undefined;
};
export type Selection = Record<Category, number>;

export function favoriteSelection(favorite: Favorite, stock: Record<Category, Item[]>): Selection {
  return {
    Cima: stock.Cima.findIndex((item) => item.id === favorite.cima?.id),
    Baixo: stock.Baixo.findIndex((item) => item.id === favorite.baixo?.id),
    Calçado: stock.Calçado.findIndex((item) => item.id === favorite.calcado?.id),
    Extras: stock.Extras.findIndex((item) => item.id === favorite.extra?.id),
  };
}

export function changePiece(selection: Selection, category: Category, index: number): Selection {
  return { ...selection, [category]: index };
}
