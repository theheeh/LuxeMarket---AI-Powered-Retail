export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  images: string[];
  rating: number;
  reviews: number;
  stock: number;
  isNew?: boolean;
  isOnSale?: boolean;
  salePrice?: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  points: number;
  orders: Order[];
  phone?: string;
}

export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'shipped' | 'delivered';
}

export interface FilterState {
  search: string;
  category: string;
  sort: 'newest' | 'price-asc' | 'price-desc' | 'rating';
}