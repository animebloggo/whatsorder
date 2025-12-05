import React, { useState } from 'react';
import { Template, WhatsAppConfig, OrderStatus, TemplateMapping } from '../types';
import { fetchTemplates } from '../services/whatsapp';
import { mapTemplatesWithAI } from '../services/gemini';
import { RefreshCw, Sparkles, Check, Link as LinkIcon, AlertTriangle } from 'lucide-react';
import { ORDER_STATUSES } from '../constants';

interface TemplatesProps {
  config: WhatsAppConfig;
  templates: Template[];
  mapping: TemplateMapping;
  onUpdateTemplates: (t: Template[]) => void;
  onUpdateMapping: (m: TemplateMapping) => void;
}

export const Templates: React.FC<TemplatesProps> = ({ 
  config, 
  templates, 
  mapping, 
  onUpdateTemplates,
  onUpdateMapping
}) => {
  const [loading, setLoading] = useState(false);
  const [mappingLoading, setMappingLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSync = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTemplates(config);
      onUpdateTemplates(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAIMap = async () => {
    if (templates.length === 0) {
      setError("Sync templates from WhatsApp first.");
      return;
    }
    setMappingLoading(true);
    try {
      const newMapping = await mapTemplatesWithAI(templates);
      // Merge with existing mapping to not lose manual overrides if they exist and AI returns partials
      onUpdateMapping({ ...mapping, ...newMapping });
    } catch (e: any) {
      setError("AI Mapping failed: " + e.message);
    } finally {
      setMappingLoading(false);
    }
  };

  const handleManualMapChange = (status: string, templateName: string) => {
    onUpdateMapping({ ...mapping, [status]: templateName });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Message Templates</h2>
          <p className="text-slate-500 text-sm">Sync from Meta Business Manager and map to order statuses.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleSync}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-md hover:bg-slate-50 text-slate-700 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            {loading ? 'Syncing...' : 'Sync Templates'}
          </button>
          
          <button 
            onClick={handleAIMap}
            disabled={mappingLoading || templates.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50"
          >
            <Sparkles size={16} />
            {mappingLoading ? 'Thinking...' : 'AI Auto-Map'}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-600 border border-red-200 rounded-md flex items-center gap-2">
          <AlertTriangle size={18} />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Mapping Section */}
        <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow-sm border border-slate-200 h-fit">
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <LinkIcon size={18} className="text-blue-500" />
            Status Automation
          </h3>
          <div className="space-y-4">
            {ORDER_STATUSES.map(status => (
              <div key={status} className="group">
                <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
                  When Order is {status}
                </label>
                <select
                  value={mapping[status] || ''}
                  onChange={(e) => handleManualMapChange(status, e.target.value)}
                  className="w-full text-sm border-slate-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">-- No Notification --</option>
                  {templates.map(t => (
                    <option key={t.name} value={t.name}>
                      {t.name} ({t.language})
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* Template List Section */}
        <div className="lg:col-span-2">
          {templates.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-lg border-2 border-dashed border-slate-200">
              <RefreshCw className="h-8 w-8 mx-auto text-slate-300 mb-2" />
              <p className="text-slate-500">No templates found. Click "Sync Templates" to fetch from Meta.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {templates.map((t, idx) => (
                <div key={`${t.name}-${idx}`} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-slate-800">{t.name}</h4>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      t.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {t.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 font-mono bg-slate-50 p-2 rounded mb-2">
                    {t.components.find((c: any) => c.type === 'BODY')?.text || "No text body"}
                  </p>
                  <div className="flex gap-2 text-xs text-slate-400">
                    <span>Language: {t.language}</span>
                    <span>ID: {t.id}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};