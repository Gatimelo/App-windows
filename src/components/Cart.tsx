import type { CartItem } from '../types';
import { Minus, Plus, Trash2, ShoppingCart } from 'lucide-react';

interface Props {
  items: CartItem[];
  discount: number;
  onIncrease: (id: string) => void;
  onDecrease: (id: string) => void;
  onRemove: (id: string) => void;
  onDiscountChange: (v: number) => void;
  onCheckout: () => void;
  onClear: () => void;
}

export function Cart({
  items, discount, onIncrease, onDecrease, onRemove, onDiscountChange, onCheckout, onClear
}: Props) {
  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const discountAmount = subtotal * (discount / 100);
  const total = subtotal - discountAmount;

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-gray-100">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <div className="flex items-center gap-2 font-bold text-gray-800">
          <ShoppingCart size={20} className="text-blue-600" />
          <span>Panier</span>
          {items.length > 0 && (
            <span className="bg-blue-600 text-white text-xs rounded-full px-2 py-0.5">
              {items.reduce((sum, i) => sum + i.quantity, 0)}
            </span>
          )}
        </div>
        {items.length > 0 && (
          <button onClick={onClear} className="text-gray-400 hover:text-red-500 transition-colors">
            <Trash2 size={16} />
          </button>
        )}
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-0">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-3">
            <ShoppingCart size={48} strokeWidth={1} />
            <p className="text-sm">Panier vide</p>
            <p className="text-xs">Cliquez sur un produit pour l'ajouter</p>
          </div>
        ) : (
          items.map((item) => (
            <div key={item.product.id} className="flex items-center gap-2 bg-gray-50 rounded-xl p-2">
              <span className="text-xl">{item.product.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{item.product.name}</p>
                <p className="text-xs text-gray-500">{item.product.price.toFixed(2)} € / unité</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onDecrease(item.product.id)}
                  className="w-6 h-6 bg-white border border-gray-200 rounded-lg flex items-center justify-center hover:bg-red-50 hover:border-red-300 transition-colors"
                >
                  <Minus size={12} />
                </button>
                <span className="w-7 text-center text-sm font-bold text-gray-800">{item.quantity}</span>
                <button
                  onClick={() => onIncrease(item.product.id)}
                  className="w-6 h-6 bg-white border border-gray-200 rounded-lg flex items-center justify-center hover:bg-green-50 hover:border-green-300 transition-colors"
                >
                  <Plus size={12} />
                </button>
              </div>
              <span className="text-sm font-bold text-blue-600 w-14 text-right">
                {(item.product.price * item.quantity).toFixed(2)} €
              </span>
              <button
                onClick={() => onRemove(item.product.id)}
                className="text-gray-300 hover:text-red-500 transition-colors ml-1"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Summary */}
      {items.length > 0 && (
        <div className="p-4 border-t border-gray-100 space-y-3">
          {/* Discount */}
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600 whitespace-nowrap">Remise (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={discount}
              onChange={(e) => onDiscountChange(Math.min(100, Math.max(0, Number(e.target.value))))}
              className="w-20 border border-gray-200 rounded-lg px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
            {discount > 0 && (
              <span className="text-sm text-green-600 ml-auto">-{discountAmount.toFixed(2)} €</span>
            )}
          </div>

          {/* Totals */}
          <div className="space-y-1">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Sous-total</span>
              <span>{subtotal.toFixed(2)} €</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Remise ({discount}%)</span>
                <span>-{discountAmount.toFixed(2)} €</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-100">
              <span>Total</span>
              <span className="text-blue-600">{total.toFixed(2)} €</span>
            </div>
          </div>

          <button
            onClick={onCheckout}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors shadow-sm"
          >
            Encaisser
          </button>
        </div>
      )}
    </div>
  );
}
