import { type FormEvent, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Minus,
  Package,
  Pencil,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import {
  PRODUCT_CATEGORY_LABELS,
  type BarberProduct,
  type ProductCategory,
} from '../../data/barberHqStore';

interface BarberInventoryPanelProps {
  branchName: string;
  products: BarberProduct[];
  bcvRate: number;
  onSaveProduct: (product: BarberProduct) => void;
  onAdjustStock: (productId: string, delta: number) => void;
  onDeleteProduct: (productId: string) => void;
  onSellProductInPos: (product: BarberProduct) => void;
}

const CATEGORIES: Array<'all' | ProductCategory> = [
  'all',
  'cuidado_capilar',
  'refrescos',
  'chucherias',
  'accesorios',
];

export function BarberInventoryPanel({
  branchName,
  products,
  bcvRate,
  onSaveProduct,
  onAdjustStock,
  onDeleteProduct,
  onSellProductInPos,
}: BarberInventoryPanelProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | ProductCategory>('all');
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('cuidado_capilar');
  const [priceUsd, setPriceUsd] = useState('8');
  const [costUsd, setCostUsd] = useState('4');
  const [stock, setStock] = useState('10');
  const [minStock, setMinStock] = useState('3');

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = categoryFilter === 'all' || p.category === categoryFilter;
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        PRODUCT_CATEGORY_LABELS[p.category].toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, products, query]);

  const summary = useMemo(() => {
    const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);
    const retailValueUsd =
      Math.round(products.reduce((sum, p) => sum + p.stock * p.priceUsd, 0) * 100) / 100;
    const lowStockCount = products.filter((p) => p.stock <= p.minStock).length;
    return {
      skuCount: products.length,
      totalUnits,
      retailValueUsd,
      lowStockCount,
    };
  }, [products]);

  const openCreateForm = () => {
    setEditingId(null);
    setName('');
    setCategory('cuidado_capilar');
    setPriceUsd('8');
    setCostUsd('4');
    setStock('12');
    setMinStock('4');
    setShowForm(true);
  };

  const openEditForm = (product: BarberProduct) => {
    setEditingId(product.id);
    setName(product.name);
    setCategory(product.category);
    setPriceUsd(String(product.priceUsd));
    setCostUsd(String(product.costUsd));
    setStock(String(product.stock));
    setMinStock(String(product.minStock));
    setShowForm(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSaveProduct({
      id: editingId ?? `prd-${Date.now()}`,
      name: name.trim(),
      category,
      priceUsd: Math.max(0.5, Number(priceUsd) || 1),
      costUsd: Math.max(0, Number(costUsd) || 0),
      stock: Math.max(0, Math.round(Number(stock) || 0)),
      minStock: Math.max(0, Math.round(Number(minStock) || 2)),
    });
    setShowForm(false);
    setEditingId(null);
  };

  return (
    <section className="mx-auto max-w-6xl space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-white/10 dark:bg-[#141820]">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[10px] font-extrabold tracking-wider text-amber-800 uppercase dark:bg-amber-500/15 dark:text-amber-300">
            <Package className="h-3.5 w-3.5" />
            Inventario Retail & Barra · {branchName}
          </span>
          <h1 className="mt-1.5 font-display text-lg font-black text-slate-900 sm:text-xl dark:text-white">
            Productos Capilares, Refrescos y Chucherías
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cada venta registrada en Caja POS descuenta automáticamente el stock disponible.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#4F7CF7] px-4 py-2.5 text-xs font-black text-white shadow-sm hover:bg-[#3B68E8]"
        >
          <Plus className="h-4 w-4" />
          <span>Nuevo producto</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#141820]">
          <p className="text-[10px] font-extrabold text-slate-500 uppercase dark:text-slate-400">
            Productos (SKUs)
          </p>
          <p className="mt-1 font-display text-2xl font-black text-slate-900 dark:text-white">
            {summary.skuCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#141820]">
          <p className="text-[10px] font-extrabold text-slate-500 uppercase dark:text-slate-400">
            Unidades en Stock
          </p>
          <p className="mt-1 font-display text-2xl font-black text-[#4F7CF7]">
            {summary.totalUnits} uds
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/25 dark:bg-emerald-500/10">
          <p className="text-[10px] font-extrabold text-emerald-700 uppercase dark:text-emerald-300">
            Valor Venta Potencial
          </p>
          <p className="mt-1 font-display text-2xl font-black text-emerald-700 dark:text-emerald-300">
            ${summary.retailValueUsd.toFixed(2)}
          </p>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 dark:border-rose-500/25 dark:bg-rose-500/10">
          <p className="flex items-center gap-1 text-[10px] font-extrabold text-rose-700 uppercase dark:text-rose-300">
            <AlertTriangle className="h-3.5 w-3.5" />
            Stock Bajo
          </p>
          <p className="mt-1 font-display text-2xl font-black text-rose-700 dark:text-rose-300">
            {summary.lowStockCount} productos
          </p>
        </div>
      </div>

      {/* Add / Edit Product Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-blue-200 bg-blue-50/60 p-4 sm:p-5 dark:border-[#4F7CF7]/30 dark:bg-[#141820]"
        >
          <h2 className="font-display text-sm font-black text-slate-900 dark:text-white">
            {editingId ? 'Editar producto' : 'Agregar producto al inventario'}
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <label className="block text-xs sm:col-span-2">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                Nombre del producto *
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Cera Mate Reuzel / Pepsi Lata"
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              />
            </label>

            <label className="block text-xs">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                Categoría
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="prospector-input w-full rounded-xl px-3 py-2 text-xs font-bold"
              >
                {(Object.keys(PRODUCT_CATEGORY_LABELS) as ProductCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {PRODUCT_CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                Precio Venta $
              </span>
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={priceUsd}
                onChange={(e) => setPriceUsd(e.target.value)}
                className="prospector-input w-full rounded-xl px-3 py-2 font-mono text-xs font-bold"
              />
            </label>

            <label className="block text-xs">
              <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                Costo $
              </span>
              <input
                type="number"
                min={0}
                step={0.25}
                value={costUsd}
                onChange={(e) => setCostUsd(e.target.value)}
                className="prospector-input w-full rounded-xl px-3 py-2 font-mono text-xs font-bold"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block text-xs">
                <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                  Stock
                </span>
                <input
                  type="number"
                  min={0}
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="prospector-input w-full rounded-xl px-2.5 py-2 font-mono text-xs font-bold"
                />
              </label>
              <label className="block text-xs">
                <span className="mb-1 block font-bold text-slate-600 dark:text-slate-300">
                  Mínimo
                </span>
                <input
                  type="number"
                  min={0}
                  value={minStock}
                  onChange={(e) => setMinStock(e.target.value)}
                  className="prospector-input w-full rounded-xl px-2.5 py-2 font-mono text-xs font-bold"
                />
              </label>
            </div>
          </div>

          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="cursor-pointer rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 dark:border-white/15 dark:bg-white/5 dark:text-slate-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-full bg-[#4F7CF7] px-5 py-2 text-xs font-black text-white shadow-sm hover:bg-[#3B68E8]"
            >
              {editingId ? 'Guardar cambios' : 'Agregar al inventario'}
            </button>
          </div>
        </form>
      )}

      {/* Search + Category Pills */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-[#141820]">
        <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-extrabold transition-all ${
                categoryFilter === cat
                  ? 'bg-[#4F7CF7] text-white shadow-xs'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
              }`}
            >
              {cat === 'all' ? 'Todos' : PRODUCT_CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            aria-label="Buscar producto"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar pomada, refresco..."
            className="prospector-input w-full rounded-full py-1.5 pr-3 pl-8 text-xs font-bold"
          />
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.map((prod) => {
          const isOut = prod.stock <= 0;
          const isLow = prod.stock > 0 && prod.stock <= prod.minStock;
          const marginUsd = Math.round((prod.priceUsd - prod.costUsd) * 100) / 100;
          const priceBs = Math.round(prod.priceUsd * bcvRate * 100) / 100;

          return (
            <article
              key={prod.id}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#141820]"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-700 dark:bg-white/10 dark:text-slate-300">
                    {PRODUCT_CATEGORY_LABELS[prod.category]}
                  </span>
                  {isOut ? (
                    <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-black text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                      Agotado
                    </span>
                  ) : isLow ? (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-black text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                      Stock bajo ({prod.stock})
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-black text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                      Disponible: {prod.stock}
                    </span>
                  )}
                </div>

                <h3 className="mt-2.5 font-display text-sm font-black text-slate-900 dark:text-white">
                  {prod.name}
                </h3>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-mono text-lg font-black text-[#4F7CF7]">
                    ${prod.priceUsd.toFixed(2)}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {priceBs.toLocaleString('es-VE')} Bs · Margen +${marginUsd.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-white/10">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Restar stock de ${prod.name}`}
                    onClick={() => onAdjustStock(prod.id, -1)}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-white"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center font-mono text-xs font-black text-slate-900 dark:text-white">
                    {prod.stock}
                  </span>
                  <button
                    type="button"
                    aria-label={`Sumar stock de ${prod.name}`}
                    onClick={() => onAdjustStock(prod.id, 1)}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Editar ${prod.name}`}
                    onClick={() => openEditForm(prod)}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:border-[#4F7CF7] hover:text-[#4F7CF7] dark:border-white/15 dark:text-slate-300"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Eliminar ${prod.name}`}
                    onClick={() => onDeleteProduct(prod.id)}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-rose-500 hover:bg-rose-50 dark:border-white/15 dark:hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isOut}
                    onClick={() => onSellProductInPos(prod)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-black text-white ${
                      isOut
                        ? 'cursor-not-allowed bg-slate-300 text-slate-500'
                        : 'cursor-pointer bg-[#4F7CF7] hover:bg-[#3B68E8]'
                    }`}
                  >
                    <ShoppingCart className="h-3 w-3" />
                    <span>Vender</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
