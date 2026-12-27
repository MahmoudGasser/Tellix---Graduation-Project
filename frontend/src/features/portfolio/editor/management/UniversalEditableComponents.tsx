import { useEffect, useRef, useState } from "react";
import { cn } from "../../../../lib/utils";

// ==========================================
// UNIVERSAL EDITABLE Components
// ==========================================
// Works with the universal store

interface UniversalEditableTextProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  multiline?: boolean;
  placeholder?: string;
  disabled?: boolean;
}

export const UniversalEditableText = ({
  value,
  onChange,
  className,
  multiline = false,
  placeholder = "Edit text...",
  disabled = false,
}: UniversalEditableTextProps) => {
  const [editing, setEditing] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus();
      // Select all text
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
    if (!multiline && e.key === "Enter") {
      e.preventDefault();
      save();
    }
    if (e.key === "Escape") {
      setEditing(false);
      if (ref.current) {
        ref.current.innerText = value;
      }
    }
  };

  if (disabled) {
    return <div className={className}>{value}</div>;
  }

  return (
    <div
      ref={ref}
      contentEditable={editing}
      suppressContentEditableWarning
      onClick={() => !editing && setEditing(true)}
      onBlur={save}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative outline-none transition-all",
        editing 
          ? "ring-2 ring-blue-500 rounded px-2 py-1 bg-white/5" 
          : "cursor-pointer hover:bg-white/5 rounded px-2 py-1",
        !value && "text-gray-500 italic",
        className
      )}
      data-placeholder={!value ? placeholder : undefined}
    >
      {value || placeholder}
    </div>
  );
};

// ==========================================
// UNIVERSAL EDITABLE IMAGE
// ==========================================

interface UniversalEditableImageProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  alt?: string;
  disabled?: boolean;
}

export const UniversalEditableImage = ({
  value,
  onChange,
  className,
  alt = "Editable image",
  disabled = false,
}: UniversalEditableImageProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = () => {
    if (!disabled && inputRef.current) {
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
    const url = prompt("Enter image URL:", value);
    if (url) {
      onChange(url);
    }
  };

  if (disabled) {
    return (
      <img 
        src={value} 
        alt={alt} 
        className={cn("w-full h-full object-cover", className)} 
      />
    );
  }

  return (
    <div
      className={cn("relative inline-block group", className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <img 
        src={value} 
        alt={alt} 
        className="w-full h-full object-cover" 
      />
      
      {isHovered && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 transition-opacity">
          <div className="flex gap-2">
            <button
              onClick={handleClick}
              className="px-3 py-1 bg-white/90 text-black rounded text-sm hover:bg-white"
            >
              Upload
            </button>
            <button
              onClick={handleUrlInput}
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

// ==========================================
// UNIVERSAL EDITABLE LINK
// ==========================================

interface UniversalEditableLinkProps {
  href: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export const UniversalEditableLink = ({
  href,
  onChange,
  children,
  className,
  disabled = false,
}: UniversalEditableLinkProps) => {
  const handleEdit = (e: React.MouseEvent) => {
    if (disabled) return;
    
    e.preventDefault();
    const newHref = prompt("Enter URL:", href);
    if (newHref !== null) {
      onChange(newHref);
    }
  };

  return (
    <a
      href={href}
      className={cn(
        className,
        !disabled && "cursor-pointer hover:opacity-80"
      )}
      onClick={disabled ? undefined : handleEdit}
      onContextMenu={disabled ? undefined : handleEdit}
    >
      {children}
    </a>
  );
};

// ==========================================
// UNIVERSAL EDITABLE COLOR
// ==========================================

interface UniversalEditableColorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  disabled?: boolean;
}

export const UniversalEditableColor = ({
  value,
  onChange,
  className,
  disabled = false,
}: UniversalEditableColorProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    if (!disabled && inputRef.current) {
      inputRef.current.click();
    }
  };

  return (
    <div
      onClick={handleClick}
      className={cn(
        "w-8 h-8 rounded border-2 border-white/20",
        !disabled && "cursor-pointer hover:scale-110 transition-transform",
        className
      )}
      style={{ backgroundColor: value }}
    >
      <input
        ref={inputRef}
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="hidden"
        disabled={disabled}
      />
    </div>
  );
};

// ==========================================
// UNIVERSAL EDITABLE RICH TEXT
// ==========================================

interface UniversalEditableRichTextProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  disabled?: boolean;
}

export const UniversalEditableRichText = ({
  value,
  onChange,
  className,
  disabled = false,
}: UniversalEditableRichTextProps) => {
  const [editing, setEditing] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus();
    }
  }, [editing]);

  const save = () => {
    if (!ref.current) return;
    onChange(ref.current.innerHTML);
    setEditing(false);
  };

  const toggleBold = () => {
    document.execCommand('bold');
  };

  const toggleItalic = () => {
    document.execCommand('italic');
  };

  if (disabled) {
    return (
      <div 
        className={className} 
        dangerouslySetInnerHTML={{ __html: value }} 
      />
    );
  }

  return (
    <div className="relative">
      {editing && (
        <div className="flex gap-2 mb-2 p-2 bg-gray-800 rounded">
          <button
            onClick={toggleBold}
            className="px-2 py-1 bg-gray-700 rounded text-sm hover:bg-gray-600"
          >
            <strong>B</strong>
          </button>
          <button
            onClick={toggleItalic}
            className="px-2 py-1 bg-gray-700 rounded text-sm hover:bg-gray-600"
          >
            <em>I</em>
          </button>
        </div>
      )}
      
      <div
        ref={ref}
        contentEditable={editing}
        suppressContentEditableWarning
        onClick={() => !editing && setEditing(true)}
        onBlur={save}
        className={cn(
          "outline-none",
          editing && "ring-2 ring-blue-500 rounded p-2",
          !editing && "cursor-pointer hover:bg-white/5 rounded p-2",
          className
        )}
        dangerouslySetInnerHTML={{ __html: value }}
      />
    </div>
  );
};
