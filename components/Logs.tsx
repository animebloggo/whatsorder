import React from 'react';
import { MessageLog } from '../types';
import { MessageSquare, Check, AlertOctagon } from 'lucide-react';

interface LogsProps {
  logs: MessageLog[];
}

export const Logs: React.FC<LogsProps> = ({ logs }) => {
  const sortedLogs = [...logs].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="space-y-6">
       <h2 className="text-2xl font-bold text-slate-800">Notification Logs</h2>
       
       <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
         {sortedLogs.length === 0 ? (
           <div className="p-8 text-center text-slate-500">
             No messages sent yet.
           </div>
         ) : (
           <table className="w-full text-left">
             <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold">
               <tr>
                 <th className="px-6 py-3">Time</th>
                 <th className="px-6 py-3">Customer</th>
                 <th className="px-6 py-3">Template</th>
                 <th className="px-6 py-3">Status</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-slate-100">
               {sortedLogs.map(log => (
                 <tr key={log.id} className="hover:bg-slate-50">
                   <td className="px-6 py-4 text-slate-600 text-sm">
                     {new Date(log.timestamp).toLocaleString()}
                   </td>
                   <td className="px-6 py-4 font-medium text-slate-800">
                     {log.customerName}
                     <div className="text-xs text-slate-400 font-normal">Order #{log.orderId.slice(-6)}</div>
                   </td>
                   <td className="px-6 py-4 text-slate-600 font-mono text-xs">
                     {log.templateName}
                   </td>
                   <td className="px-6 py-4">
                     {log.status === 'sent' ? (
                       <span className="flex items-center gap-1 text-green-600 text-sm font-medium">
                         <Check size={14} /> Sent
                       </span>
                     ) : (
                       <span className="flex items-center gap-1 text-red-600 text-sm font-medium" title={log.error}>
                         <AlertOctagon size={14} /> Failed
                       </span>
                     )}
                   </td>
                 </tr>
               ))}
             </tbody>
           </table>
         )}
       </div>
    </div>
  );
};