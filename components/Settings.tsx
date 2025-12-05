import React, { useState } from 'react';
import { WhatsAppConfig } from '../types';
import { Save, AlertCircle } from 'lucide-react';

interface SettingsProps {
  config: WhatsAppConfig;
  onSave: (config: WhatsAppConfig) => void;
}

export const Settings: React.FC<SettingsProps> = ({ config, onSave }) => {
  const [formData, setFormData] = useState<WhatsAppConfig>(config);
  const [status, setStatus] = useState<'idle' | 'saved'>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setStatus('idle');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    setStatus('saved');
    setTimeout(() => setStatus('idle'), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-sm border border-slate-100">
      <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
        WhatsApp Cloud API Configuration
      </h2>

      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-8">
        <div className="flex">
          <div className="flex-shrink-0">
            <AlertCircle className="h-5 w-5 text-blue-500" />
          </div>
          <div className="ml-3">
            <p className="text-sm text-blue-700">
              You need a Meta for Developers account to get these credentials. 
              Go to the <strong>WhatsApp > API Setup</strong> section of your app dashboard.
              <br/>
              Since this is a client-side app, ensure your token has the correct permissions (whatsapp_business_messaging, whatsapp_business_management).
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Phone Number ID
          </label>
          <input
            type="text"
            name="phoneNumberId"
            required
            value={formData.phoneNumberId}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
            placeholder="e.g. 1045..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            WhatsApp Business Account ID
          </label>
          <input
            type="text"
            name="businessAccountId"
            required
            value={formData.businessAccountId}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
            placeholder="e.g. 1093..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Access Token (System User or Temporary)
          </label>
          <input
            type="password"
            name="accessToken"
            required
            value={formData.accessToken}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
            placeholder="EAAG..."
          />
        </div>

        <div className="pt-4">
          <button
            type="submit"
            className="flex items-center justify-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors w-full sm:w-auto"
          >
            <Save size={18} />
            {status === 'saved' ? 'Saved Successfully' : 'Save Configuration'}
          </button>
        </div>
      </form>
    </div>
  );
};