import type { Order } from '../types';
import { Printer, X } from 'lucide-react';

interface Props {
  order: Order;
  onClose: () => void;
}

export function Receipt({ order, onClose }: Props) {
  const handlePrint = () => window.print();

  const payments = order.splitPayments ?? (order.paymentMethod
    ? [{ method: order.paymentMethod, amount: order.amountPaid }]
    : []);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-800">Ticket de caisse</h2>
          <div className="flex items-center gap-2">
            <button onClick={handlePrint}
              className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
              <Printer size={14} />
              Imprimer
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          </div>
        </div>

        <div id="receipt" className="p-5 font-mono text-sm">
          <div className="text-center mb-4">
            <p className="font-bold text-lg">MA BOUTIQUE</p>
            <p className="text-gray-500 text-xs">123 Rue de la Paix, Paris</p>
            <p className="text-gray-500 text-xs">Tél: 01 23 45 67 89</p>
            {order.customerName && (
              <p className="text-gray-700 text-xs font-semibold mt-1">Client: {order.customerName}</p>
            )}
            <p className="text-gray-400 text-xs mt-1">{new Date(order.createdAt).toLocaleString('fr-FR')}</p>
            <p className="text-gray-400 text-xs">N° {order.id}</p>
          </div>

          <div className="border-t border-dashed border-gray-300 pt-3 mb-3">
            {order.items.map((item) => (
              <div key={item.product.id} className="flex justify-between mb-1">
                <span className="flex-1 truncate text-gray-700">{item.product.name}</span>
                <span className="ml-2 text-gray-600 whitespace-nowrap">{item.quantity} × {item.product.price.toFixed(2)}€</span>
                <span className="ml-2 font-medium w-16 text-right">{(item.product.price * item.quantity).toFixed(2)}€</span>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-gray-300 pt-3 space-y-1">
            {order.discount > 0 && (
              <>
                <div className="flex justify-between text-gray-600">
                  <span>Sous-total</span>
                  <span>{order.subtotal.toFixed(2)} €</span>
                </div>
                <div className="flex justify-between text-green-600">
                  <span>Remise ({order.discount}%)</span>
                  <span>-{(order.subtotal * order.discount / 100).toFixed(2)} €</span>
                </div>
              </>
            )}
            <div className="flex justify-between font-bold text-base pt-1">
              <span>TOTAL</span>
              <span>{order.total.toFixed(2)} €</span>
            </div>

            {/* Payment details */}
            {payments.length === 1 ? (
              <>
                <div className="flex justify-between text-gray-600">
                  <span>{payments[0].method === 'especes' ? 'Espèces' : 'Carte bancaire'}</span>
                  <span>{payments[0].amount.toFixed(2)} €</span>
                </div>
                {order.change > 0 && (
                  <div className="flex justify-between text-gray-600">
                    <span>Monnaie rendue</span>
                    <span>{order.change.toFixed(2)} €</span>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="text-gray-500 text-xs pt-1">Paiement fractionné :</div>
                {payments.map((p, i) => (
                  <div key={i} className="flex justify-between text-gray-600 pl-2">
                    <span>{p.method === 'especes' ? 'Espèces' : 'Carte'}</span>
                    <span>{p.amount.toFixed(2)} €</span>
                  </div>
                ))}
                {order.change > 0 && (
                  <div className="flex justify-between text-gray-600">
                    <span>Monnaie rendue</span>
                    <span>{order.change.toFixed(2)} €</span>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="text-center mt-4 text-xs text-gray-400">
            <p>Merci de votre visite !</p>
            <p>A bientôt</p>
          </div>
        </div>
      </div>
    </div>
  );
}
