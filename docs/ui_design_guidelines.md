# Smart Hospital Management System - UI Design Guidelines

## 9. UI Design Guidelines

### 9.1 Color Palette

| Purpose | Color | Hex Code | Usage |
|---------|-------|----------|-------|
| **Primary** | Blue | `#2563EB` | Buttons, links, headers |
| **Primary Dark** | Navy | `#1E40AF` | Hover states, accents |
| **Secondary** | Teal | `#0D9488` | Success states, confirmations |
| **Accent** | Orange | `#F97316` | CTAs, warnings, highlights |
| **Background** | White | `#FFFFFF` | Page background |
| **Surface** | Gray 50 | `#F9FAFB` | Cards, panels |
| **Border** | Gray 200 | `#E5E7EB` | Dividers, input borders |
| **Text Primary** | Gray 900 | `#111827` | Headings, body text |
| **Text Secondary** | Gray 600 | `#4B5563` | Captions, labels |
| **Error** | Red | `#DC2626` | Errors, delete actions |
| **Warning** | Amber | `#D97706` | Warnings |
| **Success** | Green | `#059669` | Success messages |

### 9.2 Typography

```css
/* Font Stack */
--font-primary: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
--font-mono: 'JetBrains Mono', 'Fira Code', monospace;

/* Sizes */
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-3xl: 1.875rem;  /* 30px */
--text-4xl: 2.25rem;   /* 36px */
```

### 9.3 Component Standards

**Buttons:**
```css
.btn-primary {
  background: #2563EB;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  font-weight: 500;
}

.btn-secondary {
  background: transparent;
  border: 1px solid #E5E7EB;
  color: #374151;
}

.btn-danger {
  background: #DC2626;
  color: white;
}
```

**Cards:**
```css
.card {
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  padding: 1.5rem;
}
```

**Status Badges:**
| Status | Background | Text |
|--------|-----------|------|
| Pending | `#FEF3C7` | `#D97706` |
| In Progress | `#DBEAFE` | `#2563EB` |
| Completed | `#D1FAE5` | `#059669` |
| Cancelled | `#FEE2E2` | `#DC2626` |

### 9.4 Layout Standards

**Staff Portal:**
- Fixed sidebar (256px width)
- Header (64px height)
- Content area with max-width 1440px
- 24px padding/gaps

**Public Website:**
- Full-width header with navigation
- Hero sections with max-width 1280px
- Card grids with 3-4 columns
- Footer with links and contact

### 9.5 Responsive Breakpoints

```css
/* Mobile first */
@media (min-width: 640px) { /* sm */ }
@media (min-width: 768px) { /* md */ }
@media (min-width: 1024px) { /* lg */ }
@media (min-width: 1280px) { /* xl */ }
```

### 9.6 Form Standards

- Labels above inputs
- Consistent 8px gap between label and input
- Error messages in red below inputs
- Required field indicator (*)
- Disabled state: opacity 0.5, cursor not-allowed

### 9.7 Animations

```css
/* Standard transition */
transition: all 0.2s ease-in-out;

/* Button hover */
.btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}

/* Modal entrance */
@keyframes fadeIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
```
