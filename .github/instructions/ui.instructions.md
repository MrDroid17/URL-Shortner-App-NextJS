---
applyTo: "app/**/*,components/**/*"
---

# UI implementation

- Build UI with the project's shadcn/ui components. Reuse components from `@/components/ui` and compose them before creating custom controls or styled UI.
- If a needed component is not installed, check the shadcn registry and component documentation, then add it with the project's shadcn CLI. Do not recreate an available shadcn component by hand.
- Native controls or custom UI are acceptable only when shadcn has no suitable component or a project requirement makes one necessary. Keep the exception minimal, accessible, and explain why it is needed.
- Semantic HTML and plain elements may be used for page structure and layout; do not use them to replace available shadcn controls, feedback, menus, or other UI components.
- Follow the installed shadcn component APIs and composition rules. This project uses the Base UI-based `base-nova` style; do not assume Radix-specific props or patterns.
- Use the `@/components/ui` import alias. Use `lucide-react` for icons, consistent with `components.json`.
- Use semantic theme tokens and built-in component variants. Keep `className` focused on layout; avoid custom colors, typography overrides, and one-off control styling.
- For forms, use shadcn `Field`/`FieldGroup` patterns and shadcn inputs. Preserve labels, validation semantics, keyboard access, and accessible names.
- For dialogs, sheets, drawers, and menus, use their shadcn primitives and required accessible titles/labels.
- In this React Server Components project, add `"use client"` only to components that require client-side state, effects, event handlers, or browser APIs.
