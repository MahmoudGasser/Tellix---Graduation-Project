import {
  createContext,
  useContext,
  useMemo,
  useRef,
  useEffect,
  useState,
  type ReactNode,
  type JSX,
} from 'react';
import { useEditorStore } from './universal-store';
import { cn } from '../../../../lib/utils';

type EditorContextValue = {
  isEditing: boolean;
  getValue: (path: string) => any;
  setValue: (path: string, value: any) => void;
};

const EditorContext = createContext<EditorContextValue | null>(null);

const parsePath = (path: string) => {
  const arrayItemMatch = path.match(
    /^([^.]+)\.([^\[]+)\[([^\]]+)\]\.([^.]+)$/
  );
  if (arrayItemMatch) {
    const [, sectionKey, fieldKey, itemId, itemFieldKey] = arrayItemMatch;
    return { sectionKey, fieldKey, itemId, itemFieldKey, type: 'array-item' as const };
  }

  const [sectionKey, fieldKey] = path.split('.');
  return { sectionKey, fieldKey, type: 'scalar' as const };
};

export const EditorProvider = ({ children }: { children: ReactNode }) => {
  const isEditing = useEditorStore((state) => state.isEditing);
  const updateField = useEditorStore((state) => state.updateField);
  const portfolioData = useEditorStore((state) => state.portfolioData);

  useEffect(() => {
    if (!isEditing) return;

    const handleClickCapture = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (anchor) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    document.addEventListener('click', handleClickCapture, true);
    return () => {
      document.removeEventListener('click', handleClickCapture, true);
    };
  }, [isEditing]);

  const value = useMemo<EditorContextValue>(
    () => ({
      isEditing,
      getValue: (path: string) => {
        const parsed = parsePath(path);
        if (parsed.type === 'array-item') {
          const list = portfolioData?.[parsed.sectionKey]?.[parsed.fieldKey] || [];
          const item = list.find((entry: any) => entry.id === parsed.itemId);
          return item?.[parsed.itemFieldKey];
        }
        return portfolioData?.[parsed.sectionKey]?.[parsed.fieldKey];
      },
      setValue: (path: string, newValue: any) => {
        const parsed = parsePath(path);
        if (parsed.type === 'array-item') {
          const updateArrayItem = useEditorStore.getState().updateArrayItem;
          updateArrayItem(parsed.sectionKey, parsed.fieldKey, parsed.itemId, {
            [parsed.itemFieldKey]: newValue,
          });
          return;
        }
        updateField(parsed.sectionKey, parsed.fieldKey, newValue);
      },
    }),
    [isEditing, portfolioData, updateField]
  );

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
};

const useInlineField = (path: string) => {
  const ctx = useContext(EditorContext);
  if (!ctx) {
    throw new Error('Inline field used outside of EditorProvider');
  }
  const value = ctx.getValue(path);
  return {
    value,
    isEditing: ctx.isEditing,
    setValue: (next: any) => ctx.setValue(path, next),
  };
};

type InlineValueProps = {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  multiline?: boolean;
  placeholder?: string;
};

export const InlineValueText = ({
  value,
  onChange,
  className,
  multiline = false,
  placeholder = 'Edit text...',
}: InlineValueProps) => {
  const ctx = useContext(EditorContext);
  const isEditing = ctx?.isEditing ?? false;
  const [editing, setEditing] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus();
      const range = document.createRange();
      range.selectNodeContents(ref.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }, [editing]);

  const save = () => {
    if (!ref.current) return;
    const newValue = ref.current.innerText;
    if (newValue !== value) {
      onChange(newValue);
    }
    setEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!multiline && e.key === 'Enter') {
      e.preventDefault();
      save();
    }
    if (e.key === 'Escape') {
      setEditing(false);
      if (ref.current) {
        ref.current.innerText = value ?? '';
      }
    }
  };

  const Element = (multiline ? 'div' : 'span') as any;
  return (
    <Element
      ref={ref}
      contentEditable={isEditing && editing}
      suppressContentEditableWarning
      onClick={() => isEditing && !editing && setEditing(true)}
      onBlur={() => isEditing && save()}
      onKeyDown={(e: React.KeyboardEvent) => isEditing && handleKeyDown(e)}
      className={cn(
        'relative outline-none transition-all',
        multiline && 'inline-block align-top whitespace-pre-wrap',
        isEditing &&
          (editing
            ? 'ring-2 ring-blue-500 rounded px-2 py-1 bg-white/5'
            : 'cursor-pointer hover:bg-white/5 rounded px-2 py-1'),
        !value && 'text-gray-500 italic',
        className
      )}
      data-placeholder={!value ? placeholder : undefined}
    >
      {value || placeholder}
    </Element>
  );
};

type InlineValueImageProps = {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  alt?: string;
};

export const InlineValueImage = ({
  value,
  onChange,
  className,
  alt,
}: InlineValueImageProps) => {
  const ctx = useContext(EditorContext);
  const isEditing = ctx?.isEditing ?? false;
  const inputRef = useRef<HTMLInputElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = () => {
    if (isEditing && inputRef.current) {
      inputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result) {
        onChange(reader.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUrlInput = () => {
    const url = prompt('Enter image URL:', value || '');
    if (url) {
      onChange(url);
    }
  };

  return (
    <div
      className={cn('relative inline-block group', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
    >
      <img src={value} alt={alt} className="w-full h-full object-cover" />

      {isEditing && isHovered && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 transition-opacity">
          <div className="flex gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleClick();
              }}
              className="px-3 py-1 bg-white/90 text-black rounded text-sm hover:bg-white"
            >
              Upload
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleUrlInput();
              }}
              className="px-3 py-1 bg-white/90 text-black rounded text-sm hover:bg-white"
            >
              URL
            </button>
          </div>
        </div>
      )}

      <input
        type="file"
        accept="image/*"
        ref={inputRef}
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
};

type InlineTextProps = {
  path: string;
  as?: keyof JSX.IntrinsicElements;
  className?: string;
  multiline?: boolean;
  placeholder?: string;
};

export const InlineText = ({
  path,
  as,
  className,
  multiline = false,
  placeholder = 'Edit text...',
}: InlineTextProps) => {
  const { value, isEditing, setValue } = useInlineField(path);
  const [editing, setEditing] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus();
      const range = document.createRange();
      range.selectNodeContents(ref.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }, [editing]);

  const save = () => {
    if (!ref.current) return;
    const newValue = ref.current.innerText;
    if (newValue !== value) {
      setValue(newValue);
    }
    setEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!multiline && e.key === 'Enter') {
      e.preventDefault();
      save();
    }
    if (e.key === 'Escape') {
      setEditing(false);
      if (ref.current) {
        ref.current.innerText = value ?? '';
      }
    }
  };

  const Element = (as ?? (multiline ? 'div' : 'span')) as any;
  const props = {
    ref,
    contentEditable: isEditing && editing,
    suppressContentEditableWarning: true,
    onClick: () => isEditing && !editing && setEditing(true),
    onBlur: () => isEditing && save(),
    onKeyDown: (e: React.KeyboardEvent) => isEditing && handleKeyDown(e),
    className: cn(
      'relative outline-none transition-all',
      multiline && 'inline-block align-top whitespace-pre-wrap',
      isEditing &&
        (editing
          ? 'ring-2 ring-blue-500 rounded px-2 py-1 bg-white/5'
          : 'cursor-pointer hover:bg-white/5 rounded px-2 py-1'),
      !value && 'text-gray-500 italic',
      className
    ),
    'data-placeholder': !value ? placeholder : undefined,
  } as any;

  return (
    <Element {...props}>
      {value || placeholder}
    </Element>
  );
};

type InlineImageProps = {
  path: string;
  className?: string;
  alt?: string;
};

export const InlineImage = ({ path, className, alt }: InlineImageProps) => {
  const { value, isEditing, setValue } = useInlineField(path);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = () => {
    if (isEditing && inputRef.current) {
      inputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result) {
        setValue(reader.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUrlInput = () => {
    const url = prompt('Enter image URL:', value || '');
    if (url) {
      setValue(url);
    }
  };

  return (
    <div
      className={cn('relative inline-block group', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
    >
      <img src={value} alt={alt} className="w-full h-full object-cover" />

      {isEditing && isHovered && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 transition-opacity">
          <div className="flex gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleClick();
              }}
              className="px-3 py-1 bg-white/90 text-black rounded text-sm hover:bg-white"
            >
              Upload
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleUrlInput();
              }}
              className="px-3 py-1 bg-white/90 text-black rounded text-sm hover:bg-white"
            >
              URL
            </button>
          </div>
        </div>
      )}

      <input
        type="file"
        accept="image/*"
        ref={inputRef}
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
};

type InlineLinkProps = {
  path: string;
  className?: string;
  children: ReactNode;
  target?: string;
  rel?: string;
  download?: boolean;
};

export const InlineLink = ({
  path,
  className,
  children,
  target,
  rel,
  download,
}: InlineLinkProps) => {
  const { value, isEditing, setValue } = useInlineField(path);

  const handleEdit = (e: React.MouseEvent) => {
    if (!isEditing) {
      return;
    }
    e.preventDefault();
    const next = prompt('Enter URL:', value || '');
    if (next !== null) {
      setValue(next);
    }
  };

  return (
    <a
      href={value || '#'}
      className={cn(className, isEditing && 'cursor-pointer')}
      onClick={handleEdit}
      onContextMenu={handleEdit}
      target={target}
      rel={rel}
      download={download}
    >
      {children}
    </a>
  );
};

export const useBind = () => {
  const ctx = useContext(EditorContext);
  if (!ctx) {
    throw new Error('useBind must be used within EditorProvider');
  }

  return {
    isEditing: ctx.isEditing,
    value: (path: string) => ctx.getValue(path),
    set: (path: string, value: any) => ctx.setValue(path, value),
    text: (path: string, props?: Omit<InlineTextProps, 'path'>) => (
      <InlineText path={path} {...props} />
    ),
    image: (path: string, props?: Omit<InlineImageProps, 'path'>) => (
      <InlineImage path={path} {...props} />
    ),
    link: (
      path: string,
      children: ReactNode,
      options?: { className?: string; target?: string; rel?: string; download?: boolean }
    ) => (
      <InlineLink
        path={path}
        className={options?.className}
        target={options?.target}
        rel={options?.rel}
        download={options?.download}
      >
        {children}
      </InlineLink>
    ),
    valueText: (value: string, onChange: (value: string) => void, props?: Omit<InlineValueProps, 'value' | 'onChange'>) => (
      <InlineValueText value={value} onChange={onChange} {...props} />
    ),
    valueImage: (value: string, onChange: (value: string) => void, props?: Omit<InlineValueImageProps, 'value' | 'onChange'>) => (
      <InlineValueImage value={value} onChange={onChange} {...props} />
    ),
  };
};
