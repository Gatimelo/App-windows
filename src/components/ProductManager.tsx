import { useState } from 'react';
import type { Product } from '../types';
import { CATEGORIES } from '../data/products';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';

interface Props {
  products: Product[];
  onAdd: (p: Omit<Product, 'id'>) => void;
  onUpdate: (p: Product) => void;
  onDelete: (id: string) => void;
}

const EMOJIS = ['☕', '🍵', '🥤', '💧', '🍊', '🥪', '🥗', '🥧', '🍟', '🥜', '🍫', '🥐', '🧁', '🌿', '🍕', '🍔', '🥩', '🍜', '🥘', '🍰'];

function ProductForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Product;
  onSave: (data: Omit<Product, 'id'>) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name || '');
  const [price, setPrice] = useState(initial?.price.toString() || '');
  const [category, setCategory] = useState(initial?.category || 'Autres');
  const [emoji, setEmoji] = useState(initial?.emoji || '🌿');
  const [stock, setStock] = useState(initial?.stock.toString() || '100');

  const valid = name.trim() && parseFloat(price) > 0;

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <div className="col-span-2">
          <label className="text-xs font-medium text-gray-600">Nom du produit</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            placeholder="ex: Café Expresso"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-gray-600">Prix (€)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            placeholder="0.00"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-gray-600">Stock</label>
          <input
            type="number"
            min="0"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>
        <div className="col-span-2">
          <label className="text-xs font-medium text-gray-600">Catégorie</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 bg-white"
          >
            {CATEGORIES.filter(c => c !== 'Tous').map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="col-span-2">
          <label className="text-xs font-medium text-gray-600">Emoji</label>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {EMOJIS.map((e) => (
              <button
                key={e}
                onClick={() => setEmoji(e)}
                className={`text-lg rounded-lg p-1 transition-all ${emoji === e ? 'bg-blue-200 ring-2 ring-blue-400' : 'bg-white hover:bg-gray-100'}`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => valid && onSave({ name: name.trim(), price: parseFloat(price), category, emoji, stock: parseInt(stock) || 0 })}
          disabled={!valid}
          className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-lg font-medium text-sm transition-colors
            ${valid ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
        >
          <Save size={14} />
          Sauvegarder
        </button>
        <button
          onClick={onCancel}
          className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

export function ProductManager({ products, onAdd, onUpdate, onDelete }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-700">{products.length} produit(s)</h3>
        <button
          onClick={() => { setShowAdd(true); setEditId(null); }}
          className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus size={14} />
          Ajouter
        </button>
      </div>

      {showAdd && (
        <div className="mb-3">
          <ProductForm
            onSave={(data) => { onAdd(data); setShowAdd(false); }}
            onCancel={() => setShowAdd(false)}
          />
        </div>
      )}

      <div className="flex-1 overflow-y-auto space-y-2 min-h-0">
        {products.map((product) => (
          <div key={product.id}>
            {editId === product.id ? (
              <ProductForm
                initial={product}
                onSave={(data) => { onUpdate({ ...data, id: product.id }); setEditId(null); }}
                onCancel={() => setEditId(null)}
              />
            ) : (
              <div className="flex items-center gap-3 bg-white border border-gray-100 rounded-xl p-3 hover:shadow-sm transition-shadow">
                <span className="text-2xl">{product.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 text-sm truncate">{product.name}</p>
                  <p className="text-xs text-gray-500">{product.category} · Stock: {product.stock}</p>
                </div>
                <span className="font-bold text-blue-600 text-sm">{product.price.toFixed(2)} €</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => { setEditId(product.id); setShowAdd(false); }}
                    className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => onDelete(product.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
