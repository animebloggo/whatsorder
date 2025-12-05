import { WhatsAppConfig, Template } from '../types';

const GRAPH_API_VERSION = 'v19.0';
const BASE_URL = `https://graph.facebook.com/${GRAPH_API_VERSION}`;

export const fetchTemplates = async (config: WhatsAppConfig): Promise<Template[]> => {
  if (!config.accessToken || !config.businessAccountId) {
    throw new Error("Missing configuration");
  }

  const response = await fetch(`${BASE_URL}/${config.businessAccountId}/message_templates?limit=100`, {
    headers: {
      'Authorization': `Bearer ${config.accessToken}`
    }
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'Failed to fetch templates');
  }

  const data = await response.json();
  return data.data || [];
};

export const sendTemplateMessage = async (
  config: WhatsAppConfig,
  to: string,
  templateName: string,
  languageCode: string = 'en_US',
  variables: any[] = [] // Simplified for now, just body variables
): Promise<any> => {
  
  if (!config.accessToken || !config.phoneNumberId) {
    throw new Error("Missing configuration");
  }

  // Basic structure for a template message
  const body = {
    messaging_product: "whatsapp",
    to: to,
    type: "template",
    template: {
      name: templateName,
      language: {
        code: languageCode
      },
      // In a real app, we'd need sophisticated mapping for header/body/button params
      // For this simple version, we assume the template doesn't require complex params or just send none
      // If params are needed, they should be passed in 'components'
    }
  };

  const response = await fetch(`${BASE_URL}/${config.phoneNumberId}/messages`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${config.accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'Failed to send message');
  }

  return await response.json();
};