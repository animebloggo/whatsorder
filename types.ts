export enum OrderStatus {
  PENDING = 'Pending',
  CONFIRMED = 'Confirmed',
  SHIPPED = 'Shipped',
  OUT_FOR_DELIVERY = 'Out for Delivery',
  DELIVERED = 'Delivered',
  CANCELLED = 'Cancelled',
  NDR = 'NDR' // Non-Delivery Report
}

export interface Customer {
  id: string;
  name: string;
  phone: string; // E.164 format ideally
  email?: string;
}

export interface Order {
  id: string;
  customerId: string;
  amount: number;
  items: string; // Simplified for this app
  status: OrderStatus;
  date: string;
}

export interface WhatsAppConfig {
  accessToken: string;
  phoneNumberId: string;
  businessAccountId: string;
}

export interface Template {
  name: string;
  status: string; // APPROVED, REJECTED etc.
  language: string;
  id: string;
  components: any[];
}

export interface MessageLog {
  id: string;
  timestamp: number;
  orderId: string;
  customerName: string;
  status: 'sent' | 'failed';
  templateName: string;
  error?: string;
}

export interface TemplateMapping {
  [key: string]: string; // OrderStatus -> TemplateName
}