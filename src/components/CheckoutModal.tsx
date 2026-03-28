import { useState } from 'react';
import type { CartItem, PaymentMethod } from '../types';
import { CreditCard, Banknote, X, Check } from 'lucide-react';

interface Props {
  items: CartItem[];
  total: number;
  onConfirm: (method: PaymentMethod, amountPaid: number) => void;
  onClose: () => void;
}

const QUICK_AMOUNTS = [5, 10, 20, 50];

export function CheckoutModal({ items, total, onConfirm, onClose }: Props) {
  const [method, setMethod] = useState<PaymentMethod>('especes');
  const [amountPaid, setAmountPaid] = useState<string>(total.toFixed(2));

  const paid = parseFloat(amountPaid) || 0;
  const change = paid - total;
  const isValid = method === 'carte' || paid >= total;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800">Encaissement</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Order summary */}
        <div className="p-5 space-y-4">
          <div className="bg-gray-50 rounded-xl p-3 max-h-40 overflow-y-auto space-y-1">
            {items.map((item) => (
              <div key={item.product.id} className="flex justify-between text-sm">
                <span className="text-gray-700">
                  {item.product.emoji} {item.product.name} × {item.quantity}
                </span>
                <span className="font-medium">{(item.product.price * item.quantity).toFixed(2)} €</span>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center text-xl font-bold">
            <span>Total à payer</span>
            <span className="text-blue-600">{total.toFixed(2)} €</span>
          </div>

          {/* Payment method */}
          <div>
            <p className="text-sm font-medium text-gray-600 mb-2">Mode de paiement</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setMethod('especes')}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-medium transition-all
                  ${method === 'especes' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
              >
                <Banknote size={18} />
                Espèces
              </button>
              <button
                onClick={() => setMethod('carte')}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-medium transition-all
                  ${method === 'carte' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
              >
                <CreditCard size={18} />
                Carte
              </button>
            </div>
          </div>

          {/* Cash amount */}
          {method === 'especes' && (
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-2">Montant remis</p>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min={total}
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-lg font-bold text-right focus:outline-none focus:border-blue-400 pr-8"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">€</span>
                </div>
              </div>
              {/* Quick amounts */}
              <div className="grid grid-cols-4 gap-2">
                {QUICK_AMOUNTS.map((amount) => (
                  <button
                    key={amount}
                    onClick={() => setAmountPaid(amount >= total ? amount.toFixed(2) : total.toFixed(2))}
                    className="py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
                  >
                    {amount} €
                  </button>
                ))}
              </div>
              <button
                onClick={() => setAmountPaid(total.toFixed(2))}
                className="w-full py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
              >
                Montant exact
              </button>
              {paid >= total && (
                <div className="flex justify-between items-center bg-green-50 border border-green-200 rounded-xl p-3">
                  <span className="text-green-700 font-medium">Monnaie à rendre</span>
                  <span className="text-green-700 font-bold text-lg">{change.toFixed(2)} €</span>
                </div>
              )}
              {paid < total && paid > 0 && (
                <div className="flex justify-between items-center bg-red-50 border border-red-200 rounded-xl p-3">
                  <span className="text-red-700 font-medium">Manquant</span>
                  <span className="text-red-700 font-bold text-lg">{(total - paid).toFixed(2)} €</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Confirm */}
        <div className="p-5 border-t border-gray-100">
          <button
            onClick={() => isValid && onConfirm(method, method === 'carte' ? total : paid)}
            disabled={!isValid}
            className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-lg transition-all
              ${isValid
                ? 'bg-green-500 hover:bg-green-600 text-white shadow-sm'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
          >
            <Check size={20} />
            Valider le paiement
          </button>
        </div>
      </div>
    </div>
  );
}
