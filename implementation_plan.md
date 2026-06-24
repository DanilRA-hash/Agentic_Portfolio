# Danil Portfolio - Engineering Harness

## File Structure
- index.html — Main HTML with all sections
- style.css — Full design system, animations, layout
- script.js — Loading screen, scroll behavior, dark mode, IntersectionObserver

## Sections Order
1. Loading Screen (overlay)
2. Navigation (sticky)
3. Hero
4. About (Environment Overview)
5. Experience (Execution History)
6. Projects (Sandboxes)
7. Achievements (Observability Logs)
8. Skills (Tools)
9. Resume (Export Configuration)
10. Contact (Open Connection)

## Key Design Tokens
- bg: #0A0A0A, cards: #111111, borders: #222222
- text: #F5F5F5, muted: #A1A1AA, accent: #3B82F6, success: #22C55E
- Font: Inter from Google Fonts
- Background: SVG blueprint pattern at 3% opacity

## Animation Plan
- Loading: sequential checklist reveal → fade to site
- Photo: rotating gradient conic border ring
- Nav: backdrop-blur on scroll
- Sections: fade-up via IntersectionObserver
- Cards: translateY(-6px) + shadow on hover
- Buttons: scale + glow on hover
