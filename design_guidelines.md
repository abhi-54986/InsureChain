# Design Guidelines: Blockchain-Based Insurance Claim System

## Design Approach

**Selected Framework**: Material Design System (Enterprise Variant)  
**Rationale**: This insurance claim system is utility-focused, information-dense, and requires stability and trust. Material Design provides robust patterns for data-heavy dashboards, clear hierarchy, and professional aesthetics essential for enterprise fintech applications.

**Core Design Principles**:
- **Trust & Transparency**: Visual design reinforces blockchain's immutability and security
- **Data Clarity**: Information hierarchy that makes complex claim data easily digestible
- **Role Differentiation**: Clear visual distinctions between user, agent, and admin interfaces
- **Operational Efficiency**: Streamlined workflows with minimal cognitive load

---

## Color Palette

### Light Mode
- **Primary**: 220 90% 56% (Professional blue - trust, security)
- **Primary Hover**: 220 90% 48%
- **Secondary**: 220 20% 18% (Dark slate for text/headers)
- **Accent**: 142 71% 45% (Success green for approvals)
- **Background**: 0 0% 98% (Soft white)
- **Surface**: 0 0% 100% (Pure white for cards)
- **Border**: 220 13% 91%

### Dark Mode
- **Primary**: 220 90% 62%
- **Primary Hover**: 220 90% 70%
- **Secondary**: 220 15% 85% (Light text)
- **Accent**: 142 71% 55%
- **Background**: 220 18% 12% (Deep navy)
- **Surface**: 220 15% 16% (Card backgrounds)
- **Border**: 220 15% 25%

### Status Colors (Both Modes)
- **Pending**: 45 93% 58% (Amber warning)
- **Approved**: 142 71% 45% (Green success)
- **Rejected**: 0 72% 51% (Red danger)
- **In Review**: 217 91% 60% (Blue info)

---

## Typography

**Font Stack**: 'Inter' (via Google Fonts) + system fallbacks

### Type Scale
- **Hero/Display**: 3rem (48px), font-weight: 700, tracking: -0.02em
- **H1 Headings**: 2rem (32px), font-weight: 600
- **H2 Headings**: 1.5rem (24px), font-weight: 600
- **H3 Headings**: 1.25rem (20px), font-weight: 600
- **Body**: 1rem (16px), font-weight: 400, line-height: 1.5
- **Small/Meta**: 0.875rem (14px), font-weight: 400
- **Micro/Labels**: 0.75rem (12px), font-weight: 500, uppercase, tracking: 0.05em

---

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24

### Grid Structure
- **Container Max-Width**: max-w-7xl (1280px) for dashboards
- **Sidebar Width**: 280px (fixed) for navigation
- **Content Padding**: p-6 on mobile, p-8 on desktop
- **Card Spacing**: gap-6 for card grids
- **Section Spacing**: mb-8 between major sections

### Dashboard Layouts
- **Policyholder Dashboard**: Single column on mobile, 2-column grid (md:grid-cols-2) on tablet, 3-column (lg:grid-cols-3) for stats cards
- **Agent Dashboard**: Data table-focused with filters sidebar (280px) + main content area
- **Admin Dashboard**: 4-column metrics grid (lg:grid-cols-4) at top, followed by full-width charts and tables

---

## Component Library

### Navigation
- **Sidebar Navigation**: Fixed left sidebar with logo, role indicator, collapsible menu groups, active state highlighting
- **Top Bar**: User profile dropdown, notifications bell icon, dark mode toggle
- **Mobile**: Hamburger menu with slide-out drawer

### Data Display

**Status Badges**:
- Rounded-full pills with status colors, white text, px-3 py-1, font-weight: 500
- Include status icon (check, clock, x) before text

**Claim Cards**:
- White surface (dark: surface color), rounded-lg, p-6
- Header: Claim ID + status badge
- Body: Grid layout showing policy details, amount, submission date
- Footer: Action buttons (View Details, Download)
- Hover: Subtle shadow elevation (shadow-md)

**Data Tables**:
- Striped rows (bg-gray-50/dark:bg-gray-800 alternating)
- Sticky header with sort indicators
- Row hover state with subtle highlight
- Pagination controls at bottom-right
- Search bar and filters at top-left

**Transaction Cards (Blockchain Ledger)**:
- Monospace font for transaction hashes
- Copy button for hash values
- Timestamp in relative format ("2 hours ago")
- Chain explorer link icon

### Forms

**Input Fields**:
- Height: h-12 for text inputs
- Border: 1px border with border-gray-300 (dark: border-gray-600)
- Focus: 2px primary border, no ring
- Labels: mb-2, font-weight: 500
- Helper text: text-sm, text-gray-500

**File Upload Zone**:
- Dashed border, rounded-lg, p-8
- Drag-and-drop visual indicator
- Upload icon + "Drop files here or click to upload"
- File list with remove option below

**Action Buttons**:
- Primary: bg-primary, text-white, h-12, px-6, rounded-md
- Secondary: outline variant with primary border
- Danger: bg-red-500 for reject actions
- Icon buttons: w-10 h-10, centered icon

### Charts & Analytics

**Chart Colors**: Use primary palette variations - avoid rainbow gradients
- Line/Area Charts: Primary color with 20% opacity fill
- Bar Charts: Primary color bars
- Donut/Pie: Use status colors meaningfully

**Metric Cards**:
- Icon in colored circle (bg-primary/10)
- Large number display (text-3xl, font-bold)
- Label below (text-sm, text-gray-500)
- Trend indicator (↑/↓ with percentage)

### Modals & Overlays

**Modal Structure**:
- Overlay: bg-black/50 backdrop
- Content: max-w-2xl, rounded-lg, shadow-xl
- Header: p-6, border-b, with close icon
- Body: p-6, max-h-96, overflow-y-auto
- Footer: p-6, border-t, action buttons right-aligned

**Toast Notifications**:
- Fixed bottom-right positioning
- Success/error/info variants with appropriate colors
- Auto-dismiss after 5 seconds
- Slide-in animation from right

---

## Blockchain-Specific Design

**Transaction Hash Display**:
- Truncated format: 0x1234...5678 with copy icon
- Monospace font family
- Link to block explorer with external link icon
- Visual verification checkmark for confirmed transactions

**Smart Contract Status**:
- Visual timeline showing: Submitted → On-Chain → Verified → Approved
- Active step highlighted in primary color
- Completed steps with checkmarks in green
- Current step with animated pulse

**Wallet Connection**:
- Prominent "Connect Wallet" button in navigation
- Wallet address display (truncated) with identicon/avatar
- Network indicator badge (Ethereum/Polygon icon + name)

---

## Images & Illustrations

**Hero Section** (Login/Landing for each role):
- Full-width hero with gradient overlay (primary color gradient at 60% opacity)
- Background: Abstract blockchain/network visualization or professional insurance imagery
- Height: 400px on desktop, 300px on mobile

**Empty States**:
- Illustration-based: Use simple line art showing clipboard/documents for "No claims yet"
- Center-aligned with descriptive text and CTA button below

**Document Previews**:
- Thumbnail grid for uploaded documents
- PDF icon for documents, image preview for photos
- Hover overlay with view/download actions

---

## Responsive Behavior

- **Breakpoints**: Mobile-first, md:768px, lg:1024px, xl:1280px
- **Mobile**: Stacked layouts, collapsible filters, bottom sheet for actions
- **Tablet**: 2-column grids, persistent filters
- **Desktop**: Full multi-column layouts, fixed sidebar

---

## Animation & Interactions

**Minimal & Purposeful**:
- Page transitions: Simple fade (150ms)
- Loading states: Skeleton screens (no spinners except for blockchain confirmations)
- Hover states: Subtle scale (1.02) on cards
- Status changes: Color transition (300ms ease)
- Blockchain confirmation: Circular progress indicator with percentage

**No Animations For**:
- Table row selections
- Form field focus
- Navigation clicks

---

This design system ensures a professional, trustworthy, and efficient user experience optimized for the complex workflows of blockchain-based insurance claim management.