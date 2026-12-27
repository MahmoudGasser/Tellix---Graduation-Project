import { createPortfolio, updatePortfolio, loadPortfolioById, loadPublicPortfolioById } from "./portfolioApi";
import { create } from "zustand";
import { nanoid } from "nanoid";
import { persist } from "zustand/middleware";
import { 
  type TemplateSchema, 
  validateSectionData,
  getDefaultSectionData 
} from "./template-schema";
import { 
  getTemplate, 
  getTemplateSchema,
  getDefaultTemplateData 
} from "./template-registry";


interface EditorState {
  currentTemplateId: string | null;
  currentSchema: TemplateSchema | null;
  
  portfolioData: Record<string, any>;
  
  activeSection: string | null;
  sectionsOrder: string[];
  isEditing: boolean;

  currentPortfolioId: number | null;
  isSaving: boolean;
  isLoadingFromServer: boolean;
  
  validationErrors: Record<string, string[]>;

  setTemplate: (templateId: string) => void;
  switchTemplate: (newTemplateId: string, migrateData?: boolean) => void;
  hydrateTemplate: (templateId: string) => void;
  
  setActiveSection: (section: string) => void;
  reorderSections: (newOrder: string[]) => void;
  
  updateSection: (sectionKey: string, data: Partial<any>) => void;
  updateField: (sectionKey: string, fieldKey: string, value: any) => void;
  
  addArrayItem: (sectionKey: string, fieldKey: string, defaultItem?: any) => void;
  removeArrayItem: (sectionKey: string, fieldKey: string, itemId: string) => void;
  updateArrayItem: (
    sectionKey: string, 
    fieldKey: string, 
    itemId: string, 
    data: Partial<any>
  ) => void;
  reorderArrayItems: (sectionKey: string, fieldKey: string, newOrder: string[]) => void;
  
  validateSection: (sectionKey: string) => boolean;
  validateAll: () => boolean;
  
  toggleEditing: () => void;
  
  resetToDefaults: () => void;
  
  exportData: () => string;
  importData: (jsonData: string) => boolean;

  saveToServer: () => Promise<{ success: boolean; id?: number }>;
  loadFromServer: (id: number) => Promise<boolean>;
  loadPublicFromServer: (id: number) => Promise<boolean>;
  setCurrentPortfolioId: (id: number | null) => void;
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set, get) => ({
      currentTemplateId: null,
      currentSchema: null,
      portfolioData: {},
      activeSection: null,
      sectionsOrder: [],
      isEditing: false,
      validationErrors: {},

      currentPortfolioId: null,
      isSaving: false,
      isLoadingFromServer: false,

      
      setTemplate: (templateId: string) => {
        const state = get();
        const template = getTemplate(templateId);
        
        if (!template) {
          console.error(`Template ${templateId} not found`);
          return;
        }

        const schema = template.schema;

        if (
          state.currentTemplateId === templateId && 
          state.portfolioData && 
          Object.keys(state.portfolioData).length > 0
        ) {
          return;
        }

        const defaultData = getDefaultTemplateData(schema);

        set({
          currentTemplateId: templateId,
          currentSchema: schema,
          portfolioData: defaultData,
          sectionsOrder: schema.defaultSectionOrder,
          activeSection: schema.defaultSectionOrder[0] || null,
          validationErrors: {},
        });
      },

      hydrateTemplate: (templateId: string) => {
        const template = getTemplate(templateId);
        if (!template) {
          console.error(`Template ${templateId} not found`);
          return;
        }

        const schema = template.schema;
        const existingData = get().portfolioData;
        const hasData = existingData && Object.keys(existingData).length > 0;

        set({
          currentTemplateId: templateId,
          currentSchema: schema,
          portfolioData: hasData ? existingData : getDefaultTemplateData(schema),
          sectionsOrder:
            get().sectionsOrder && get().sectionsOrder.length > 0
              ? get().sectionsOrder
              : schema.defaultSectionOrder,
          activeSection: schema.defaultSectionOrder[0] || null,
        });
      },

      switchTemplate: (newTemplateId: string, migrateData = false) => {
        const currentSchema = get().currentSchema;
        const currentData = get().portfolioData;
        const newTemplate = getTemplate(newTemplateId);
        
        if (!newTemplate) {
          console.error(`Template ${newTemplateId} not found`);
          return;
        }

        const newSchema = newTemplate.schema;
        let newData = getDefaultTemplateData(newSchema);

        if (migrateData && currentSchema) {
          Object.keys(newData).forEach(sectionKey => {
            if (currentData[sectionKey]) {
              newData[sectionKey] = {
                ...newData[sectionKey],
                ...currentData[sectionKey],
              };
            }
          });
        }

        set({
          currentTemplateId: newTemplateId,
          currentSchema: newSchema,
          portfolioData: newData,
          sectionsOrder: newSchema.defaultSectionOrder,
          activeSection: newSchema.defaultSectionOrder[0] || null,
          validationErrors: {},
        });
      },

      setActiveSection: (section: string) => {
        set({ activeSection: section });
      },

      reorderSections: (newOrder: string[]) => {
        set({ sectionsOrder: newOrder });
      },

      updateSection: (sectionKey: string, data: Partial<any>) => {
        set((state) => ({
          portfolioData: {
            ...state.portfolioData,
            [sectionKey]: {
              ...state.portfolioData[sectionKey],
              ...data,
            },
          },
        }));
      },

      updateField: (sectionKey: string, fieldKey: string, value: any) => {
        set((state) => ({
          portfolioData: {
            ...state.portfolioData,
            [sectionKey]: {
              ...state.portfolioData[sectionKey],
              [fieldKey]: value,
            },
          },
        }));
      },

      addArrayItem: (sectionKey: string, fieldKey: string, defaultItem?: any) => {
        const schema = get().currentSchema;
        if (!schema) return;

        const sectionSchema = schema.sections[sectionKey];
        if (!sectionSchema) return;

        const fieldSchema = sectionSchema.fields[fieldKey];
        if (!fieldSchema || fieldSchema.type !== 'array') return;

        let newItem: any = { id: nanoid() };
        
        if (defaultItem) {
          newItem = { ...newItem, ...defaultItem };
        } else if (fieldSchema.itemSchema) {
          Object.entries(fieldSchema.itemSchema).forEach(([key, field]: [string, any]) => {
            if (field.defaultValue !== undefined) {
              newItem[key] = field.defaultValue;
            } else {
              switch (field.type) {
                case 'text':
                case 'longText':
                  newItem[key] = 'New Item';
                  break;
                case 'image':
                  newItem[key] = '/placeholder.png';
                  break;
                case 'array':
                  newItem[key] = [];
                  break;
                default:
                  newItem[key] = '';
              }
            }
          });
        }

        set((state) => {
          const currentArray = state.portfolioData[sectionKey]?.[fieldKey] || [];
          return {
            portfolioData: {
              ...state.portfolioData,
              [sectionKey]: {
                ...state.portfolioData[sectionKey],
                [fieldKey]: [...currentArray, newItem],
              },
            },
          };
        });
      },

      removeArrayItem: (sectionKey: string, fieldKey: string, itemId: string) => {
        set((state) => {
          const currentArray = state.portfolioData[sectionKey]?.[fieldKey] || [];
          return {
            portfolioData: {
              ...state.portfolioData,
              [sectionKey]: {
                ...state.portfolioData[sectionKey],
                [fieldKey]: currentArray.filter((item: any) => item.id !== itemId),
              },
            },
          };
        });
      },

      updateArrayItem: (
        sectionKey: string,
        fieldKey: string,
        itemId: string,
        data: Partial<any>
      ) => {
        set((state) => {
          const currentArray = state.portfolioData[sectionKey]?.[fieldKey] || [];
          return {
            portfolioData: {
              ...state.portfolioData,
              [sectionKey]: {
                ...state.portfolioData[sectionKey],
                [fieldKey]: currentArray.map((item: any) =>
                  item.id === itemId ? { ...item, ...data } : item
                ),
              },
            },
          };
        });
      },

      reorderArrayItems: (sectionKey: string, fieldKey: string, newOrder: string[]) => {
        set((state) => {
          const currentArray = state.portfolioData[sectionKey]?.[fieldKey] || [];
          const reordered = newOrder
            .map(id => currentArray.find((item: any) => item.id === id))
            .filter(Boolean);
          
          return {
            portfolioData: {
              ...state.portfolioData,
              [sectionKey]: {
                ...state.portfolioData[sectionKey],
                [fieldKey]: reordered,
              },
            },
          };
        });
      },

      validateSection: (sectionKey: string) => {
        const schema = get().currentSchema;
        const data = get().portfolioData[sectionKey];
        
        if (!schema || !data) return false;

        const sectionSchema = schema.sections[sectionKey];
        if (!sectionSchema) return false;

        const { valid, errors } = validateSectionData(data, sectionSchema);
        
        set((state) => ({
          validationErrors: {
            ...state.validationErrors,
            [sectionKey]: errors,
          },
        }));

        return valid;
      },

      validateAll: () => {
        const schema = get().currentSchema;
        const data = get().portfolioData;
        
        if (!schema) return false;

        let allValid = true;
        const allErrors: Record<string, string[]> = {};

        Object.keys(schema.sections).forEach(sectionKey => {
          const sectionSchema = schema.sections[sectionKey];
          const sectionData = data[sectionKey];
          
          const { valid, errors } = validateSectionData(sectionData, sectionSchema);
          
          if (!valid) {
            allValid = false;
            allErrors[sectionKey] = errors;
          }
        });

        set({ validationErrors: allErrors });
        return allValid;
      },

      toggleEditing: () => {
        set((state) => ({ isEditing: !state.isEditing }));
      },

      resetToDefaults: () => {
        const templateId = get().currentTemplateId;
        if (!templateId) return;
        
        const schema = getTemplateSchema(templateId);
        if (!schema) return;

        const defaultData = getDefaultTemplateData(schema);
        
        set({
          portfolioData: defaultData,
          validationErrors: {},
        });
      },

      exportData: () => {
        const state = get();
        return JSON.stringify({
          templateId: state.currentTemplateId,
          data: state.portfolioData,
          sectionsOrder: state.sectionsOrder,
          version: state.currentSchema?.version,
        }, null, 2);
      },

      importData: (jsonData: string) => {
        try {
          const imported = JSON.parse(jsonData);
          
          if (!imported.templateId || !imported.data) {
            console.error('Invalid import data format');
            return false;
          }

          const template = getTemplate(imported.templateId);
          if (!template) {
            console.error(`Template ${imported.templateId} not found`);
            return false;
          }

          set({
            currentTemplateId: imported.templateId,
            currentSchema: template.schema,
            portfolioData: imported.data,
            sectionsOrder: imported.sectionsOrder || template.schema.defaultSectionOrder,
          });

          return true;
        } catch (error) {
          console.error('Failed to import data:', error);
          return false;
        }
      },

      setCurrentPortfolioId: (id) => set({ currentPortfolioId: id }),

      saveToServer: async () => {
        const state = get();
        if (!state.currentTemplateId) return { success: false };

        set({ isSaving: true });

        const payload = {
          templateId: state.currentTemplateId,
          data: JSON.stringify(state.portfolioData),
          sectionsOrder: JSON.stringify(state.sectionsOrder),
        };

        try {
          if (state.currentPortfolioId) {
            await updatePortfolio(state.currentPortfolioId, payload);
            set({ isSaving: false });
            return { success: true, id: state.currentPortfolioId };
          } else {
            const result = await createPortfolio(payload);
            set({ isSaving: false, currentPortfolioId: result.id });
            return { success: true, id: result.id };
          }
        } catch (err) {
          console.error(err);
          set({ isSaving: false });
          return { success: false };
        }
      },

      loadFromServer: async (id: number) => {
        set({ isLoadingFromServer: true });

        try {
          const portfolio = await loadPortfolioById(id);

          const parsedData = JSON.parse(portfolio.data);
          const parsedOrder = JSON.parse(portfolio.sectionsOrder);

          const template = getTemplate(portfolio.templateId);

          if (!template) throw new Error("Template not found");

          set({
            currentTemplateId: portfolio.templateId,
            currentSchema: template.schema,
            portfolioData: parsedData,
            sectionsOrder: parsedOrder,
            currentPortfolioId: portfolio.id,
            activeSection: template.schema.defaultSectionOrder[0],
            isLoadingFromServer: false,
          });

          return true;

        } catch (err) {
          console.error(err);
          set({ isLoadingFromServer: false });
          return false;
        }
      },

      loadPublicFromServer: async (id: number) => {
        set({ isLoadingFromServer: true });

        try {
          const portfolio = await loadPublicPortfolioById(id);

          const parsedData = JSON.parse(portfolio.data);
          const parsedOrder = JSON.parse(portfolio.sectionsOrder);

          const template = getTemplate(portfolio.templateId);

          if (!template) throw new Error("Template not found");

          set({
            currentTemplateId: portfolio.templateId,
            currentSchema: template.schema,
            portfolioData: parsedData,
            sectionsOrder: parsedOrder,
            currentPortfolioId: portfolio.id,
            activeSection: template.schema.defaultSectionOrder[0],
            isLoadingFromServer: false,
            isEditing: false, 
          });

          return true;
        } catch (err) {
          console.error(err);
          set({ isLoadingFromServer: false });
          return false;
        }
      },

    }),
    {
      name: 'portfolio-editor-storage',
      partialize: (state) => ({
        currentTemplateId: state.currentTemplateId,
        currentPortfolioId: state.currentPortfolioId,
        portfolioData: state.portfolioData,
        sectionsOrder: state.sectionsOrder,
      }),
    }
  )
);

export function useSectionData<T = any>(sectionKey: string): T | null {
  return useEditorStore((state) => state.portfolioData[sectionKey] as T) || null;
}

export function useArrayItems(sectionKey: string, fieldKey: string): any[] {
  return useEditorStore(
    (state) => state.portfolioData[sectionKey]?.[fieldKey] || []
  );
}
