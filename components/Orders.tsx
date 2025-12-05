import React, { useState } from 'react';
import { Order, Customer, OrderStatus, TemplateMapping } from '../types';
import { ORDER_STATUSES } from '../constants';
import { Plus, Package, Truck, CheckCircle, XCircle, AlertCircle, ShoppingBag } from 'lucide-react';

interface OrdersProps {
  orders: Order[];
  customers: Customer[];
  mapping: TemplateMapping;
  onAdd: (o: Order) => void;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
}

const getStatusIcon = (status: OrderStatus) => {
  switch (status) {
    case OrderStatus.PENDING: return <AlertCircle size={16} className="text-yellow-500" />;
    case OrderStatus.CONFIRMED: return <CheckCircle size={16} className="text-blue-500" />;
    case OrderStatus.SHIPPED: return <Package size={16} className="text-purple-500" />;
    case OrderStatus.OUT_FOR_DELIVERY: return <Truck size={16} className="text-orange-500" />;
    case OrderStatus.DELIVERED: return <CheckCircle size={16} className="text-green-500" />;
    case OrderStatus.CANCELLED: return <XCircle size={16} className="text-red-500" />;
    case OrderStatus.NDR: return <AlertCircle size={16} className="text-red-600" />;
    default: return <Package size={16} />;
  }
};

const getStatusColor = (status: OrderStatus) => {
  switch (status) {
    case OrderStatus.PENDING: return 'bg-yellow-50 text-yellow-700 border-yellow-200';
    case OrderStatus.CONFIRMED: return 'bg-blue-50 text-blue-700 border-blue-200';
    case OrderStatus.SHIPPED: return 'bg-purple-50 text-purple-700 border-purple-200';
    case OrderStatus.OUT_FOR_DELIVERY: return 'bg-orange-50 text-orange-700 border-orange-200';
    case OrderStatus.DELIVERED: return 'bg-green-50 text-green-700 border-green-200';
    case OrderStatus.CANCELLED: return 'bg-red-50 text-red-700 border-red-200';
    case OrderStatus.NDR: return 'bg-red-100 text-red-800 border-red-300';
    default: return 'bg-slate-50 text-slate-700';
  }
};

export const Orders: React.FC<OrdersProps> = ({ orders, customers, mapping, onAdd, onUpdateStatus }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newOrder, setNewOrder] = useState({ customerId: '', items: '', amount: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrder.customerId || !newOrder.items) return;

    onAdd({
      id: Date.now().toString(),
      customerId: newOrder.customerId,
      items: newOrder.items,
      amount: parseFloat(newOrder.amount) || 0,
      status: OrderStatus.PENDING,
      date: new Date().toISOString()
    });
    setNewOrder({ customerId: '', items: '', amount: '' });
    setIsAdding(false);
  };

  // Sort orders by date descending
  const sortedOrders = [...orders].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Orders</h2>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          disabled={customers.length === 0}
          className="bg-blue-600 text-white px-4 py-2 rounded-md flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50"
        >
          <Plus size={18} /> New Order
        </button>
      </div>

      {isAdding && (
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 animate-fade-in">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="col-span-1 md:col-span-1">
              <label className="block text-xs font-medium text-slate-500 mb-1">Customer</label>
              <select 
                value={newOrder.customerId}
                onChange={e => setNewOrder({...newOrder, customerId: e.target.value})}
                className="w-full px-3 py-2 border rounded-md"
                required
              >
                <option value="">Select Customer</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="col-span-1 md:col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1">Items</label>
              <input 
                placeholder="e.g. 2x Red T-Shirt" 
                value={newOrder.items}
                onChange={e => setNewOrder({...newOrder, items: e.target.value})}
                className="w-full px-3 py-2 border rounded-md"
                required 
              />
            </div>
            <div className="col-span-1 md:col-span-1 flex gap-2">
               <div className="flex-1">
                <label className="block text-xs font-medium text-slate-500 mb-1">Amount</label>
                <input 
                  type="number"
                  placeholder="0.00" 
                  value={newOrder.amount}
                  onChange={e => setNewOrder({...newOrder, amount: e.target.value})}
                  className="w-full px-3 py-2 border rounded-md"
                />
               </div>
               <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-700 h-[42px] mt-auto">Create</button>
            </div>
          </form>
        </div>
      )}

      {orders.length === 0 ? (
         <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-slate-200">
           <ShoppingBag className="h-12 w-12 mx-auto text-slate-200 mb-3" />
           <p className="text-slate-500">No orders yet.</p>
         </div>
      ) : (
        <div className="grid gap-4">
          {sortedOrders.map(order => {
            const customer = customers.find(c => c.id === order.customerId);
            const mappedTemplate = mapping[order.status];
            
            return (
              <div key={order.id} className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-slate-800">#{order.id.slice(-6)}</span>
                    <span className="text-slate-400 text-sm">by {customer?.name || 'Unknown'}</span>
                    <span className="text-slate-300 mx-1">•</span>
                    <span className="text-slate-400 text-sm">{new Date(order.date).toLocaleDateString()}</span>
                  </div>
                  <div className="text-slate-600 mb-2">{order.items}</div>
                  <div className="font-medium text-slate-900">${order.amount.toFixed(2)}</div>
                </div>

                <div className="flex flex-col items-end gap-2 w-full md:w-auto">
                   <div className="flex items-center gap-3 w-full md:w-auto">
                     {mappedTemplate && (
                       <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded border border-slate-200 hidden md:inline-block" title={`Will send template: ${mappedTemplate}`}>
                         Auto-msg active
                       </span>
                     )}
                     <select 
                       value={order.status}
                       onChange={(e) => onUpdateStatus(order.id, e.target.value as OrderStatus)}
                       className={`px-3 py-1.5 rounded-full text-sm font-medium border cursor-pointer outline-none focus:ring-2 focus:ring-offset-1 ${getStatusColor(order.status)}`}
                     >
                       {ORDER_STATUSES.map(s => (
                         <option key={s} value={s}>{s}</option>
                       ))}
                     </select>
                   </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};