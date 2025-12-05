import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { LayoutDashboard, Users, Settings as SettingsIcon, MessageSquare, ShoppingBag } from 'lucide-react';
import { Settings } from './components/Settings';
import { Customers } from './components/Customers';
import { Orders } from './components/Orders';
import { Templates } from './components/Templates';
import { Logs } from './components/Logs';
import { 
  WhatsAppConfig, 
  Customer, 
  Order, 
  Template, 
  TemplateMapping, 
  MessageLog, 
  OrderStatus 
} from './types';
import { APP_STORAGE_KEYS } from './constants';
import { storage } from './services/storage';
import { sendTemplateMessage } from './services/whatsapp';

const App = () => {
  // Application State
  const [config, setConfig] = useState<WhatsAppConfig>(
    storage.get(APP_STORAGE_KEYS.CONFIG, { accessToken: '', phoneNumberId: '', businessAccountId: '' })
  );
  const [customers, setCustomers] = useState<Customer[]>(
    storage.get(APP_STORAGE_KEYS.CUSTOMERS, [])
  );
  const [orders, setOrders] = useState<Order[]>(
    storage.get(APP_STORAGE_KEYS.ORDERS, [])
  );
  const [templates, setTemplates] = useState<Template[]>(
    storage.get(APP_STORAGE_KEYS.TEMPLATES, [])
  );
  const [mapping, setMapping] = useState<TemplateMapping>(
    storage.get(APP_STORAGE_KEYS.MAPPINGS, {})
  );
  const [logs, setLogs] = useState<MessageLog[]>(
    storage.get(APP_STORAGE_KEYS.LOGS, [])
  );

  // Persistence Effects
  useEffect(() => storage.set(APP_STORAGE_KEYS.CONFIG, config), [config]);
  useEffect(() => storage.set(APP_STORAGE_KEYS.CUSTOMERS, customers), [customers]);
  useEffect(() => storage.set(APP_STORAGE_KEYS.ORDERS, orders), [orders]);
  useEffect(() => storage.set(APP_STORAGE_KEYS.TEMPLATES, templates), [templates]);
  useEffect(() => storage.set(APP_STORAGE_KEYS.MAPPINGS, mapping), [mapping]);
  useEffect(() => storage.set(APP_STORAGE_KEYS.LOGS, logs), [logs]);

  // Handlers
  const handleAddCustomer = (c: Customer) => setCustomers(prev => [...prev, c]);
  const handleDeleteCustomer = (id: string) => setCustomers(prev => prev.filter(c => c.id !== id));
  
  const handleAddOrder = (o: Order) => setOrders(prev => [...prev, o]);
  
  const handleUpdateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    // 1. Update Order Status
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    // Only update if changed
    if (order.status === newStatus) return;

    const updatedOrders = orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
    setOrders(updatedOrders);

    // 2. Check for automation
    const templateName = mapping[newStatus];
    if (templateName) {
      const customer = customers.find(c => c.id === order.customerId);
      if (customer && customer.phone) {
        try {
          await sendTemplateMessage(config, customer.phone, templateName);
          
          // Log Success
          const newLog: MessageLog = {
            id: Date.now().toString(),
            timestamp: Date.now(),
            orderId: order.id,
            customerName: customer.name,
            status: 'sent',
            templateName
          };
          setLogs(prev => [newLog, ...prev]);

        } catch (error: any) {
          // Log Failure
          const errorLog: MessageLog = {
            id: Date.now().toString(),
            timestamp: Date.now(),
            orderId: order.id,
            customerName: customer.name,
            status: 'failed',
            templateName,
            error: error.message
          };
          setLogs(prev => [errorLog, ...prev]);
          alert(`Failed to send WhatsApp notification: ${error.message}`);
        }
      }
    }
  };

  const NavItem = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => (
    <NavLink 
      to={to} 
      className={({ isActive }) => 
        `flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${
          isActive 
            ? 'bg-blue-50 text-blue-600 font-medium' 
            : 'text-slate-600 hover:bg-slate-50'
        }`
      }
    >
      <Icon size={20} />
      <span>{label}</span>
    </NavLink>
  );

  return (
    <HashRouter>
      <div className="flex min-h-screen bg-slate-50">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col fixed h-full z-10">
          <div className="p-6 border-b border-slate-100">
            <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <span className="bg-green-500 text-white p-1 rounded">WC</span>
              WhatsOrder
            </h1>
          </div>
          <nav className="flex-1 p-4 space-y-1">
            <NavItem to="/orders" icon={ShoppingBag} label="Orders" />
            <NavItem to="/customers" icon={Users} label="Customers" />
            <NavItem to="/templates" icon={LayoutDashboard} label="Templates" />
            <NavItem to="/logs" icon={MessageSquare} label="Message Logs" />
            <NavItem to="/settings" icon={SettingsIcon} label="Settings" />
          </nav>
          <div className="p-4 border-t border-slate-100">
            <div className="bg-slate-50 p-3 rounded-lg text-xs text-slate-500">
              <p className="font-medium text-slate-700 mb-1">Status</p>
              {config.accessToken ? (
                <span className="text-green-600 flex items-center gap-1">● API Configured</span>
              ) : (
                <span className="text-red-500 flex items-center gap-1">● API Missing</span>
              )}
            </div>
          </div>
        </aside>

        {/* Mobile Nav (Bottom) */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-2 z-50">
            <NavLink to="/orders" className={({isActive}) => `p-2 ${isActive ? 'text-blue-600' : 'text-slate-400'}`}><ShoppingBag /></NavLink>
            <NavLink to="/customers" className={({isActive}) => `p-2 ${isActive ? 'text-blue-600' : 'text-slate-400'}`}><Users /></NavLink>
            <NavLink to="/templates" className={({isActive}) => `p-2 ${isActive ? 'text-blue-600' : 'text-slate-400'}`}><LayoutDashboard /></NavLink>
            <NavLink to="/settings" className={({isActive}) => `p-2 ${isActive ? 'text-blue-600' : 'text-slate-400'}`}><SettingsIcon /></NavLink>
        </nav>

        {/* Main Content */}
        <main className="flex-1 md:ml-64 p-4 md:p-8 pb-20 md:pb-8 max-w-7xl mx-auto w-full">
          <Routes>
            <Route path="/" element={<Navigate to="/orders" replace />} />
            
            <Route path="/orders" element={
              <Orders 
                orders={orders} 
                customers={customers} 
                mapping={mapping}
                onAdd={handleAddOrder} 
                onUpdateStatus={handleUpdateOrderStatus} 
              />
            } />
            
            <Route path="/customers" element={
              <Customers 
                customers={customers} 
                onAdd={handleAddCustomer} 
                onDelete={handleDeleteCustomer} 
              />
            } />
            
            <Route path="/templates" element={
              <Templates 
                config={config} 
                templates={templates} 
                mapping={mapping}
                onUpdateTemplates={setTemplates}
                onUpdateMapping={setMapping}
              />
            } />
            
            <Route path="/logs" element={<Logs logs={logs} />} />
            
            <Route path="/settings" element={
              <Settings config={config} onSave={setConfig} />
            } />
          </Routes>
        </main>
      </div>
    </HashRouter>
  );
};

export default App;