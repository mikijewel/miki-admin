// src/types/dashboard.ts
export interface StatCardProps {
  title: string;
  value: string | number;
  icon: any;
  trend?: number;
  subtitle?: string;
  iconColor?: string;
  bgColor?: string;
}

export interface DashboardStats {
  totalSales: {
    value: number;
    trend: number;
    todayCount: number;
  };
  newUsers: {
    value: number;
    todayCount: number;
    trend: number;
  };
  totalOrders: {
    value: number;
    trend: number;
    subtitle: string;
  };
}

export interface TopCustomer {
  _id: string;
  user: {
    firstName: string;
    lastName: string;
  };
  totalAmount: number;
  orderCount: number;
}

export interface RecentActivityType {
  _id: string;
  user: {
    firstName: string;
    lastName: string;
  };
  amount: number;
  createdAt: string;
  status: string;
}

export interface DashboardData {
  stats: DashboardStats;
  topCustomers: TopCustomer[];
  recentActivity: RecentActivityType[];
}
