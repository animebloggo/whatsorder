import { OrderStatus } from './types';

export const ORDER_STATUSES = Object.values(OrderStatus);

export const DEFAULT_MAPPING_PROMPT = `
You are an expert at matching e-commerce order statuses to WhatsApp notification templates.
I will provide a list of order statuses and a list of available WhatsApp templates (with their names and content snippets).
Your task is to create a JSON mapping where the keys are the Order Statuses and the values are the best matching Template Name.
If no suitable template exists for a status, map it to null or empty string.

Return ONLY the JSON object.
`;

export const APP_STORAGE_KEYS = {
  CUSTOMERS: 'woc_customers',
  ORDERS: 'woc_orders',
  CONFIG: 'woc_config',
  LOGS: 'woc_logs',
  TEMPLATES: 'woc_templates',
  MAPPINGS: 'woc_mappings',
};