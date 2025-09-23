# 🚀 JavaScript Methods Cheat Sheet - Moving Man React Project

## 📋 **Quick Reference Guide for All Methods Used in This Project**

---

## 🎯 **Simulation3D Component Methods**

### **React Hooks:**
```javascript
useRef(performance.now())     // Store performance timestamp (L48)
useEffect(() => {}, [])       // Run animation loop when dependencies change (L51)
```

### **Performance & Animation:**
```javascript
performance.now()             // Get current timestamp in milliseconds (L48, L57)
requestAnimationFrame(loop)   // Schedule next animation frame (L68, L70)
cancelAnimationFrame(raf)     // Cancel scheduled animation frame (L71)
```

### **Array Methods:**
```javascript
Array.from({ length: 21 }, (_, i) => i - 10)  // Create array [-10, -9, ..., 10] (L92)
.map(i => ...)                                 // Transform each element (L92)
```

### **Conditional Rendering:**
```javascript
i % 2 === 0 && (JSX)          // Render only if condition is true (L93)
```

---

## 📊 **Charts Component Methods**

### **React Hooks:**
```javascript
useState(false)               // State for drag functionality (L156)
useRef([])                    // Store chart references (L157)
```

### **Number Validation & Formatting:**
```javascript
Number.isFinite(Number(n))    // Check if number is finite (not NaN/Infinity) (L160)
Number(n).toFixed(2)          // Format number to 2 decimal places (L160)
Number(n)                     // Convert value to number (L160)
```

### **Array Methods:**
```javascript
.map(item => ({ x: item.t, y: item[valueKey] }))  // Transform data for charts (L167)
.find(ref => ref && ref.canvas === canvas)        // Find chart by canvas (L202)
```

### **DOM Methods:**
```javascript
event.target.tagName          // Get HTML tag name (L192)
event.target                  // Get the element that triggered event (L201)
canvas.offsetLeft             // Get element's left position (L213)
canvas.offsetWidth            // Get element's width (L214)
event.clientX                 // Get mouse X coordinate (L213)
```

### **Math Methods:**
```javascript
Math.max(0, Math.min(getMaxTime(), timeValue))  // Clamp value between 0 and max (L215)
```

### **String Methods:**
```javascript
color + '20'                  // String concatenation (add transparency) (L169)
```

---

## 🏠 **App Component Methods**

### **React Hooks:**
```javascript
useState({})                  // State management (L330, L339)
useRef(performance.now())     // Performance tracking (L48)
useEffect(() => {}, [])       // Side effects (L51)
```

### **Number Validation & Formatting:**
```javascript
Number.isFinite(num)          // Check if number is finite (L354, L359)
Number(n).toFixed(2)          // Format to 2 decimals (L354, L360)
isNaN(num)                    // Check if value is NaN (L359)
num.toFixed(2)                // Format number (L360)
s.endsWith('.00')             // Check if string ends with '.00' (L361)
s.endsWith('0')               // Check if string ends with '0' (L362)
s.slice(0, -3)                // Remove last 3 characters (L361)
s.slice(0, -1)                // Remove last character (L362)
```

### **Array Methods:**
```javascript
[...prev.recordedStates, newItem]  // Spread operator + add item (L536)
.map(state => ({ ... }))           // Transform array elements (L410, L433)
.find(s => Math.abs(s.time - newTime) < 0.1)  // Find closest match (L561)
```

### **Math Methods:**
```javascript
Math.abs(value)               // Get absolute value (L500, L561)
Math.max(value1, value2)      // Get maximum value (L215)
Math.min(value1, value2)      // Get minimum value (L215)
```

### **Object Methods:**
```javascript
{ ...prev, newProperty: value }    // Spread operator + update property (L373, L389, L404, etc.)
Object.keys(obj)                   // Get object keys (if used)
Object.values(obj)                 // Get object values (if used)
```

### **String Methods:**
```javascript
e.target.value                // Get input value (L618, L630, L642)
Number(e.target.value) || 0   // Convert to number, default to 0 (L618, L630, L642)
```

### **Array Access:**
```javascript
array[array.length - 1]       // Get last element (L184, L186, L482, L486)
array[0]                      // Get first element (L497)
```

---

## 🔧 **Common Patterns Used Throughout**

### **1. Conditional Rendering:**
```javascript
condition && (JSX)            // Render if true
condition ? valueA : valueB   // Ternary operator
```

### **2. Event Handling:**
```javascript
onClick={handler}             // Click events
onChange={(e) => handler(e)}  // Input change events
onMouseDown={handler}         // Mouse events
onMouseMove={handler}
onMouseUp={handler}
onMouseLeave={handler}
```

### **3. State Updates:**
```javascript
setState(prev => ({ ...prev, newProp: value }))  // Update object state
setState(newValue)                                // Replace state
```

### **4. Function Definitions:**
```javascript
const functionName = (param) => { ... }           // Arrow function
const functionName = (param) => expression        // Arrow function (implicit return)
function functionName(param) { ... }              // Regular function
```

### **5. Array Creation:**
```javascript
Array.from({ length: n }, (_, i) => i)  // Create array [0, 1, 2, ..., n-1]
[...array]                               // Spread array
[item1, item2, item3]                   // Array literal
```

---

## 🎯 **Quick Method Lookup by Purpose**

### **Number Operations:**
- `Number()` - Convert to number
- `Number.isFinite()` - Check if finite
- `toFixed(2)` - Format to 2 decimals
- `Math.max()` - Get maximum
- `Math.min()` - Get minimum
- `Math.abs()` - Get absolute value

### **String Operations:**
- `endsWith()` - Check string ending
- `slice()` - Extract substring
- `+` - Concatenate strings

### **Array Operations:**
- `map()` - Transform elements
- `find()` - Find element
- `[...array]` - Spread array
- `array[length-1]` - Get last element

### **DOM Operations:**
- `event.target` - Get event target
- `offsetLeft` - Get left position
- `offsetWidth` - Get width
- `clientX` - Get mouse X

### **React Operations:**
- `useState()` - State management
- `useRef()` - Reference storage
- `useEffect()` - Side effects
- `setState()` - Update state

---

## 💡 **Pro Tips for Learning**

### **1. Test Methods in Browser Console:**
```javascript
// Open browser console and try:
Number(5)                    // 5
Number.isFinite(5)           // true
(5).toFixed(2)               // "5.00"
Math.max(1, 5)               // 5
```

### **2. Focus on One Method at a Time:**
- Don't try to understand everything at once
- Pick one method and test it
- Look for it in the code

### **3. Understand the Pattern:**
- Most methods follow: `object.method(parameters)`
- Some are standalone: `Math.max(a, b)`
- Some are chained: `Number(n).toFixed(2)`

### **4. Common Combinations:**
```javascript
// Number validation + formatting (L354)
Number.isFinite(Number(n)) ? Number(n).toFixed(2) : '0'

// Array transformation (L167)
array.map(item => ({ x: item.t, y: item.v }))

// State update (L373, L389, L404, etc.)
setState(prev => ({ ...prev, newProp: value }))
```

---

## 🚀 **Ready to Study!**

Now you can quickly look up any method you see in the code without breaking your study flow! 

**Remember:** Focus on understanding what the code does first, then dive into the methods! 🎯
