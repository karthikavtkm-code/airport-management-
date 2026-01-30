# 🧪 How to Test Origin/Destination Validation

## 📍 Navigation Path

To access the Passenger Services Dashboard with the new validation:

### Option 1: Via Sidebar Navigation
1. **Open your application** at `http://localhost:5173`
2. **Login** to your dashboard
3. In the **sidebar**, navigate to:
   ```
   Airport → Passenger Services → Passengers
   ```
   OR click directly on **"Passengers"** if visible

### Option 2: Via Tickets Tab
1. Navigate to **Passenger Services**
2. Click on the **"Tickets"** or **"Bookings"** tab at the top

---

## ✅ Testing Steps

### Test 1: Add New Booking with Validation

1. **Click "Add Ticket"** button (should be visible in the Tickets tab)
2. **Fill in Passenger Name**: e.g., "John Doe"
3. **Select Origin**: Choose any city, e.g., "London (LHR)"
4. **Select Destination**: Choose the **SAME city** as Origin (e.g., "London (LHR)")

**Expected Results:**
- ❌ Both Origin and Destination fields get **RED borders** (2px solid)
- ⚠️ **Warning triangle icons** appear next to field labels
- 📝 **Error message boxes** appear below both fields
- 🚨 **Global error banner** appears at the bottom with:
  - Red circular icon with warning symbol
  - Title: "Invalid Booking Configuration"
  - Message: "Origin and Destination cannot be the same..."
- 🔒 **Save/Create button is DISABLED** (grayed out, 50% opacity)
- ⚠️ **Warning icon appears on the button**
- 💡 **Hover over button** to see tooltip: "Please fix validation errors before saving"

5. **Change Destination** to a different city (e.g., "New York (JFK)")

**Expected Results:**
- ✅ All red borders **disappear**
- ✅ All warning icons **disappear**
- ✅ All error messages **clear**
- ✅ Global error banner **disappears**
- ✅ Save button becomes **enabled** (full opacity, clickable)

---

### Test 2: Edit Existing Booking

1. **Click Edit icon** on any existing ticket
2. **Change Origin** to match the current Destination
3. **Verify** same validation behavior as Test 1
4. **Change back** to different cities
5. **Verify** errors clear

---

### Test 3: Disabled Options

1. **Open Add Ticket modal**
2. **Select Origin**: e.g., "London (LHR)"
3. **Open Destination dropdown**
4. **Verify**: "London (LHR)" option is **disabled/grayed out** in the Destination dropdown
5. **Select a different Destination**: e.g., "Paris (CDG)"
6. **Open Origin dropdown**
7. **Verify**: "Paris (CDG)" option is now **disabled/grayed out** in the Origin dropdown

---

## 🔍 Troubleshooting

### If you don't see the changes:

1. **Hard Refresh Browser**:
   - Windows: `Ctrl + Shift + R`
   - Mac: `Cmd + Shift + R`

2. **Clear Browser Cache**:
   - Open DevTools (F12)
   - Right-click refresh button → "Empty Cache and Hard Reload"

3. **Check Console for Errors**:
   - Open DevTools (F12)
   - Go to Console tab
   - Look for any red errors
   - Share them if you see any

4. **Verify You're on the Right Page**:
   - Make sure you're on the **Tickets/Bookings** tab
   - NOT on Passengers, Baggage, or Lounge tabs
   - The validation ONLY works on the **Tickets** section

5. **Check Network Tab**:
   - Open DevTools → Network tab
   - Look for a call to `/api/routes/locations`
   - If it's failing, the dropdowns won't populate

---

## 📸 What You Should See

### Before (Valid State):
- Clean white form
- Normal gray borders on dropdowns
- Blue "Save" button (enabled)

### After Selecting Same City (Error State):
- **RED borders** on Origin and Destination fields
- **Warning icons** (⚠️) next to labels
- **Red error boxes** below each field
- **Large red banner** at bottom
- **Grayed out Save button** with warning icon

---

## 🎯 Quick Test

**Fastest way to test:**
1. Go to Passenger Services → Passengers
2. Click "Tickets" tab
3. Click "Add Ticket"
4. Select "London (LHR)" for BOTH Origin and Destination
5. **You should immediately see RED everywhere!**

---

## 📞 If Still Not Working

Please check:
1. Are you logged in?
2. Are you on the Tickets tab?
3. Did the page reload after the code changes?
4. Any errors in the browser console?
5. Is the backend running on port 5000?

Take a screenshot of what you see and I can help debug!
