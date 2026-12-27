import { type ComponentType } from "react";
import { useEditorStore, useSectionData } from "./universal-store";


interface SectionWrapperProps {
  sectionKey: string;
  children: (props: {
    data: any;
    isEditing: boolean;
    updateField: (fieldKey: string, value: any) => void;
    updateSection: (data: Partial<any>) => void;
    addArrayItem: (fieldKey: string, defaultItem?: any) => void;
    removeArrayItem: (fieldKey: string, itemId: string) => void;
    updateArrayItem: (fieldKey: string, itemId: string, data: Partial<any>) => void;
  }) => React.ReactNode;
}

export const SectionWrapper = ({ sectionKey, children }: SectionWrapperProps) => {
  const {
    isEditing,
    updateField,
    updateSection,
    addArrayItem,
    removeArrayItem,
    updateArrayItem,
  } = useEditorStore();

  const data = useSectionData(sectionKey);

  if (!data) {
    return null;
  }

  return (
    <div id={`section-${sectionKey}`} className="relative">
      {children({
        data,
        isEditing,
        updateField: (fieldKey: string, value: any) => updateField(sectionKey, fieldKey, value),
        updateSection: (newData: Partial<any>) => updateSection(sectionKey, newData),
        addArrayItem: (fieldKey: string, defaultItem?: any) =>
          addArrayItem(sectionKey, fieldKey, defaultItem),
        removeArrayItem: (fieldKey: string, itemId: string) =>
          removeArrayItem(sectionKey, fieldKey, itemId),
        updateArrayItem: (fieldKey: string, itemId: string, itemData: Partial<any>) =>
          updateArrayItem(sectionKey, fieldKey, itemId, itemData),
      })}
    </div>
  );
};


interface WithSectionOptions {
  sectionKey: string;
}

export interface InjectedSectionProps {
  data: any;
  isEditing: boolean;
  updateField: (fieldKey: string, value: any) => void;
  updateSection: (data: Partial<any>) => void;
  addArrayItem: (fieldKey: string, defaultItem?: any) => void;
  removeArrayItem: (fieldKey: string, itemId: string) => void;
  updateArrayItem: (fieldKey: string, itemId: string, data: Partial<any>) => void;
}

export function withSection<P extends object>(
  options: WithSectionOptions
) {
  return (Component: ComponentType<P & InjectedSectionProps>) => {
    const WithSectionComponent = (props: P) => {
      const {
        isEditing,
        updateField,
        updateSection,
        addArrayItem,
        removeArrayItem,
        updateArrayItem,
      } = useEditorStore();

      const data = useSectionData(options.sectionKey);

      if (!data) {
        return null;
      }

      const injectedProps: InjectedSectionProps = {
        data,
        isEditing,
        updateField: (fieldKey: string, value: any) =>
          updateField(options.sectionKey, fieldKey, value),
        updateSection: (newData: Partial<any>) =>
          updateSection(options.sectionKey, newData),
        addArrayItem: (fieldKey: string, defaultItem?: any) =>
          addArrayItem(options.sectionKey, fieldKey, defaultItem),
        removeArrayItem: (fieldKey: string, itemId: string) =>
          removeArrayItem(options.sectionKey, fieldKey, itemId),
        updateArrayItem: (fieldKey: string, itemId: string, itemData: Partial<any>) =>
          updateArrayItem(options.sectionKey, fieldKey, itemId, itemData),
      };

      return (
        <div id={`section-${options.sectionKey}`}>
          <Component {...props} {...injectedProps} />
        </div>
      );
    };

    WithSectionComponent.displayName = `withSection(${Component.displayName || Component.name})`;

    return WithSectionComponent;
  };
}

// ==========================================
// ARRAY ITEM WRAPPER
// ==========================================
// Helper for rendering array items with edit controls

interface ArrayItemWrapperProps {
  children: React.ReactNode;
  onRemove?: () => void;
  isEditing: boolean;
  showControls?: boolean;
}

export const ArrayItemWrapper = ({
  children,
  onRemove,
  isEditing,
  showControls = true,
}: ArrayItemWrapperProps) => {
  return (
    <div className="relative group">
      {children}
      
      {isEditing && showControls && onRemove && (
        <button
          onClick={onRemove}
          className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-red-600"
          title="Remove item"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      )}
    </div>
  );
};

// ==========================================
// ADD ITEM BUTTON
// ==========================================

interface AddItemButtonProps {
  onClick: () => void;
  label?: string;
  className?: string;
}

export const AddItemButton = ({
  onClick,
  label = "Add Item",
  className = "",
}: AddItemButtonProps) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 border border-dashed border-white/30 rounded-lg text-white/60 hover:text-white hover:border-white/50 transition-all ${className}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5"
        viewBox="0 0 20 20"
        fill="currentColor"
      >
        <path
          fillRule="evenodd"
          d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
          clipRule="evenodd"
        />
      </svg>
      <span className="text-sm">{label}</span>
    </button>
  );
};
