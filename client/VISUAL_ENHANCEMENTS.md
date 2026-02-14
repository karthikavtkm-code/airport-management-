# ✨ Visual Enhancements Summary

## 🚀 Hero Section Redesign

The **Hero Section** has been completely overhauled to match a premium, modern developer portfolio standard.

### **Key Improvements**

1.  **Typography Upgrade** 🔡
    - Headings now use **Poppins** for a bold, modern look.
    - Body text uses **Inter** for optimal readability.
    - Added `font-poppins` and `font-inter` to Tailwind config.

2.  **Professional Profile** 📸
    - Replaced generic avatar with a **high-quality professional photo** (placeholder).
    - Styled with a **rounded-square (squircle)** shape and **soft shadows**.
    - Added subtle **depth layers** and a floating "Open to Work" badge.

3.  **Modern Layout** 📐
    - Switched to a **balanced 2-column layout**.
    - Left limits text width for readability.
    - Right showcases the profile with decorative elements.

4.  **Visual Depth & Logic** 🎨
    - Added **ambient background glows** (cyan/blue) for depth without clutter.
    - Floating **3D emojis** (💻, 🚀) add a playful yet professional touch.
    - **Glassmorphism** effects on badges.

5.  **Interactive Elements** 🖱️
    - **Primary Button:** Dark gradient with arrow animation on hover.
    - **Secondary Button:** Clean outline style.
    - Social icons have **hover lift & color** transitions.

### **how to Customize**
To change the profile picture, edit `src/components/Hero.jsx`:
```javascript
<img 
    src="YOUR_IMAGE_URL_HERE" 
    alt="Your Name" 
    ...
/>
```
