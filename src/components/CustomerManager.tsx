import { useState } from 'react';
import type { Customer, Order } from '../types';
import { Plus, Edit2, Trash2, Save, X, Phone, Mail, MapPin, FileText, ShoppingBag, TrendingUp, Search } from 'lucide-react';

interface Props {
  customers: Customer[];
  orders: Order[];
  onAdd: (c: Omit<Customer, 'id' | 'createdAt' | 'totalSpent' | 'orderCount'>) => void;
  onUpdate: (c: Customer) => void;
  onDelete: (id: string) => void;
}

type View = 'list' | 'detail';

const EMPTY_FORM = { name: '', phone: '', email: '', address: '', notes: '' };

function CustomerForm({ initial, onSave, onCancel }: {
  initial?: typeof EMPTY_FORM;
  onSave: (data: typeof EMPTY_FORM) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState(initial ?? EMPTY_FORM);
  const valid = form.name.trim().length > 0;
  const set = (k: keyof typeof EMPTY_FORM) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="text-xs font-medium text-gray-600">Nom *</label>
          <input value={form.name} onChange={set('name')} placeholder="Jean Dupont"
            className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300" />
        </div>
        <div>
          <label className="text-xs font-medium text-gray-600">Téléphone</label>
          <input value={form.phone} onChange={set('phone')} placeholder="06 12 34 56 78"
            className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300" />
        </div>
        <div>
          <label className="text-xs font-medium text-gray-600">Email</label>
          <input value={form.email} onChange={set('email')} placeholder="jean@email.com"
            className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300" />
        </div>
        <div className="col-span-2">
          <label className="text-xs font-medium text-gray-600">Adresse</label>
          <input value={form.address} onChange={set('address')} placeholder="123 Rue de la Paix, Paris"
            className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300" />
        </div>
        <div className="col-span-2">
          <label className="text-xs font-medium text-gray-600">Notes</label>
          <textarea value={form.notes} onChange={set('notes')} placeholder="Informations complémentaires..."
            rows={2}
            className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none" />
        </div>
      </div>
      <div className="flex gap-2">
        <button onClick={() => valid && onSave(form)} disabled={!valid}
          className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-lg font-medium text-sm transition-colors
            ${valid ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
          <Save size={14} />
          Sauvegarder
        </button>
        <button onClick={onCancel} className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

function CustomerDetail({ customer, orders, onEdit, onBack }: {
  customer: Customer;
  orders: Order[];
  onEdit: () => void;
  onBack: () => void;
}) {
  const customerOrders = orders.filter(o => o.customerId === customer.id);

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="flex items-center gap-2">
        <button onClick={onBack} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100">
          <X size={18} />
        </button>
        <h3 className="font-bold text-gray-800 text-lg flex-1">{customer.name}</h3>
        <button onClick={onEdit} className="flex items-center gap-1 text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-lg text-sm font-medium">
          <Edit2 size={14} />
          Modifier
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-blue-50 rounded-xl p-3">
          <p className="text-xs text-blue-600 font-medium">Total dépensé</p>
          <p className="text-xl font-bold text-blue-700">{customer.totalSpent.toFixed(2)} €</p>
        </div>
        <div className="bg-green-50 rounded-xl p-3">
          <p className="text-xs text-green-600 font-medium">Nb. commandes</p>
          <p className="text-xl font-bold text-green-700">{customer.orderCount}</p>
        </div>
      </div>

      {/* Contact info */}
      <div className="bg-gray-50 rounded-xl p-4 space-y-2">
        {customer.phone && (
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <Phone size={14} className="text-gray-400 shrink-0" />
            <span>{customer.phone}</span>
          </div>
        )}
        {customer.email && (
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <Mail size={14} className="text-gray-400 shrink-0" />
            <span>{customer.email}</span>
          </div>
        )}
        {customer.address && (
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <MapPin size={14} className="text-gray-400 shrink-0" />
            <span>{customer.address}</span>
          </div>
        )}
        {customer.notes && (
          <div className="flex items-start gap-2 text-sm text-gray-700">
            <FileText size={14} className="text-gray-400 shrink-0 mt-0.5" />
            <span>{customer.notes}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-xs text-gray-400 pt-1">
          Client depuis le {new Date(customer.createdAt).toLocaleDateString('fr-FR')}
        </div>
      </div>

      {/* Order history */}
      <div className="flex-1 min-h-0 flex flex-col">
        <h4 className="font-semibold text-gray-700 text-sm mb-2 flex items-center gap-1.5">
          <ShoppingBag size={14} />
          Historique des achats ({customerOrders.length})
        </h4>
        <div className="flex-1 overflow-y-auto space-y-2 min-h-0">
          {customerOrders.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">Aucune commande</p>
          ) : (
            [...customerOrders].reverse().map(o => (
              <div key={o.id} className="bg-white border border-gray-100 rounded-xl p-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-mono text-gray-400">{o.id}</span>
                  <span className="font-bold text-blue-600 text-sm">{o.total.toFixed(2)} €</span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5 truncate">
                  {o.items.map(i => `${i.product.name} ×${i.quantity}`).join(', ')}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {new Date(o.createdAt).toLocaleString('fr-FR')}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function CustomerManager({ customers, orders, onAdd, onUpdate, onDelete }: Props) {
  const [view, setView] = useState<View>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const selectedCustomer = customers.find(c => c.id === selectedId);

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  // Sorted by total spent desc
  const sorted = [...filtered].sort((a, b) => b.totalSpent - a.totalSpent);

  if (view === 'detail' && selectedCustomer) {
    return (
      <div className="flex flex-col h-full">
        {editId === selectedCustomer.id ? (
          <CustomerForm
            initial={{ name: selectedCustomer.name, phone: selectedCustomer.phone, email: selectedCustomer.email, address: selectedCustomer.address, notes: selectedCustomer.notes }}
            onSave={(data) => {
              onUpdate({ ...selectedCustomer, ...data });
              setEditId(null);
            }}
            onCancel={() => setEditId(null)}
          />
        ) : (
          <CustomerDetail
            customer={selectedCustomer}
            orders={orders}
            onEdit={() => setEditId(selectedCustomer.id)}
            onBack={() => { setView('list'); setSelectedId(null); }}
          />
        )}
      </div>
    );
  }

  const totalRevenue = customers.reduce((s, c) => s + c.totalSpent, 0);

  return (
    <div className="flex flex-col h-full">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="bg-blue-50 rounded-xl p-3">
          <p className="text-xs text-blue-600 font-medium">Clients</p>
          <p className="text-xl font-bold text-blue-700">{customers.length}</p>
        </div>
        <div className="bg-green-50 rounded-xl p-3">
          <p className="text-xs text-green-600 font-medium">CA clients</p>
          <p className="text-xl font-bold text-green-700">{totalRevenue.toFixed(0)} €</p>
        </div>
        <div className="bg-purple-50 rounded-xl p-3">
          <p className="text-xs text-purple-600 font-medium">Panier moy.</p>
          <p className="text-xl font-bold text-purple-700">
            {customers.length > 0
              ? (customers.reduce((s, c) => s + (c.orderCount > 0 ? c.totalSpent / c.orderCount : 0), 0) / customers.length).toFixed(2)
              : '0.00'} €
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex gap-2 mb-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher un client..."
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 bg-white" />
        </div>
        <button onClick={() => { setShowAdd(true); setEditId(null); }}
          className="flex items-center gap-1 bg-blue-600 text-white px-3 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors shrink-0">
          <Plus size={14} />
          Nouveau
        </button>
      </div>

      {showAdd && (
        <div className="mb-3">
          <CustomerForm
            onSave={(data) => { onAdd(data); setShowAdd(false); }}
            onCancel={() => setShowAdd(false)}
          />
        </div>
      )}

      {/* List */}
      <div className="flex-1 overflow-y-auto space-y-2 min-h-0">
        {sorted.length === 0 ? (
          <div className="text-center text-gray-400 py-12 space-y-2">
            <TrendingUp size={40} strokeWidth={1} className="mx-auto" />
            <p className="text-sm">Aucun client enregistré</p>
            <p className="text-xs">Créez votre première fiche client</p>
          </div>
        ) : (
          sorted.map(c => (
            <div key={c.id}>
              {editId === c.id ? (
                <CustomerForm
                  initial={{ name: c.name, phone: c.phone, email: c.email, address: c.address, notes: c.notes }}
                  onSave={(data) => { onUpdate({ ...c, ...data }); setEditId(null); }}
                  onCancel={() => setEditId(null)}
                />
              ) : (
                <button
                  onClick={() => { setSelectedId(c.id); setView('detail'); }}
                  className="w-full flex items-center gap-3 bg-white border border-gray-100 rounded-xl p-3 hover:shadow-sm hover:border-blue-200 transition-all text-left"
                >
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                    <span className="text-blue-700 font-bold text-sm">{c.name.charAt(0).toUpperCase()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-sm truncate">{c.name}</p>
                    <p className="text-xs text-gray-500 truncate">{c.phone || c.email || 'Aucun contact'}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-blue-600">{c.totalSpent.toFixed(2)} €</p>
                    <p className="text-xs text-gray-400">{c.orderCount} cmd</p>
                  </div>
                  <div className="flex gap-1 ml-1" onClick={e => e.stopPropagation()}>
                    <button onClick={() => { setEditId(c.id); setShowAdd(false); }}
                      className="p-1.5 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <Edit2 size={13} />
                    </button>
                    <button onClick={() => onDelete(c.id)}
                      className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
