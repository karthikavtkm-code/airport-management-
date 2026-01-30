# Modal Component - Quick Reference

## Import
```jsx
import Modal from '../components/Modal';
```

## Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `isOpen` | boolean | **required** | Show/hide modal |
| `onClose` | function | **required** | Close handler |
| `title` | string | - | Header title |
| `children` | ReactNode | **required** | Modal body |
| `footer` | ReactNode | - | Footer content |
| `wide` | boolean | `false` | 850px vs 500px |
| `className` | string | `""` | Custom CSS class |
| `closeOnOverlayClick` | boolean | `true` | Click outside to close |
| `showCloseButton` | boolean | `true` | Show X button |

## Basic Template
```jsx
const [isOpen, setIsOpen] = useState(false);

<button onClick={() => setIsOpen(true)}>Open</button>

<Modal
    isOpen={isOpen}
    onClose={() => setIsOpen(false)}
    title="Title"
    footer={
        <>
            <button className="btn btn-outline" onClick={() => setIsOpen(false)}>
                Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSave}>
                Save
            </button>
        </>
    }
>
    {/* Your content here */}
</Modal>
```

## Common Patterns

### Form Modal
```jsx
<Modal isOpen={isOpen} onClose={close} title="Add Item"
    footer={<><button>Cancel</button><button type="submit" form="myForm">Save</button></>}>
    <form id="myForm" onSubmit={handleSubmit}>
        <div className="form-group">
            <label>Name</label>
            <input type="text" />
        </div>
    </form>
</Modal>
```

### Confirmation
```jsx
<Modal isOpen={isOpen} onClose={close} title="Confirm"
    closeOnOverlayClick={false}
    footer={<><button>Cancel</button><button className="btn-danger">Delete</button></>}>
    <div className="text-center">
        <p>⚠️ Are you sure?</p>
    </div>
</Modal>
```

### Wide Layout
```jsx
<Modal isOpen={isOpen} onClose={close} title="Details" wide>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'2rem'}}>
        <div>Left</div><div>Right</div>
    </div>
</Modal>
```

### No Close Options
```jsx
<Modal isOpen={isOpen} onClose={close} title="Processing"
    closeOnOverlayClick={false} showCloseButton={false}>
    <p>Please wait...</p>
</Modal>
```

## CSS Classes

### Form Groups
```jsx
<div className="form-group">
    <label>Label</label>
    <input type="text" />
</div>
```

### Buttons
```jsx
<button className="btn btn-primary">Primary</button>
<button className="btn btn-outline">Outline</button>
<button className="btn btn-danger">Danger</button>
```

## Keyboard Shortcuts
- **ESC**: Close modal
- **Tab**: Navigate elements
- **Enter**: Submit form

## Mobile Behavior
- Stacks buttons vertically < 640px
- Full width buttons
- Adjusted padding

## Best Practices
✅ Always provide `title` for accessibility
✅ Use `type="button"` on footer buttons
✅ Add form `id` and use `form` attribute on submit button
✅ Show loading states during async operations
✅ Test on mobile devices

❌ Don't nest modals
❌ Don't make forms too long
❌ Don't forget to handle errors
❌ Don't use inline styles for layout

## Troubleshooting
**Not centering?** → Check parent transforms
**Background scrolling?** → Verify `modal-root` div exists
**Buttons not stacking?** → Check modal width on mobile

## Resources
- Full guide: `MODAL_GUIDE.md`
- Demo page: `ModalDemo.jsx`
- Summary: `MODAL_FIX_SUMMARY.md`
