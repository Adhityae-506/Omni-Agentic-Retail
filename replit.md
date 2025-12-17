# ABFRL Agentic AI Sales Assistant

## Overview
Enterprise-grade Agentic AI Conversational Sales Assistant prototype for EY Techathon 6.0 - ABFRL (Aditya Birla Fashion & Retail Limited). Demonstrates context-aware AI orchestration for retail omnichannel sales.

## Key Features
- **Sales Orchestrator Agent**: Central brain that routes conversations and maintains context
- **Recommendation Agent**: Suggests products based on user intent (festive, formal, casual, wedding)
- **Inventory Agent**: Checks stock availability and offers in-store pickup
- **Payment Agent**: Processes orders with loyalty discount system (Bronze/Silver/Gold/Platinum)
- **Real-time Journey Panel**: Visual customer journey tracking (Browsing → Recommendation → Inventory → Payment → Confirmed)

## Demo Flow (5-minute walkthrough)
1. Type: "Looking for festive shoes" → AI recommends 3 products
2. Click "Select This" on any product → Inventory check with pickup time
3. Type: "Yes" or "Proceed" → Payment with loyalty discount
4. Order confirmation with order ID

## Architecture

### Frontend (React + Tailwind CSS)
```
client/src/
├── pages/Home.tsx          # Main chat interface with journey panel
├── components/
│   ├── ChatInterface.tsx   # Message list with scroll
│   ├── ChatMessage.tsx     # User/AI message bubbles
│   ├── ChatInput.tsx       # Message input with send button
│   ├── ProductCard.tsx     # In-chat product display
│   ├── JourneyPanel.tsx    # Customer journey stages
│   └── Header.tsx          # App header with session indicator
```

### Backend (Express.js)
```
server/
├── routes.ts               # API endpoints (/api/chat, /api/context/:sessionId)
├── storage.ts              # In-memory session context store
└── agents/
    ├── salesOrchestrator.ts    # Core brain - intent detection & routing
    ├── recommendationAgent.ts  # Product suggestions
    ├── inventoryAgent.ts       # Stock & pickup management
    └── paymentAgent.ts         # Order processing & discounts
```

### Shared Types
```
shared/schema.ts            # Zod schemas for Message, Product, SessionContext, etc.
```

## API Endpoints
- `POST /api/chat` - Send message, receive AI response with journey stage
- `GET /api/context/:sessionId` - Retrieve full session context
- `POST /api/session/new` - Create new session

## State Machine Flow
```
BROWSING → (product query) → RECOMMENDATION
RECOMMENDATION → (select product) → INVENTORY
INVENTORY → (confirm) → PAYMENT/CONFIRMED
CONFIRMED → (new search) → BROWSING
```

## Running the App
```bash
npm run dev
```
Opens on port 5000 with hot reload.

## Key Technical Decisions
1. **State-machine orchestration**: Explicit flags (recommendationsShown, inventoryChecked) ensure deterministic transitions
2. **Full context sync**: Backend returns complete SessionContext for frontend synchronization
3. **Mock data**: Realistic product catalog with ABFRL brands (Louis Philippe, Van Heusen, Allen Solly, Peter England)
4. **Loyalty tiers**: Dynamic discount based on cart value (5-20%)

## Future Enhancements
- Real product catalog integration
- Multi-channel support (web, mobile, kiosk)
- Actual payment gateway integration
- User authentication and purchase history
