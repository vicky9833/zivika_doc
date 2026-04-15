'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';

interface EditableFieldProps {
  label: string;
  value: string;
  onChange: (newValue: string) => void;
  placeholder?: string;
  multiline?: boolean;
}

export function EditableField({
  label,
  value,
  onChange,
  placeholder = 'Tap to add...',
  multiline = true,
}: EditableFieldProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep draft in sync with external value changes
  useEffect(() => {
    if (!isEditing) setDraft(value);
  }, [value, isEditing]);

  // Auto-grow textarea
  useEffect(() => {
    if (isEditing && multiline && textareaRef.current) {
      const el = textareaRef.current;
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }
  }, [draft, isEditing, multiline]);

  const enterEdit = useCallback(() => {
    setDraft(value);
    setIsEditing(true);
    // Focus after state update
    setTimeout(() => {
      if (multiline) textareaRef.current?.focus();
      else inputRef.current?.focus();
    }, 0);
  }, [value, multiline]);

  const exitEdit = useCallback(() => {
    setIsEditing(false);
    onChange(draft);
  }, [draft, onChange]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!multiline && e.key === 'Enter') {
      e.preventDefault();
      exitEdit();
    }
    if (e.key === 'Escape') {
      setDraft(value);
      setIsEditing(false);
    }
  };

  return (
    <div className="mb-4">
      <p className="text-[11px] font-semibold text-primary uppercase tracking-wider mb-1.5">
        {label}
      </p>

      {isEditing ? (
        multiline ? (
          <textarea
            ref={textareaRef}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
            }}
            onBlur={exitEdit}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={cn(
              'w-full text-sm text-secondary leading-relaxed rounded-lg px-3 py-2',
              'border border-primary/30 bg-primary/5 resize-none overflow-hidden',
              'focus:outline-none focus:border-primary/50 focus:bg-primary/8',
              'transition-colors duration-150 min-h-[60px]'
            )}
            style={{ height: 'auto' }}
          />
        ) : (
          <input
            ref={inputRef}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={exitEdit}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={cn(
              'w-full text-sm text-secondary rounded-lg px-3 py-2',
              'border border-primary/30 bg-primary/5',
              'focus:outline-none focus:border-primary/50',
              'transition-colors duration-150'
            )}
          />
        )
      ) : (
        <div
          onClick={enterEdit}
          className={cn(
            'text-sm leading-relaxed rounded-lg px-3 py-2 cursor-pointer',
            'hover:bg-slate-50 transition-colors duration-100 group',
            value ? 'text-secondary' : 'text-muted italic'
          )}
          title="Tap to edit"
        >
          {value || placeholder}
          <span className="ml-2 text-[10px] text-primary/0 group-hover:text-primary/40 transition-colors duration-150 font-medium">
            edit
          </span>
        </div>
      )}
    </div>
  );
}
