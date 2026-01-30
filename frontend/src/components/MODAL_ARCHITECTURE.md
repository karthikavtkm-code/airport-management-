# Modal Architecture Overview

## Component Structure

```
┌─────────────────────────────────────────┐
│          MODAL OVERLAY                  │
│  (Fixed, Full Screen, Blurred)          │
│                                         │
│  ┌───────────────────────────────────┐ │
│  │         MODAL CONTAINER           │ │
│  │  (Centered, Max-width, Rounded)   │ │
│  │                                   │ │
│  │  ┌─────────────────────────────┐ │ │
│  │  │  STICKY HEADER              │ │ │
│  │  │  Title  |  Close Button [X] │ │ │
│  │  └─────────────────────────────┘ │ │
│  │                                   │ │
│  │  ┌─────────────────────────────┐ │ │
│  │  │  SCROLLABLE CONTENT         │ │ │
│  │  │                             │ │ │
│  │  │  Form Fields / Content      │ │ │
│  │  │                             │ │ │
│  │  │  [Potentially very long]    │ │ │
│  │  │                             │ │ │
│  │  └─────────────────────────────┘ │ │
│  │                                   │ │
│  │  ┌─────────────────────────────┐ │ │
│  │  │  STICKY FOOTER              │ │ │
│  │  │  [Cancel]  [Primary Action] │ │ │
│  │  └─────────────────────────────┘ │ │
│  │                                   │ │
│  └───────────────────────────────────┘ │
│                                         │
└─────────────────────────────────────────┘
```

## DOM Hierarchy

```html
<div id="root">
  <!-- Your App -->
</div>

<div id="modal-root">
  <!-- Portal Target -->
  
  <div class="modal-overlay active" role="dialog">
    <!-- Overlay: Dark backdrop with blur -->
    
    <div class="modal" role="document" tabindex="-1">
      <!-- Modal Container: White card -->
      
      <div class="modal-header" style="position: sticky; top: 0">
        <!-- Header: Always visible at top -->
        <h2 id="modal-title">Title</h2>
        <button class="close-btn" aria-label="Close">×</button>
      </div>
      
      <div class="modal-content">
        <!-- Content: Scrollable area -->
        <!-- Your content here -->
      </div>
      
      <div class="modal-footer" style="position: sticky; bottom: 0">
        <!-- Footer: Always visible at bottom -->
        <button class="btn btn-outline">Cancel</button>
        <button class="btn btn-primary">Save</button>
      </div>
      
    </div>
  </div>
</div>
```

## CSS Layout System

```
┌─ OVERLAY ─────────────────────────────┐
│ position: fixed                       │
│ inset: 0                              │
│ display: flex                         │
│ align-items: center    ← Vertical     │
│ justify-content: center ← Horizontal  │
│ backdrop-filter: blur(10px)           │
│                                       │
│  ┌─ MODAL ──────────────────────┐    │
│  │ max-width: 500px (or 850px)  │    │
│  │ max-height: calc(100vh-3rem) │    │
│  │ display: flex                │    │
│  │ flex-direction: column       │    │
│  │                              │    │
│  │  ┌─ HEADER ────────────────┐ │    │
│  │  │ flex-shrink: 0          │ │    │
│  │  │ position: sticky        │ │    │
│  │  │ top: 0                  │ │    │
│  │  └─────────────────────────┘ │    │
│  │                              │    │
│  │  ┌─ CONTENT ───────────────┐ │    │
│  │  │ flex: 1 1 auto          │ │    │
│  │  │ overflow-y: auto        │ │    │
│  │  │ overflow-x: hidden      │ │    │
│  │  └─────────────────────────┘ │    │
│  │                              │    │
│  │  ┌─ FOOTER ────────────────┐ │    │
│  │  │ flex-shrink: 0          │ │    │
│  │  │ position: sticky        │ │    │
│  │  │ bottom: 0               │ │    │
│  │  └─────────────────────────┘ │    │
│  │                              │    │
│  └──────────────────────────────┘    │
└───────────────────────────────────────┘
```

## State Flow

```
┌─────────────┐
│ User Action │
│ (Click Btn) │
└──────┬──────┘
       │
       ▼
┌────────────────┐
│ setIsOpen(true)│
└───────┬────────┘
        │
        ▼
┌───────────────────────────┐
│ useEffect Triggered       │
│ 1. Save current focus     │
│ 2. Calculate scrollbar    │
│ 3. Lock body scroll       │
│ 4. Add ESC listener       │
│ 5. Focus modal            │
└───────┬───────────────────┘
        │
        ▼
┌──────────────────┐
│ Modal Renders    │
│ (Portal to root) │
└───────┬──────────┘
        │
        ▼
┌─────────────────────┐
│ Animation Triggers  │
│ - Overlay fade in   │
│ - Modal spring up   │
│ - Blur activates    │
└─────────┬───────────┘
          │
          ▼
    ┌──────────┐
    │ DISPLAYED│
    └─────┬────┘
          │
          │ (User closes)
          ▼
┌──────────────────────┐
│ onClose() called     │
│ setIsOpen(false)     │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────────┐
│ Cleanup (useEffect)      │
│ 1. Restore body scroll   │
│ 2. Remove ESC listener   │
│ 3. Restore focus         │
└──────┬───────────────────┘
       │
       ▼
┌──────────────┐
│ Modal Hidden │
└──────────────┘
```

## Focus Management

```
Initial State:
┌─────────────────┐
│ [Open Modal Btn]│ ← activeElement
└─────────────────┘

Modal Opens:
┌────────────────────────────┐
│ previousElement.current =  │
│   document.activeElement   │
│   (saved: Open Modal Btn)  │
└────────────────────────────┘
              │
              ▼
┌────────────────────────────┐
│ modalRef.current.focus()   │
│ (Modal now has focus)      │
└────────────────────────────┘

During Modal:
┌────────────────────────────┐
│ Tab → Next focusable       │
│ Shift+Tab → Prev focusable │
│ Focus stays inside modal   │
└────────────────────────────┘

Modal Closes:
┌────────────────────────────┐
│ previousElement.current    │
│   .focus()                 │
└────────────────────────────┘
              │
              ▼
┌─────────────────┐
│ [Open Modal Btn]│ ← Focus restored
└─────────────────┘
```

## Scroll Lock Mechanism

```
Before Open:
┌──────────────────┐
│  Page Content    │ ← scrollY = 500px
│  [scrollable]    │
│                  │
│  [Open Modal]    │
│                  │
│  More content... │
└──────────────────┘

Calculate:
scrollbarWidth = window.innerWidth - 
                 document.documentElement.clientWidth
// Example: 1920 - 1905 = 15px

Lock Body:
body.style.position = 'fixed'
body.style.top = '-500px'    // Negative scroll position
body.style.paddingRight = '15px'  // Prevent shift

Result:
┌──────────────────┐
│  Page Content    │ ← Fixed at -500px
│  [LOCKED]        │    No jump because
│                  │    padding added
│  ╔══════════╗    │
│  ║  MODAL   ║    │
│  ║          ║    │
│  ╚══════════╝    │
└──────────────────┘

On Close:
window.scrollTo(0, 500)  // Restore scroll
body.style.position = ''
body.style.top = ''
body.style.paddingRight = ''
```

## Animation Timeline

```
t=0ms    Overlay: opacity 0 → 1
         Modal: scale(0.95) translateY(20px)
         Blur: 0px

t=100ms  Overlay: opacity transitioning
         Modal: Starting spring animation
         Blur: 0px → 10px

t=200ms  Overlay: opacity ~0.7
         Modal: scale(0.97) translateY(10px)
         Blur: ~5px

t=300ms  Overlay: opacity 1 ✓
         Modal: scale(0.99) translateY(2px)
         Blur: 10px ✓

t=350ms  Modal: scale(1) translateY(0) ✓
         [Spring bounce settles]

t=400ms  All animations complete
         Modal fully visible and interactive
```

## Responsive Breakpoints

```
Desktop (> 768px)
┌────────────────────────────┐
│  ┌──────────────────────┐  │
│  │  Modal (500-850px)   │  │
│  │                      │  │
│  │  [Cancel]  [Save]    │  │ ← Horizontal
│  └──────────────────────┘  │
└────────────────────────────┘

Mobile (< 640px)
┌────────────────┐
│ ┌────────────┐ │
│ │   Modal    │ │
│ │  (Full-W)  │ │
│ │            │ │
│ │  [Save]    │ │ ← Vertical
│ │  [Cancel]  │ │    (Stacked)
│ └────────────┘ │
└────────────────┘
```

## Event Handling

```
┌─ Click Overlay ────────────┐
│ onClick={handleOverlayClick}│
└────────┬───────────────────┘
         │
    ┌────▼─────┐
    │closeOn   │
    │Overlay   │ Yes → onClose()
    │Click?    │
    └────┬─────┘
         │ No
         ▼
    [No action]


┌─ Press ESC Key ────────┐
│ keydown event          │
└────────┬───────────────┘
         │
    ┌────▼──────┐
    │e.key ===  │
    │'Escape'?  │ Yes → onClose()
    └───────────┘


┌─ Click Close Btn ──────┐
│ onClick={onClose}      │
└────────┬───────────────┘
         │
         ▼
    onClose() → setIsOpen(false)
```

## CSS Specificity

```
Low         →        High
─────────────────────────────

.modal              (0,1,0)
.modal.wide         (0,2,0)
.modal-overlay      (0,1,0)
.modal-header       (0,1,0)
.modal-content      (0,1,0)
.modal-footer       (0,1,0)

Custom:
.modal.custom-style (0,2,0)
```

## Size Calculations

```
Default Modal:
┌──────────────────────────────┐
│ max-width: 500px             │
│ max-height: calc(100vh-3rem) │
│ padding: 1.5rem (overlay)    │
└──────────────────────────────┘

Actual Available:
viewport height: 1080px
- overlay padding: 48px (1.5rem × 2)
= max modal: 1032px

Content Area:
modal height: 1032px
- header: ~70px
- footer: ~68px
= content: ~894px scrollable


Wide Modal:
┌──────────────────────────────┐
│ max-width: 850px             │
│ Same height calculation      │
└──────────────────────────────┘
```

---

**This architecture ensures**:
✅ Perfect centering at all times
✅ No layout shift or content jump
✅ Sticky header/footer always visible
✅ Smooth, hardware-accelerated animations
✅ Full accessibility and keyboard support
✅ Mobile-responsive with smart button stacking
