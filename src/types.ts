export type UserRole = 'admin' | 'customer';

export interface UserProfile {
  uid: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
}

export type Category = 'tacos' | 'drinks' | 'sides';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string;
  stock: number;
}

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'delivered' | 'cancelled';

export interface OrderItem {
  menuId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  items: OrderItem[];
  status: OrderStatus;
  total: number;
  createdAt: any;
}
