import type { Order } from '../types';
import { Receipt as ReceiptIcon, CreditCard, Banknote, Trash2, SplitSquareVertical, User } from 'lucide-react';

interface Props {
  orders: Order[];
  onViewReceipt: (order: Order) => void;
  onClear: () => void;
}

function PaymentBadge({ order }: { order: Order }) {
  if (order.splitPayments && order.splitPayments.length > 1) {
    return (
      <span className="flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
        <SplitSquareVertical size={10} />
        Fractionné
      </span>
    );
  }
  const method = order.splitPayments?.[0]?.method ?? order.paymentMethod;
  return (
    <span className={`flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded-full
      ${method === 'carte' ? 'bg-purple-100 text-purple-700' : 'bg-yellow-100 text-yellow-700'}`}>
      {method === 'carte' ? <CreditCard size={10} /> : <Banknote size={10} />}
      {method === 'carte' ? 'Carte' : 'Espèces'}
    </span>
  );
}

export function OrdersHistory({ orders, onViewReceipt, onClear }: Props) {
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const todayOrders = orders.filter((o) => {
    const d = new Date(o.createdAt);
    const today = new Date();
    return d.toDateString() === today.toDateString();
  });
  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="flex flex-col h-full">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-blue-50 rounded-xl p-3">
          <p className="text-xs text-blue-600 font-medium">CA Aujourd'hui</p>
          <p className="text-xl font-bold text-blue-700">{todayRevenue.toFixed(2)} €</p>
          <p className="text-xs text-blue-500">{todayOrders.length} vente(s)</p>
        </div>
        <div className="bg-green-50 rounded-xl p-3">
          <p className="text-xs text-green-600 font-medium">CA Total</p>
          <p className="text-xl font-bold text-green-700">{totalRevenue.toFixed(2)} €</p>
          <p className="text-xs text-green-500">{orders.length} vente(s)</p>
        </div>
      </div>

      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-gray-700">Historique des ventes</h3>
        {orders.length > 0 && (
          <button onClick={onClear} className="flex items-center gap-1 text-xs text-red-400 hover:text-red-600 transition-colors">
            <Trash2 size={12} />
            Tout effacer
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 min-h-0">
        {orders.length === 0 ? (
          <div className="text-center text-gray-400 py-10">
            <ReceiptIcon size={40} strokeWidth={1} className="mx-auto mb-2" />
            <p className="text-sm">Aucune vente enregistrée</p>
          </div>
        ) : (
          [...orders].reverse().map((order) => (
            <div key={order.id} className="bg-white rounded-xl border border-gray-100 p-3 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-xs font-mono text-gray-400">{order.id}</span>
                    <PaymentBadge order={order} />
                    {order.customerName && (
                      <span className="flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700">
                        <User size={10} />
                        {order.customerName}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 truncate">
                    {order.items.map((i) => `${i.product.name} ×${i.quantity}`).join(', ')}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(order.createdAt).toLocaleString('fr-FR')}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-blue-600">{order.total.toFixed(2)} €</p>
                  {order.discount > 0 && <p className="text-xs text-green-600">-{order.discount}%</p>}
                </div>
              </div>
              <button
                onClick={() => onViewReceipt(order)}
                className="mt-2 w-full flex items-center justify-center gap-1 text-xs text-gray-500 hover:text-blue-600 hover:bg-blue-50 py-1.5 rounded-lg transition-colors"
              >
                <ReceiptIcon size={12} />
                Voir le ticket
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
