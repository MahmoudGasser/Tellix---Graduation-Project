

export type FieldType = 
  | 'text' 
  | 'longText' 
  | 'richText' 
  | 'image' 
  | 'link' 
  | 'email'
  | 'color'
  | 'iconList'
  | 'array';

export interface Field {
  type: FieldType;
  label: string;
  required?: boolean;
  defaultValue?: any;
  placeholder?: string;
  // For array fields
  itemSchema?: Record<string, Field>;
  maxItems?: number;
  minItems?: number;
}

export interface SectionSchema {
  name: string;
  label: string;
  icon?: string;
  fields: Record<string, Field>;
  component?: string;
  removable?: boolean;
  reorderable?: boolean;
}

export interface TemplateSchema {
  id: string;
  name: string;
  description: string;
  thumbnail?: string;
  version: string;
  sections: Record<string, SectionSchema>;
  defaultSectionOrder: string[];
  globalSettings?: {
    theme?: {
      primaryColor?: string;
      secondaryColor?: string;
      fontFamily?: string;
    };
    meta?: {
      title?: string;
      description?: string;
    };
  };
}



export function validateSectionData(
  data: any,
  schema: SectionSchema
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  Object.entries(schema.fields).forEach(([fieldKey, fieldSchema]) => {
    const value = data[fieldKey];

    // Check required fields
    if (fieldSchema.required && (value === undefined || value === null || value === '')) {
      errors.push(`Field "${fieldSchema.label}" is required`);
    }

    // Type validation
    if (value !== undefined && value !== null) {
      switch (fieldSchema.type) {
        case 'email':
          if (typeof value === 'string' && !value.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
            errors.push(`Field "${fieldSchema.label}" must be a valid email`);
          }
          break;
        case 'link':
          if (
            typeof value === 'string' &&
            !value.match(/^(https?:\/\/|\/|#|mailto:)/)
          ) {
            errors.push(`Field "${fieldSchema.label}" must be a valid URL`);
          }
          break;
        case 'array':
          if (!Array.isArray(value)) {
            errors.push(`Field "${fieldSchema.label}" must be an array`);
          } else {
            if (fieldSchema.minItems && value.length < fieldSchema.minItems) {
              errors.push(`Field "${fieldSchema.label}" must have at least ${fieldSchema.minItems} items`);
            }
            if (fieldSchema.maxItems && value.length > fieldSchema.maxItems) {
              errors.push(`Field "${fieldSchema.label}" must have at most ${fieldSchema.maxItems} items`);
            }
          }
          break;
      }
    }
  });

  return { valid: errors.length === 0, errors };
}



export function getDefaultSectionData(schema: SectionSchema): any {
  const data: any = {};

  Object.entries(schema.fields).forEach(([key, field]) => {
    if (field.defaultValue !== undefined) {
      data[key] = field.defaultValue;
    } else {
      switch (field.type) {
        case 'text':
        case 'longText':
        case 'richText':
        case 'email':
        case 'link':
          data[key] = '';
          break;
        case 'image':
          data[key] = '/placeholder.png';
          break;
        case 'color':
          data[key] = '#000000';
          break;
        case 'array':
          data[key] = [];
          break;
        case 'iconList':
          data[key] = [];
          break;
        default:
          data[key] = null;
      }
    }
  });

  return data;
}
