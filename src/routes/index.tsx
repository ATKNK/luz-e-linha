import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Plus,
  Shirt,
  Sparkles,
  LayoutGrid,
  Trash2,
  Check,
  ArrowUpRight,
  ImagePlus,
  LoaderCircle,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CATEGORIES as CATS,
  changePiece,
  favoriteSelection,
  type Category as Cat,
  type Item,
  type Favorite as Fav,
  type Selection,
} from "@/lib/closet";
import { prepareGarmentPhoto } from "@/lib/garment-photo";
import logo from "@/assets/logo.png";
import doodles from "@/assets/doodles.png";
import topImg from "@/assets/item-top.jpg";
import bottomImg from "@/assets/item-bottom.jpg";
import shoeImg from "@/assets/item-shoe.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Match Closet — seu estilo, combinado em um toque" },
      {
        name: "description",
        content:
          "Monte combinações com suas roupas e acessórios, organize seu armário e reutilize seus looks favoritos no Match Closet.",
      },
      { property: "og:title", content: "Match Closet — seu estilo, combinado em um toque" },
      {
        property: "og:description",
        content:
          "Suas roupas, seus acessórios, sua personalidade. Monte e salve combinações no Match Closet.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: App,
});

const SLOGAN = "Seu estilo, combinado em um toque.";
const SEED: Item[] = [
  {
    id: "s1",
    nome: "Regata Canelada Rosa",
    categoria: "Cima",
    vibe: "Rápido",
    basico: true,
    urlImagem: topImg,
  },
  {
    id: "s2",
    nome: "Jeans Pantalona",
    categoria: "Baixo",
    vibe: "Rápido",
    basico: true,
    urlImagem: bottomImg,
  },
  {
    id: "s3",
    nome: "Tênis Branco & Menta",
    categoria: "Calçado",
    vibe: "Conforto",
    basico: true,
    urlImagem: shoeImg,
  },
];
const catStyle: Record<Cat, { label: string; card: string; tag: string }> = {
  Cima: { label: "Parte de cima", card: "bg-blush", tag: "text-blush-foreground" },
  Baixo: { label: "Parte de baixo", card: "bg-sky", tag: "text-sky-foreground" },
  Calçado: { label: "Calçado", card: "bg-mint", tag: "text-mint-foreground" },
  Extras: { label: "Joias & acessórios", card: "bg-butter", tag: "text-butter-foreground" },
};

type Tab = "look" | "armario" | "favs" | "novo";
function Doodle({ col, row, className = "" }: { col: number; row: number; className?: string }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none bg-no-repeat ${className}`}
      style={{
        backgroundImage: `url(${doodles})`,
        backgroundSize: "400% 300%",
        backgroundPosition: `${(col / 3) * 100}% ${(row / 2) * 100}%`,
      }}
    />
  );
}
function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setValue(JSON.parse(raw));
    } catch {
      /* Keep the initial wardrobe if saved data is unreadable. */
    }
    setReady(true);
  }, [key]);
  useEffect(() => {
    if (ready) localStorage.setItem(key, JSON.stringify(value));
  }, [key, value, ready]);
  return [value, setValue] as const;
}

function App() {
  const [items, setItems] = useStored<Item[]>("mc-items", SEED);
  const [favs, setFavs] = useStored<Fav[]>("mc-favs", []);
  const [tab, setTab] = useState<Tab>("look");
  const [idx, setIdx] = useState<Selection>({ Cima: 0, Baixo: 0, Calçado: 0, Extras: 0 });
  const [done, setDone] = useState(false);
  const [toast, setToast] = useState("");
  const stock = useMemo(() => {
    const grouped: Record<Cat, Item[]> = { Cima: [], Baixo: [], Calçado: [], Extras: [] };
    items.forEach((item) => grouped[item.categoria]?.push(item));
    return grouped;
  }, [items]);
  const current = (category: Cat) => {
    const list = stock[category];
    return list.length && idx[category] >= 0 ? list[idx[category] % list.length] : undefined;
  };
  const chosen = CATS.map(current).filter((item): item is Item => Boolean(item));
  const flash = (message: string) => {
    setToast(message);
  };
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(timer);
  }, [toast]);
  const navigate = (next: Tab) => {
    setTab(next);
    setDone(false);
  };
  const saveFavorite = () => {
    setFavs([
      {
        id: crypto.randomUUID(),
        cima: current("Cima"),
        baixo: current("Baixo"),
        calcado: current("Calçado"),
        extra: current("Extras"),
      },
      ...favs,
    ]);
    flash("Look salvo nos favoritos!");
  };
  const openFavorite = (favorite: Fav) => {
    setIdx(favoriteSelection(favorite, stock));
    navigate("look");
    const saved = [favorite.cima, favorite.baixo, favorite.calcado, favorite.extra].filter(
      (item): item is Item => Boolean(item),
    );
    if (saved.some((item) => !items.some((entry) => entry.id === item.id)))
      flash("Uma peça deste look não está mais no armário.");
    else flash("Seu look favorito está aberto.");
  };
  return (
    <Shell>
      <header className="glass relative z-20 flex items-center justify-between gap-3 border-x-0 border-t-0 px-5 py-5 md:px-10 md:py-6">
        <div className="min-w-0">
          <img src={logo} alt="Match Closet" className="h-auto w-[205px] max-w-full md:w-[260px]" />
          <p className="mt-1 text-xs font-semibold text-muted-foreground md:text-sm">{SLOGAN}</p>
        </div>
        <span className="shrink-0 rounded-full bg-secondary px-3 py-2 text-xs font-bold text-secondary-foreground">
          {items.length} peças
        </span>
      </header>
      <main className="relative z-10 flex-1 px-5 pb-28 pt-7 md:px-10 md:pb-32 md:pt-9">
        {tab === "look" && !done && (
          <section>
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <p className="mb-1 text-xs font-bold text-primary">SEU ESTILO, HOJE</p>
                <h1 className="font-display text-2xl font-bold md:text-3xl">Vamos combinar?</h1>
              </div>
              <Doodle col={1} row={0} className="h-16 w-20 shrink-0" />
            </div>
            <div className="grid gap-8 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-10">
              <div className="flex flex-col gap-3">
                {CATS.map((category) => {
                  const item = current(category),
                    style = catStyle[category];
                  const count = stock[category].length;
                  const cycle = (direction: number) => {
                    if (!count) return;
                    const next =
                      idx[category] < 0 ? 0 : (idx[category] + direction + count) % count;
                    setIdx((selection) => changePiece(selection, category, next));
                  };
                  return (
                    <div
                      key={category}
                      className={`flex items-center gap-2 rounded-2xl p-3 md:gap-3 ${style.card}`}
                    >
                      <RoundBtn
                        label={`Peça anterior: ${style.label}`}
                        disabled={!count || (count < 2 && idx[category] >= 0)}
                        onClick={() => cycle(-1)}
                      >
                        <ChevronLeft />
                      </RoundBtn>
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        {item ? (
                          <img
                            src={item.urlImagem}
                            alt={item.nome}
                            className="h-24 w-24 shrink-0 rounded-xl bg-card object-contain p-1 md:h-28 md:w-28"
                          />
                        ) : (
                          <div className="grid h-24 w-24 shrink-0 place-items-center rounded-xl bg-card/60 text-muted-foreground md:h-28 md:w-28">
                            <Shirt size={30} />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className={`text-[10px] font-bold uppercase ${style.tag}`}>
                            {style.label}
                          </p>
                          <p className="mt-1 break-words font-display text-xs font-semibold leading-relaxed sm:text-sm">
                            {item?.nome ?? "Sem peças"}
                          </p>
                          {item ? (
                            <p className="mt-2 text-[11px] text-muted-foreground">
                              {(idx[category] % count) + 1} de {count}
                            </p>
                          ) : (
                            <Button
                              variant="link"
                              size="sm"
                              className="mt-1 h-auto whitespace-normal p-0 text-xs"
                              onClick={() => navigate("novo")}
                            >
                              <Plus /> Adicionar
                            </Button>
                          )}
                        </div>
                      </div>
                      <RoundBtn
                        label={`Próxima peça: ${style.label}`}
                        disabled={!count || (count < 2 && idx[category] >= 0)}
                        onClick={() => cycle(1)}
                      >
                        <ChevronRight />
                      </RoundBtn>
                    </div>
                  );
                })}
              </div>
              <div className="md:sticky md:top-6 md:self-start">
                <div className="hidden md:block">
                  <h2 className="mb-4 font-display text-lg font-semibold">Seu look</h2>
                  <OutfitPreview items={chosen} />
                </div>
                <div className="flex flex-col gap-3 md:mt-5">
                  <Button
                    disabled={!chosen.length}
                    size="lg"
                    onClick={() => setDone(true)}
                    className="h-12 rounded-xl font-display font-bold"
                  >
                    <Sparkles /> Tô pronta!
                  </Button>
                  <Button
                    disabled={!chosen.length}
                    variant="outline"
                    onClick={saveFavorite}
                    className="h-12 rounded-xl bg-card font-bold"
                  >
                    <Heart /> Favoritar
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )}
        {tab === "look" && done && (
          <section className="mx-auto max-w-xl text-center">
            <Doodle col={3} row={0} className="mx-auto h-24 w-24 animate-floaty" />
            <h1 className="mt-2 font-display text-3xl font-bold">Look selecionado!</h1>
            <p className="mb-6 mt-2 text-sm text-muted-foreground">
              Você está pronta e radiante. Aproveite o dia!
            </p>
            <OutfitPreview items={chosen} />
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button variant="outline" className="h-12 rounded-xl" onClick={() => setDone(false)}>
                <ArrowLeft /> Ajustar look
              </Button>
              <Button className="h-12 rounded-xl" onClick={saveFavorite}>
                <Heart /> Salvar favorito
              </Button>
            </div>
          </section>
        )}
        {tab === "armario" && (
          <Closet
            items={items}
            onAdd={() => navigate("novo")}
            onDelete={(id) => setItems(items.filter((item) => item.id !== id))}
          />
        )}
        {tab === "favs" && (
          <section>
            <Title doodle={[2, 2]}>Looks favoritos</Title>
            {!favs.length ? (
              <Empty doodle={[2, 0]} text="Nenhum look salvo ainda." />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {favs.map((favorite, index) => {
                  const pieces = [
                    favorite.cima,
                    favorite.baixo,
                    favorite.calcado,
                    favorite.extra,
                  ].filter((item): item is Item => Boolean(item));
                  return (
                    <article
                      key={favorite.id}
                      className="overflow-hidden rounded-2xl border border-border bg-card"
                    >
                      <div className="flex items-center justify-between px-4 pt-3">
                        <h2 className="font-display text-sm font-semibold">
                          Look {favs.length - index}
                        </h2>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Excluir look ${favs.length - index}`}
                          title="Excluir favorito"
                          onClick={() => setFavs(favs.filter((entry) => entry.id !== favorite.id))}
                          className="text-muted-foreground"
                        >
                          <Trash2 />
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        aria-label={`Abrir look ${favs.length - index}`}
                        onClick={() => openFavorite(favorite)}
                        className="grid h-auto w-full grid-cols-2 gap-2 rounded-none p-4 hover:bg-muted/50"
                      >
                        {pieces.map((item) => (
                          <img
                            key={item.id}
                            src={item.urlImagem}
                            alt={item.nome}
                            className="aspect-square w-full rounded-lg bg-muted/50 object-contain p-2"
                          />
                        ))}
                      </Button>
                      <div className="px-4 pb-4">
                        <Button
                          variant="outline"
                          className="w-full rounded-lg"
                          onClick={() => openFavorite(favorite)}
                        >
                          Usar este look <ArrowUpRight />
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
        {tab === "novo" && (
          <NewItem
            onSave={(item) => {
              setItems([...items, item]);
              flash("Peça salva no armário!");
              navigate("armario");
            }}
          />
        )}
      </main>
      {toast && (
        <div
          role="status"
          className="glass fixed bottom-24 left-1/2 z-40 flex w-max max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold shadow-soft"
        >
          <Check className="shrink-0 text-primary" size={16} />
          {toast}
        </div>
      )}
      <nav
        aria-label="Navegação principal"
        className="glass fixed bottom-4 left-1/2 z-30 flex w-[calc(100%-2rem)] max-w-[480px] -translate-x-1/2 gap-1 rounded-2xl p-2 shadow-soft"
      >
        {(
          [
            ["look", "Look", Sparkles],
            ["armario", "Armário", LayoutGrid],
            ["favs", "Favs", Heart],
            ["novo", "Novo", Plus],
          ] as const
        ).map(([key, label, Icon]) => (
          <Button
            variant="ghost"
            key={key}
            aria-current={tab === key ? "page" : undefined}
            onClick={() => navigate(key)}
            className={`h-14 min-w-0 flex-1 flex-col gap-1 rounded-xl px-1 text-[11px] font-bold ${tab === key ? "bg-sky text-sky-foreground hover:bg-sky" : "text-muted-foreground"}`}
          >
            <Icon />
            {label}
          </Button>
        ))}
      </nav>
    </Shell>
  );
}
function OutfitPreview({ items }: { items: Item[] }) {
  return (
    <div className="grid grid-cols-2 gap-3" aria-label="Combinação selecionada">
      {items.map((item) => (
        <div
          key={item.id}
          className={`relative grid aspect-square place-items-center rounded-xl p-3 ${catStyle[item.categoria].card}`}
        >
          <img src={item.urlImagem} alt={item.nome} className="h-full w-full object-contain" />
        </div>
      ))}
    </div>
  );
}
function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="bg-app min-h-screen font-sans text-foreground">
      <div className="relative mx-auto flex min-h-screen w-full max-w-[1100px] flex-col">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <Doodle
            col={0}
            row={0}
            className="absolute -left-14 top-64 h-24 w-28 -rotate-12 opacity-75"
          />
          <Doodle
            col={2}
            row={0}
            className="absolute -right-9 top-[42%] h-28 w-28 rotate-6 opacity-70 md:right-0"
          />
          <Doodle col={2} row={2} className="absolute -right-6 top-[66%] h-16 w-16 opacity-80" />
          <Doodle
            col={1}
            row={2}
            className="absolute -left-8 top-[72%] h-24 w-20 -rotate-6 opacity-75"
          />
          <Doodle
            col={0}
            row={1}
            className="absolute -right-9 bottom-20 h-24 w-32 rotate-12 opacity-70"
          />
        </div>
        {children}
      </div>
    </div>
  );
}
function RoundBtn({
  children,
  onClick,
  label,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  label: string;
  disabled: boolean;
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      disabled={disabled}
      aria-label={label}
      title={label}
      onClick={onClick}
      className="h-8 w-8 shrink-0 rounded-full bg-card/75 hover:bg-card"
    >
      {children}
    </Button>
  );
}
function Title({ children, doodle }: { children: ReactNode; doodle: [number, number] }) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <Doodle col={doodle[0]} row={doodle[1]} className="h-12 w-12 shrink-0" />
      <h1 className="font-display text-2xl font-bold md:text-3xl">{children}</h1>
    </div>
  );
}
function Empty({ text, doodle }: { text: string; doodle: [number, number] }) {
  return (
    <div className="flex flex-col items-center py-12 text-center">
      <Doodle col={doodle[0]} row={doodle[1]} className="h-28 w-28 animate-floaty" />
      <p className="mt-3 text-sm font-semibold text-muted-foreground">{text}</p>
    </div>
  );
}
function Closet({
  items,
  onDelete,
  onAdd,
}: {
  items: Item[];
  onDelete: (id: string) => void;
  onAdd: () => void;
}) {
  const [filter, setFilter] = useState<"Todas" | Cat>("Todas");
  const list = filter === "Todas" ? items : items.filter((item) => item.categoria === filter);
  return (
    <section>
      <div className="flex items-start justify-between gap-2">
        <Title doodle={[0, 0]}>Meu armário</Title>
        <Button
          variant="outline"
          size="icon"
          aria-label="Adicionar peça"
          title="Adicionar peça"
          onClick={onAdd}
          className="mt-1 shrink-0 rounded-full"
        >
          <Plus />
        </Button>
      </div>
      <div className="mb-5 flex gap-2 overflow-x-auto pb-2">
        {(["Todas", ...CATS] as const).map((category) => (
          <Button
            key={category}
            variant="ghost"
            size="sm"
            aria-pressed={filter === category}
            onClick={() => setFilter(category)}
            className={`shrink-0 rounded-full px-4 font-bold ${filter === category ? "bg-sky text-sky-foreground hover:bg-sky" : "bg-card text-muted-foreground"}`}
          >
            {category}
          </Button>
        ))}
      </div>
      {!list.length ? (
        <Empty doodle={[2, 1]} text="Nenhuma peça nesta categoria." />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {list.map((item) => (
            <article
              key={item.id}
              className="relative overflow-hidden rounded-2xl border border-border bg-card p-3"
            >
              <img
                src={item.urlImagem}
                alt={item.nome}
                loading="lazy"
                className={`aspect-square w-full rounded-xl object-contain p-2 ${catStyle[item.categoria].card}`}
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(item.id)}
                aria-label={`Excluir ${item.nome}`}
                title="Excluir peça"
                className="glass absolute right-4 top-4 h-8 w-8 rounded-full"
              >
                <Trash2 />
              </Button>
              <p className="mt-3 break-words font-display text-xs font-semibold leading-relaxed">
                {item.nome}
              </p>
              <p className={`mt-1 text-[10px] font-bold uppercase ${catStyle[item.categoria].tag}`}>
                {catStyle[item.categoria].label}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
function NewItem({ onSave }: { onSave: (item: Item) => void }) {
  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState<Cat>("Cima");
  const [vibe, setVibe] = useState("Trabalho");
  const [basico, setBasico] = useState(true);
  const [foto, setFoto] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const field =
    "w-full rounded-xl border border-input bg-card px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary";
  return (
    <section className="mx-auto max-w-[850px]">
      <Title doodle={[1, 1]}>Nova peça</Title>
      <form
        className="grid gap-6 md:grid-cols-2 md:gap-10"
        onSubmit={(event) => {
          event.preventDefault();
          if (!foto || busy || !nome.trim()) return;
          onSave({
            id: crypto.randomUUID(),
            nome: nome.trim(),
            categoria,
            vibe,
            basico,
            urlImagem: foto,
          });
        }}
      >
        <div className="flex flex-col gap-4">
          <label className="relative flex aspect-square cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border-2 border-dashed border-border bg-card/70 p-5">
            {busy ? (
              <>
                <LoaderCircle className="animate-spin text-primary" size={32} />
                <span className="text-center text-sm font-semibold text-muted-foreground">
                  Removendo o fundo da peça…
                </span>
              </>
            ) : foto ? (
              <>
                <img
                  src={foto}
                  alt="Prévia da peça sem fundo"
                  className="h-full w-full object-contain"
                />
                <span className="glass absolute bottom-4 rounded-full px-4 py-2 text-xs font-bold">
                  Trocar foto
                </span>
              </>
            ) : (
              <>
                <Doodle col={2} row={1} className="h-28 w-28" />
                <span className="flex items-center gap-2 text-sm font-bold text-primary">
                  <ImagePlus size={18} /> Adicionar foto
                </span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              aria-label="Foto da peça"
              disabled={busy}
              className="sr-only"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setBusy(true);
                setError("");
                setFoto("");
                try {
                  setFoto(await prepareGarmentPhoto(file));
                } catch {
                  setError("Não foi possível remover o fundo. Tente novamente com outra foto.");
                } finally {
                  setBusy(false);
                }
                event.target.value = "";
              }}
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-5">
          <label>
            <span className="mb-2 block text-xs font-bold text-muted-foreground">Nome da peça</span>
            <input
              required
              value={nome}
              onChange={(event) => setNome(event.target.value)}
              placeholder="Ex: Regata canelada"
              className={field}
            />
          </label>
          <fieldset>
            <legend className="mb-2 text-xs font-bold text-muted-foreground">Categoria</legend>
            <div className="grid grid-cols-4 gap-2">
              {CATS.map((category) => (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-pressed={categoria === category}
                  key={category}
                  onClick={() => setCategoria(category)}
                  className={`h-10 rounded-xl px-1 text-xs font-bold ${categoria === category ? `${catStyle[category].card} ${catStyle[category].tag} ring-1 ring-current` : "bg-muted text-muted-foreground"}`}
                >
                  {category}
                </Button>
              ))}
            </div>
          </fieldset>
          <label>
            <span className="mb-2 block text-xs font-bold text-muted-foreground">
              Vibe / estilo
            </span>
            <select
              value={vibe}
              onChange={(event) => setVibe(event.target.value)}
              className={field}
            >
              <option value="Trabalho">Trabalho</option>
              <option value="Rápido">Dia a dia</option>
              <option value="Conforto">Conforto</option>
            </select>
          </label>
          <label className="flex items-center justify-between gap-3 rounded-xl bg-muted p-4 text-sm font-semibold">
            É peça básica?
            <input
              type="checkbox"
              checked={basico}
              onChange={(event) => setBasico(event.target.checked)}
              className="h-5 w-5 accent-primary"
            />
          </label>
          <Button
            type="submit"
            disabled={!foto || busy}
            className="h-12 rounded-xl font-display font-bold"
          >
            <Check /> Salvar peça
          </Button>
        </div>
      </form>
    </section>
  );
}
