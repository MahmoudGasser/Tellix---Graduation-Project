import { type TemplateSchema } from './template-schema';
import type { ComponentType } from 'react';
import { template1Schema } from './schemas/template1-schema';
import { template1DefaultData } from '../../template-1/template1-default-data';
import { template2Schema } from './schemas/template2-schema';

import { template2DefaultData } from '../../template-2/template2-default-data';



export interface TemplateDefinition {
  schema: TemplateSchema;
  defaultData: any;
  loader: () => Promise<{ default: ComponentType<any> }>;
  previewComponent?: string;
  enabled: boolean;
  tags: string[];
}

export const templateRegistry: Record<string, TemplateDefinition> = {
    'dark-portfolio-v1': {
    schema: template1Schema,
    defaultData: template1DefaultData,
    loader: () => import('../../template-1/Template1'),
    enabled: true,
    tags: ['dark', 'modern', '3d'],
  },
  'light-modern-portfolio-v2': {
    schema: template2Schema,
    defaultData: template2DefaultData,
    loader: () => import('../../template-2/Template2'),
    enabled: true,
    tags: ['light', 'clean', 'glassmorphism'],
  },
};


export function getTemplate(templateId: string): TemplateDefinition | null {
  return templateRegistry[templateId] || null;
}

export function getAllTemplates(): TemplateDefinition[] {
  return Object.values(templateRegistry).filter(t => t.enabled);
}

export function getTemplatesByTag(tag: string): TemplateDefinition[] {
  return getAllTemplates().filter(t => t.tags.includes(tag));
}

export function getTemplateSchema(templateId: string): TemplateSchema | null {
  const template = getTemplate(templateId);
  return template ? template.schema : null;
}



export function getDefaultTemplateData(schema: TemplateSchema): any {
  const templateEntry = Object.entries(templateRegistry).find(
    ([_, template]) => template.schema.id === schema.id
  );

  if (templateEntry && templateEntry[1].defaultData) {
    return JSON.parse(JSON.stringify(templateEntry[1].defaultData));
  }

  console.warn(`No default data found for template ${schema.id}, generating from schema`);
  return generateDataFromSchema(schema);
}


function generateDataFromSchema(schema: TemplateSchema): any {
  const data: any = {};

  Object.entries(schema.sections).forEach(([sectionKey, sectionSchema]) => {
    data[sectionKey] = getDefaultSectionData(sectionSchema);
  });

  return data;
}

function getDefaultSectionData(sectionSchema: any): any {
  const data: any = {};

  Object.entries(sectionSchema.fields).forEach(([fieldKey, field]: [string, any]) => {
    if (field.defaultValue !== undefined) {
      data[fieldKey] = field.defaultValue;
    } else {
      switch (field.type) {
        case 'text':
        case 'longText':
        case 'richText':
          data[fieldKey] = '';
          break;
        case 'email':
          data[fieldKey] = 'contact@example.com';
          break;
        case 'link':
          data[fieldKey] = '#';
          break;
        case 'image':
          data[fieldKey] = '/placeholder.png';
          break;
        case 'color':
          data[fieldKey] = '#000000';
          break;
        case 'array':
          data[fieldKey] = [];
          break;
        default:
          data[fieldKey] = null;
      }
    }
  });

  return data;
}



export function migrateTemplateData(
  sourceData: any,
  sourceSchema: TemplateSchema,
  targetSchema: TemplateSchema
): any {
  const migratedData: any = {};

  Object.entries(targetSchema.sections).forEach(([sectionKey, sectionSchema]) => {
    if (sourceData[sectionKey]) {
      migratedData[sectionKey] = { ...sourceData[sectionKey] };
    } else {
      migratedData[sectionKey] = getDefaultSectionData(sectionSchema);
    }
  });

  return migratedData;
}
