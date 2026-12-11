import { useEffect, useRef, useState } from 'react';

export default function CategoryCombobox({
  value,
  onChange,
  categories = [],
  placeholder = 'Select or type category...',
  allowCreate = true,
  required = true,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const query = value.trim().toLowerCase();
  const filtered = categories.filter((cat) =>
    cat.toLowerCase().includes(query)
  );
  const hasExactMatch = categories.some(
    (cat) => cat.toLowerCase() === query
  );

  function selectCategory(cat) {
    onChange(cat);
    setOpen(false);
  }

  return (
    <div className="combobox" ref={containerRef}>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setOpen(false);
          } else if (e.key === 'Enter' && open && filtered.length > 0) {
            e.preventDefault();
            selectCategory(filtered[0]);
          }
        }}
        required={required}
        autoComplete="off"
      />

      {open && (filtered.length > 0 || (allowCreate && value.trim() && !hasExactMatch)) && (
        <ul className="combobox-menu" role="listbox">
          {filtered.map((cat) => (
            <li key={cat}>
              <button
                type="button"
                className={`combobox-item ${cat === value ? 'combobox-item-active' : ''}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectCategory(cat);
                }}
              >
                {cat}
              </button>
            </li>
          ))}

          {allowCreate && value.trim() && !hasExactMatch && (
            <li>
              <button
                type="button"
                className="combobox-item combobox-create"
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectCategory(value.trim());
                }}
              >
                + Create &ldquo;{value.trim()}&rdquo;
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
