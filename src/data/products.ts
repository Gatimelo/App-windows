import type { Product } from '../types';

export const CATEGORIES = ['Tous', 'Boissons', 'Nourriture', 'Snacks', 'Desserts', 'Autres'];

export const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Café Expresso', price: 1.50, category: 'Boissons', emoji: '☕', stock: 100 },
  { id: '2', name: 'Café Crème', price: 2.00, category: 'Boissons', emoji: '☕', stock: 100 },
  { id: '3', name: 'Thé Noir', price: 1.80, category: 'Boissons', emoji: '🍵', stock: 100 },
  { id: '4', name: 'Jus d\'Orange', price: 3.50, category: 'Boissons', emoji: '🍊', stock: 50 },
  { id: '5', name: 'Coca-Cola', price: 2.50, category: 'Boissons', emoji: '🥤', stock: 80 },
  { id: '6', name: 'Eau Minérale', price: 1.00, category: 'Boissons', emoji: '💧', stock: 200 },
  { id: '7', name: 'Sandwich Jambon', price: 4.50, category: 'Nourriture', emoji: '🥪', stock: 30 },
  { id: '8', name: 'Sandwich Thon', price: 4.80, category: 'Nourriture', emoji: '🥪', stock: 30 },
  { id: '9', name: 'Quiche Lorraine', price: 5.50, category: 'Nourriture', emoji: '🥧', stock: 20 },
  { id: '10', name: 'Salade César', price: 8.00, category: 'Nourriture', emoji: '🥗', stock: 15 },
  { id: '11', name: 'Chips Salées', price: 1.50, category: 'Snacks', emoji: '🍟', stock: 60 },
  { id: '12', name: 'Cacahuètes', price: 1.20, category: 'Snacks', emoji: '🥜', stock: 60 },
  { id: '13', name: 'Barre Chocolatée', price: 1.80, category: 'Snacks', emoji: '🍫', stock: 40 },
  { id: '14', name: 'Croissant', price: 1.20, category: 'Desserts', emoji: '🥐', stock: 25 },
  { id: '15', name: 'Pain au Chocolat', price: 1.50, category: 'Desserts', emoji: '🥐', stock: 25 },
  { id: '16', name: 'Tarte aux Pommes', price: 3.80, category: 'Desserts', emoji: '🥧', stock: 12 },
  { id: '17', name: 'Muffin', price: 2.50, category: 'Desserts', emoji: '🧁', stock: 20 },
  { id: '18', name: 'Chewing-gum', price: 0.80, category: 'Autres', emoji: '🌿', stock: 100 },
];
