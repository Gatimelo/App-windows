import { useState } from 'react';
import type { CartItem, Customer, Order, Product, SplitPayment } from './types';
import { CATEGORIES, INITIAL_PRODUCTS } from './data/products';
import { ProductCard } from './components/ProductCard';
import { Cart } from './components/Cart';
import { CheckoutModal } from './components/CheckoutModal';
import { Receipt } from './components/Receipt';
import { OrdersHistory } from './components/OrdersHistory';
import { ProductManager } from './components/ProductManager';
import { CustomerManager } from './components/CustomerManager';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Search, ShoppingBag, History, Settings, LayoutGrid, Users } from 'lucide-react';

type Tab = 'caisse' | 'historique' | 'produits' | 'clients';

function generateId() {
  return '#' + Math.random().toString(36).substring(2, 8).toUpperCase();
}

export default function App() {
  const [products, setProducts] = useLocalStorage<Product[]>('pos_products', INITIAL_PRODUCTS);
  const [orders, setOrders] = useLocalStorage<Order[]>('pos_orders', []);
  const [customers, setCustomers] = useLocalStorage<Customer[]>('pos_customers', []);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tous');
  const [tab, setTab] = useState<Tab>('caisse');
  const [showCheckout, setShowCheckout] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  // --- Cart ---
  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) return prev.map((i) => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { product, quantity: 1 }];
    });
  };
  const increaseQty = (id: string) => setCart((prev) => prev.map((i) => i.product.id === id ? { ...i, quantity: i.quantity + 1 } : i));
  const decreaseQty = (id: string) => setCart((prev) => {
    const item = prev.find((i) => i.product.id === id);
    if (item && item.quantity <= 1) return prev.filter((i) => i.product.id !== id);
    return prev.map((i) => i.product.id === id ? { ...i, quantity: i.quantity - 1 } : i);
  });
  const removeFromCart = (id: string) => setCart((prev) => prev.filter((i) => i.product.id !== id));
  const clearCart = () => { setCart([]); setDiscount(0); };

  const subtotal = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const total = subtotal * (1 - discount / 100);

  // --- Checkout ---
  const handleConfirmPayment = (splitPayments: SplitPayment[], rawCustomerId?: string) => {
    // Handle "quick create customer" case (sentinel value __new__:name)
    let customerId = rawCustomerId;
    let customerName: string | undefined;

    if (rawCustomerId?.startsWith('__new__:')) {
      const name = rawCustomerId.slice('__new__:'.length);
      const newCustomer: Customer = {
        id: Date.now().toString(),
        name,
        phone: '',
        email: '',
        address: '',
        notes: '',
        createdAt: new Date(),
        totalSpent: 0,
        orderCount: 0,
      };
      setCustomers(prev => [...prev, newCustomer]);
      customerId = newCustomer.id;
      customerName = name;
    } else if (rawCustomerId) {
      customerName = customers.find(c => c.id === rawCustomerId)?.name;
    }

    const totalPaid = splitPayments.reduce((s, p) => s + p.amount, 0);
    const cashPayments = splitPayments.filter(p => p.method === 'especes');
    const changeDue = Math.max(0, cashPayments.reduce((s, p) => s + p.amount, 0) - (total - splitPayments.filter(p => p.method !== 'especes').reduce((s, p) => s + p.amount, 0)));

    const order: Order = {
      id: generateId(),
      items: cart,
      subtotal,
      discount,
      total,
      splitPayments,
      amountPaid: totalPaid,
      change: changeDue,
      customerId,
      customerName,
      createdAt: new Date(),
    };

    // Decrease stock
    setProducts((prev) => prev.map((p) => {
      const item = cart.find((i) => i.product.id === p.id);
      return item ? { ...p, stock: Math.max(0, p.stock - item.quantity) } : p;
    }));

    // Update customer stats
    if (customerId && !customerId.startsWith('__new__:')) {
      setCustomers(prev => prev.map(c =>
        c.id === customerId
          ? { ...c, totalSpent: c.totalSpent + total, orderCount: c.orderCount + 1 }
          : c
      ));
    } else if (rawCustomerId?.startsWith('__new__:')) {
      // Update the just-created customer
      setCustomers(prev => prev.map(c =>
        c.id === customerId
          ? { ...c, totalSpent: c.totalSpent + total, orderCount: c.orderCount + 1 }
          : c
      ));
    }

    setOrders((prev) => [...prev, order]);
    setLastOrder(order);
    setShowCheckout(false);
    clearCart();
  };

  // --- Products ---
  const handleAddProduct = (data: Omit<Product, 'id'>) => setProducts(prev => [...prev, { ...data, id: Date.now().toString() }]);
  const handleUpdateProduct = (p: Product) => {
    setProducts(prev => prev.map(x => x.id === p.id ? p : x));
    setCart(prev => prev.map(i => i.product.id === p.id ? { ...i, product: p } : i));
  };
  const handleDeleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    setCart(prev => prev.filter(i => i.product.id !== id));
  };

  // --- Customers ---
  const handleAddCustomer = (data: Omit<Customer, 'id' | 'createdAt' | 'totalSpent' | 'orderCount'>) => {
    setCustomers(prev => [...prev, { ...data, id: Date.now().toString(), createdAt: new Date(), totalSpent: 0, orderCount: 0 }]);
  };
  const handleUpdateCustomer = (c: Customer) => setCustomers(prev => prev.map(x => x.id === c.id ? c : x));
  const handleDeleteCustomer = (id: string) => setCustomers(prev => prev.filter(c => c.id !== id));

  const filtered = products.filter((p) => {
    const matchCat = activeCategory === 'Tous' || p.category === activeCategory;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });
  const cartQtyFor = (id: string) => cart.find((i) => i.product.id === id)?.quantity || 0;

  const TABS = [
    { id: 'caisse' as Tab, label: 'Caisse', icon: LayoutGrid },
    { id: 'historique' as Tab, label: 'Ventes', icon: History },
    { id: 'clients' as Tab, label: 'Clients', icon: Users },
    { id: 'produits' as Tab, label: 'Produits', icon: Settings },
  ];

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 text-white p-2 rounded-xl">
            <ShoppingBag size={20} />
          </div>
          <div>
            <h1 className="font-bold text-gray-900 text-lg leading-none">Ma Boutique</h1>
            <p className="text-xs text-gray-400 leading-none mt-0.5">Logiciel de caisse</p>
          </div>
        </div>
        <nav className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                ${tab === id ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              <Icon size={15} />
              {label}
            </button>
          ))}
        </nav>
      </header>

      <div className="flex-1 overflow-hidden flex">
        {tab === 'caisse' && (
          <>
            <div className="flex-1 flex flex-col overflow-hidden p-4 gap-3">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={search} onChange={(e) => setSearch(e.target.value)}
                    placeholder="Rechercher un produit..."
                    className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 bg-white" />
                </div>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 shrink-0">
                {CATEGORIES.map((cat) => (
                  <button key={cat} onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all
                      ${activeCategory === cat ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300'}`}>
                    {cat}
                  </button>
                ))}
              </div>
              <div className="flex-1 overflow-y-auto">
                {filtered.length === 0 ? (
                  <div className="text-center text-gray-400 py-16"><p>Aucun produit trouvé</p></div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 pb-2">
                    {filtered.map((product) => (
                      <ProductCard key={product.id} product={product} onAdd={addToCart} cartQty={cartQtyFor(product.id)} />
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="w-80 shrink-0 p-4 pl-0">
              <Cart items={cart} discount={discount} onIncrease={increaseQty} onDecrease={decreaseQty}
                onRemove={removeFromCart} onDiscountChange={setDiscount}
                onCheckout={() => setShowCheckout(true)} onClear={clearCart} />
            </div>
          </>
        )}

        {tab === 'historique' && (
          <div className="flex-1 p-4 overflow-hidden">
            <OrdersHistory orders={orders} onViewReceipt={setLastOrder} onClear={() => setOrders([])} />
          </div>
        )}

        {tab === 'clients' && (
          <div className="flex-1 p-4 overflow-hidden">
            <CustomerManager
              customers={customers}
              orders={orders}
              onAdd={handleAddCustomer}
              onUpdate={handleUpdateCustomer}
              onDelete={handleDeleteCustomer}
            />
          </div>
        )}

        {tab === 'produits' && (
          <div className="flex-1 p-4 overflow-hidden">
            <ProductManager products={products} onAdd={handleAddProduct} onUpdate={handleUpdateProduct} onDelete={handleDeleteProduct} />
          </div>
        )}
      </div>

      {showCheckout && (
        <CheckoutModal
          items={cart}
          total={total}
          customers={customers}
          onConfirm={handleConfirmPayment}
          onClose={() => setShowCheckout(false)}
        />
      )}
      {lastOrder && (
        <Receipt order={lastOrder} onClose={() => setLastOrder(null)} />
      )}
    </div>
  );
}
