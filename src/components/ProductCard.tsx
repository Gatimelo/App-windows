import type { Product } from '../types';
import { Plus } from 'lucide-react';

interface Props {
  product: Product;
  onAdd: (product: Product) => void;
  cartQty: number;
}

export function ProductCard({ product, onAdd, cartQty }: Props) {
  const outOfStock = product.stock <= 0;

  return (
    <button
      onClick={() => !outOfStock && onAdd(product)}
      disabled={outOfStock}
      className={`relative flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all text-left w-full
        ${outOfStock
          ? 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
          : 'border-gray-200 bg-white hover:border-blue-400 hover:shadow-md cursor-pointer active:scale-95'
        }`}
    >
      {cartQty > 0 && (
        <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center z-10">
          {cartQty}
        </span>
      )}
      <span className="text-3xl">{product.emoji}</span>
      <span className="text-sm font-medium text-gray-800 text-center leading-tight">{product.name}</span>
      <div className="flex items-center justify-between w-full mt-auto">
        <span className="text-blue-600 font-bold text-sm">{product.price.toFixed(2)} €</span>
        {!outOfStock && (
          <span className="bg-blue-100 text-blue-600 rounded-full p-0.5">
            <Plus size={14} />
          </span>
        )}
      </div>
      {outOfStock && (
        <span className="text-xs text-red-500">Rupture</span>
      )}
    </button>
  );
}
