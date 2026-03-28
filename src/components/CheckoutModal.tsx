import { useState } from 'react';
import type { CartItem, Customer, PaymentMethod, SplitPayment } from '../types';
import { CreditCard, Banknote, X, Check, Plus, Trash2, User, UserPlus, SplitSquareVertical } from 'lucide-react';

interface Props {
  items: CartItem[];
  total: number;
  customers: Customer[];
  onConfirm: (splitPayments: SplitPayment[], customerId?: string) => void;
  onClose: () => void;
}

const QUICK_AMOUNTS = [5, 10, 20, 50, 100];

function PaymentMethodBtn({ method, active, onClick }: { method: PaymentMethod; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center gap-1.5 py-2 rounded-lg border-2 font-medium text-sm transition-all
        ${active ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
    >
      {method === 'especes' ? <Banknote size={15} /> : <CreditCard size={15} />}
      {method === 'especes' ? 'Espèces' : 'Carte'}
    </button>
  );
}

export function CheckoutModal({ items, total, customers, onConfirm, onClose }: Props) {
  const [splitMode, setSplitMode] = useState(false);

  // Simple mode state
  const [simpleMethod, setSimpleMethod] = useState<PaymentMethod>('especes');
  const [simpleAmount, setSimpleAmount] = useState(total.toFixed(2));

  // Split mode state
  const [parts, setParts] = useState<{ method: PaymentMethod; amount: string }[]>([
    { method: 'especes', amount: '' },
    { method: 'carte', amount: '' },
  ]);

  // Customer state
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | undefined>();
  const [showCustomerSearch, setShowCustomerSearch] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [creatingCustomer, setCreatingCustomer] = useState(false);

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
    c.phone.includes(customerSearch)
  );

  // --- Simple mode validation ---
  const simplePaid = parseFloat(simpleAmount) || 0;
  const simpleChange = simplePaid - total;
  const simpleValid = simpleMethod === 'carte' || simplePaid >= total;

  // --- Split mode validation ---
  const splitTotal = parts.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
  const splitRemaining = total - splitTotal;
  const splitValid = splitTotal >= total - 0.001;

  const handleConfirm = () => {
    if (splitMode) {
      if (!splitValid) return;
      const payments: SplitPayment[] = parts
        .filter(p => (parseFloat(p.amount) || 0) > 0)
        .map(p => ({ method: p.method, amount: parseFloat(p.amount) }));
      onConfirm(payments, selectedCustomerId);
    } else {
      if (!simpleValid) return;
      const amount = simpleMethod === 'carte' ? total : simplePaid;
      onConfirm([{ method: simpleMethod, amount }], selectedCustomerId);
    }
  };

  const addPart = () => setParts(prev => [...prev, { method: 'especes', amount: '' }]);
  const removePart = (i: number) => setParts(prev => prev.filter((_, idx) => idx !== i));
  const updatePart = (i: number, field: 'method' | 'amount', value: string) =>
    setParts(prev => prev.map((p, idx) => idx === i ? { ...p, [field]: value } : p));
  const fillRemaining = (i: number) => {
    const otherSum = parts.reduce((sum, p, idx) => idx !== i ? sum + (parseFloat(p.amount) || 0) : sum, 0);
    const rem = Math.max(0, total - otherSum);
    updatePart(i, 'amount', rem.toFixed(2));
  };

  const isValid = splitMode ? splitValid : simpleValid;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100 shrink-0">
          <h2 className="text-xl font-bold text-gray-800">Encaissement</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Order summary */}
          <div className="bg-gray-50 rounded-xl p-3 max-h-32 overflow-y-auto space-y-1">
            {items.map((item) => (
              <div key={item.product.id} className="flex justify-between text-sm">
                <span className="text-gray-700">{item.product.emoji} {item.product.name} × {item.quantity}</span>
                <span className="font-medium">{(item.product.price * item.quantity).toFixed(2)} €</span>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center text-xl font-bold">
            <span>Total à payer</span>
            <span className="text-blue-600">{total.toFixed(2)} €</span>
          </div>

          {/* Customer selector */}
          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <button
              onClick={() => setShowCustomerSearch(v => !v)}
              className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <User size={16} className="text-gray-400" />
                {selectedCustomer ? (
                  <span className="text-blue-700">{selectedCustomer.name}</span>
                ) : (
                  <span className="text-gray-500">Client (optionnel)</span>
                )}
              </div>
              {selectedCustomer ? (
                <button
                  onClick={e => { e.stopPropagation(); setSelectedCustomerId(undefined); setShowCustomerSearch(false); }}
                  className="text-gray-400 hover:text-red-500"
                >
                  <X size={14} />
                </button>
              ) : (
                <Plus size={16} className="text-gray-400" />
              )}
            </button>

            {showCustomerSearch && (
              <div className="border-t border-gray-100 p-3 space-y-2">
                <input
                  autoFocus
                  value={customerSearch}
                  onChange={e => setCustomerSearch(e.target.value)}
                  placeholder="Rechercher par nom ou téléphone..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                />
                <div className="max-h-36 overflow-y-auto space-y-1">
                  {filteredCustomers.map(c => (
                    <button
                      key={c.id}
                      onClick={() => { setSelectedCustomerId(c.id); setShowCustomerSearch(false); setCustomerSearch(''); }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-blue-50 text-sm text-left"
                    >
                      <span className="font-medium text-gray-800">{c.name}</span>
                      <span className="text-gray-400 text-xs">{c.phone || c.email || ''}</span>
                    </button>
                  ))}
                  {filteredCustomers.length === 0 && (
                    <p className="text-xs text-gray-400 text-center py-2">Aucun client trouvé</p>
                  )}
                </div>
                {!creatingCustomer ? (
                  <button
                    onClick={() => setCreatingCustomer(true)}
                    className="w-full flex items-center justify-center gap-1.5 py-2 border border-dashed border-blue-300 text-blue-600 rounded-lg text-sm hover:bg-blue-50 transition-colors"
                  >
                    <UserPlus size={14} />
                    Nouveau client rapide
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <input
                      autoFocus
                      value={newCustomerName}
                      onChange={e => setNewCustomerName(e.target.value)}
                      placeholder="Nom du client..."
                      className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                      onKeyDown={e => {
                        if (e.key === 'Enter' && newCustomerName.trim()) {
                          // Signal parent to create customer - we pass a special sentinel
                          setSelectedCustomerId('__new__:' + newCustomerName.trim());
                          setShowCustomerSearch(false);
                          setCreatingCustomer(false);
                          setNewCustomerName('');
                        }
                        if (e.key === 'Escape') { setCreatingCustomer(false); setNewCustomerName(''); }
                      }}
                    />
                    <button
                      onClick={() => {
                        if (newCustomerName.trim()) {
                          setSelectedCustomerId('__new__:' + newCustomerName.trim());
                          setShowCustomerSearch(false);
                          setCreatingCustomer(false);
                          setNewCustomerName('');
                        }
                      }}
                      className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                    >
                      <Check size={14} />
                    </button>
                    <button onClick={() => { setCreatingCustomer(false); setNewCustomerName(''); }} className="px-3 py-2 text-gray-400 hover:text-gray-600">
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Payment mode toggle */}
          <div className="flex items-center gap-2 bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => setSplitMode(false)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all
                ${!splitMode ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500'}`}
            >
              Paiement simple
            </button>
            <button
              onClick={() => setSplitMode(true)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all
                ${splitMode ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500'}`}
            >
              <SplitSquareVertical size={14} />
              Paiement fractionné
            </button>
          </div>

          {/* Simple payment */}
          {!splitMode && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <PaymentMethodBtn method="especes" active={simpleMethod === 'especes'} onClick={() => setSimpleMethod('especes')} />
                <PaymentMethodBtn method="carte" active={simpleMethod === 'carte'} onClick={() => setSimpleMethod('carte')} />
              </div>

              {simpleMethod === 'especes' && (
                <div className="space-y-2">
                  <div className="relative">
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      value={simpleAmount}
                      onChange={e => setSimpleAmount(e.target.value)}
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-lg font-bold text-right focus:outline-none focus:border-blue-400 pr-8"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">€</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {QUICK_AMOUNTS.map(a => (
                      <button key={a} onClick={() => setSimpleAmount(a.toFixed(2))}
                        className="py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-medium text-gray-700 transition-colors">
                        {a} €
                      </button>
                    ))}
                  </div>
                  <button onClick={() => setSimpleAmount(total.toFixed(2))}
                    className="w-full py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-medium text-gray-700 transition-colors">
                    Montant exact ({total.toFixed(2)} €)
                  </button>
                  {simplePaid >= total && (
                    <div className="flex justify-between items-center bg-green-50 border border-green-200 rounded-xl p-3">
                      <span className="text-green-700 font-medium text-sm">Monnaie à rendre</span>
                      <span className="text-green-700 font-bold">{simpleChange.toFixed(2)} €</span>
                    </div>
                  )}
                  {simplePaid > 0 && simplePaid < total && (
                    <div className="flex justify-between items-center bg-red-50 border border-red-200 rounded-xl p-3">
                      <span className="text-red-700 font-medium text-sm">Manquant</span>
                      <span className="text-red-700 font-bold">{(total - simplePaid).toFixed(2)} €</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Split payment */}
          {splitMode && (
            <div className="space-y-3">
              {parts.map((part, i) => (
                <div key={i} className="bg-gray-50 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Paiement {i + 1}</span>
                    {parts.length > 2 && (
                      <button onClick={() => removePart(i)} className="text-gray-300 hover:text-red-400 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <PaymentMethodBtn method="especes" active={part.method === 'especes'} onClick={() => updatePart(i, 'method', 'especes')} />
                    <PaymentMethodBtn method="carte" active={part.method === 'carte'} onClick={() => updatePart(i, 'method', 'carte')} />
                  </div>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input
                        type="number"
                        step="0.01"
                        min={0}
                        value={part.amount}
                        onChange={e => updatePart(i, 'amount', e.target.value)}
                        placeholder="0.00"
                        className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-base font-bold text-right focus:outline-none focus:border-blue-400 pr-7"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">€</span>
                    </div>
                    <button
                      onClick={() => fillRemaining(i)}
                      className="px-3 py-2 bg-blue-100 text-blue-700 rounded-xl text-xs font-medium hover:bg-blue-200 transition-colors whitespace-nowrap"
                    >
                      Reste
                    </button>
                  </div>
                </div>
              ))}

              <button onClick={addPart}
                className="w-full flex items-center justify-center gap-1.5 py-2 border-2 border-dashed border-gray-300 text-gray-500 rounded-xl text-sm hover:border-blue-300 hover:text-blue-600 transition-colors">
                <Plus size={14} />
                Ajouter un moyen de paiement
              </button>

              {/* Split balance */}
              <div className={`flex justify-between items-center rounded-xl p-3 border
                ${splitValid ? 'bg-green-50 border-green-200' : splitTotal > 0 ? 'bg-orange-50 border-orange-200' : 'bg-gray-50 border-gray-200'}`}>
                <span className={`font-medium text-sm ${splitValid ? 'text-green-700' : 'text-orange-700'}`}>
                  {splitValid ? 'Montant couvert' : 'Reste à régler'}
                </span>
                <span className={`font-bold ${splitValid ? 'text-green-700' : 'text-orange-700'}`}>
                  {splitValid
                    ? (splitTotal - total > 0.001 ? `Monnaie: ${(splitTotal - total).toFixed(2)} €` : 'OK')
                    : `${Math.abs(splitRemaining).toFixed(2)} €`
                  }
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Confirm */}
        <div className="p-5 border-t border-gray-100 shrink-0">
          <button
            onClick={handleConfirm}
            disabled={!isValid}
            className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-lg transition-all
              ${isValid ? 'bg-green-500 hover:bg-green-600 text-white shadow-sm' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
          >
            <Check size={20} />
            Valider le paiement
          </button>
        </div>
      </div>
    </div>
  );
}
