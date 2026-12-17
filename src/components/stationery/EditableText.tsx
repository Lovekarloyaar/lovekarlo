"use client";

import React, { useEffect, useRef, useState } from "react";

interface EditableTextProps {
  value: string;
  onChange: (next: string) => void;
  editable: boolean;
  multiline?: boolean;
  className?: string;
  placeholder?: string;
  tag?: "h1" | "h2" | "p" | "span" | "div";
  ariaLabel?: string;
}

export default function EditableText({
  value,
  onChange,
  editable,
  multiline = false,
  className = "",
  placeholder = "Click to edit...",
  tag = "p",
  ariaLabel,
}: EditableTextProps) {
  const [editing, setEditing] = useState(false);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      if (inputRef.current instanceof HTMLTextAreaElement) {
        inputRef.current.style.height = "auto";
        inputRef.current.style.height = `${inputRef.current.scrollHeight}px`;
      }
    }
  }, [editing, value]);

  if (!editable) {
    const Tag = tag;
    return <Tag className={className}>{value}</Tag>;
  }

  if (editing) {
    if (multiline) {
      return (
        <textarea
          ref={(el) => {
            inputRef.current = el;
          }}
          value={value}
          aria-label={ariaLabel}
          placeholder={placeholder}
          rows={2}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => setEditing(false)}
          className={`${className} w-full resize-none rounded bg-gold/10 px-1.5 py-0.5 outline outline-1 outline-gold/70`}
        />
      );
    }

    return (
      <input
        ref={(el) => {
          inputRef.current = el;
        }}
        type="text"
        value={value}
        aria-label={ariaLabel}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => setEditing(false)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            setEditing(false);
          }
        }}
        className={`${className} w-full rounded bg-gold/10 px-1.5 py-0.5 outline outline-1 outline-gold/70`}
      />
    );
  }

  const Tag = tag;
  return (
    <Tag
      role="button"
      tabIndex={0}
      title="Click to edit text directly"
      onClick={() => setEditing(true)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setEditing(true);
        }
      }}
      className={`${className} cursor-text rounded px-1 -mx-1 transition-colors hover:bg-gold/10 hover:outline hover:outline-1 hover:outline-dashed hover:outline-gold/60`}
    >
      {value || <span className="opacity-45">{placeholder}</span>}
    </Tag>
  );
}
