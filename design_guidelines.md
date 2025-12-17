# Design Guidelines: Enterprise Agentic AI Sales Assistant

## Design Approach

**Reference-Based Approach**: Drawing from WhatsApp's chat UX, Linear's clean typography, and luxury retail brands (Net-a-Porter, ABFRL portfolio brands like Louis Philippe, Allen Solly).

**Core Principles**:
- Professional luxury aesthetic with approachable conversational UI
- Clear information hierarchy for enterprise demonstration
- Conversational flow that feels natural and responsive
- Visual clarity for judges to understand agent orchestration

## Typography

**Font Family**: 
- Primary: 'Inter' or 'Manrope' (Google Fonts) - modern, clean, professional
- System fallback: -apple-system, BlinkMacSystemFont, 'Segoe UI'

**Scale**:
- Page Title/Headers: text-2xl font-semibold (24px)
- Section Labels: text-sm font-medium uppercase tracking-wide (12px)
- Chat Messages: text-base (16px)
- Product Titles: text-lg font-medium (18px)
- Product Prices: text-xl font-semibold (20px)
- Metadata/Timestamps: text-xs text-gray-500 (12px)

## Layout System

**Spacing Units**: Use Tailwind units of 2, 3, 4, 6, 8, 12, 16
- Component padding: p-4, p-6
- Section gaps: gap-4, gap-6
- Message spacing: space-y-3, space-y-4
- Card padding: p-6

**Layout Structure**:
- Fixed-width application container: max-w-7xl mx-auto
- Two-column layout on desktop (lg:grid-cols-[300px_1fr])
- Single column mobile-first approach
- Journey Panel: Fixed width 300px sidebar (desktop) / top panel (mobile)

## Component Library

### 1. Chat Interface
- **Container**: Full height (h-screen), split into header/messages/input
- **Message Bubbles**: 
  - User: Aligned right, rounded-2xl rounded-tr-sm, shadow-sm
  - Assistant: Aligned left, rounded-2xl rounded-tl-sm, shadow-sm
  - Max width: max-w-2xl for readability
  - Padding: px-4 py-3
- **Message List**: Scrollable area with pb-24 for input clearance

### 2. Product Cards (In-Chat)
- **Layout**: Vertical card with image placeholder area
- **Structure**: 
  - Image container: aspect-square rounded-lg overflow-hidden
  - Content: p-4 space-y-2
  - Action button: Full-width, rounded-lg, font-medium
- **Shadow**: shadow-md with subtle border
- **Spacing**: my-3 to separate from chat flow

### 3. Customer Journey Panel
- **Desktop**: Left sidebar, sticky positioning, h-screen
- **Mobile**: Top horizontal panel, scrollable
- **Stage Indicators**: 
  - Vertical timeline on desktop (space-y-6)
  - Horizontal timeline on mobile (flex space-x-4)
  - Active stage: Accent indicator (border-l-4 or dot with ring)
  - Completed: Checkmark icon
  - Upcoming: Muted appearance

**Stage Labels**:
1. Browsing
2. Recommendation
3. Inventory Check
4. Payment
5. Order Confirmed

### 4. Chat Input Area
- **Position**: Fixed bottom, full-width with inner max-w constraint
- **Structure**: Flex row with input and send button
- **Input**: rounded-full, px-6 py-3, shadow-sm
- **Send Button**: Circular, icon-only, positioned right

### 5. Navigation Header
- **Layout**: Flex justify-between items-center
- **Height**: h-16
- **Content**: Logo/title left, session info right
- **Border**: border-b subtle divider

### 6. Icon Usage
- Use Heroicons (outline for inactive, solid for active states)
- Journey stages: CheckCircleIcon, ClockIcon, ShoppingBagIcon, CreditCardIcon, CheckBadgeIcon
- Chat: PaperAirplaneIcon (send), SparklesIcon (AI indicator)

## Visual Hierarchy

**Elevation System**:
- Level 0 (base): No shadow, subtle border
- Level 1 (cards): shadow-sm
- Level 2 (product cards): shadow-md
- Level 3 (modals/overlays): shadow-lg

**Borders**:
- Subtle dividers: border-gray-200
- Active elements: border-gray-300
- Cards: border or shadow, not both

## Accessibility

- Minimum touch target: 44px (h-11 or larger for buttons)
- Clear focus states: ring-2 ring-offset-2
- ARIA labels for icon-only buttons
- Keyboard navigation for chat input (Enter to send)
- Screen reader labels for journey stages

## Animation

**Minimal, Purposeful Motion**:
- Message appearance: Subtle fade-in (no slide animations)
- Journey stage transition: Simple opacity change
- Loading states: Pulsing dot indicator for "AI is typing"
- No page transitions or scroll-triggered effects

## Images

**Product Images**:
- Placeholder boxes with aspect-square ratio
- Use subtle gray background (#F3F4F6) with centered icon/text
- Real implementation: Product photography with consistent lighting/background

**No Hero Image**: This is a functional application, not a marketing page. The interface opens directly to the chat and journey panel.