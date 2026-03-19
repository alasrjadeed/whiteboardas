# 🔧 Common Issues & Solutions Archive

**Last Updated:** March 17, 2026  
**Purpose:** Quick reference for fixing recurring issues

---

## 📋 **Table of Contents**

1. [Blank Page / No Display](#1-blank-page--no-display)
2. [Server Not Starting](#2-server-not-starting)
3. [JSX Syntax Errors](#3-jsx-syntax-errors)
4. [Missing Icon Imports](#4-missing-icon-imports)
5. [Student Count Shows 0](#5-student-count-shows-0)
6. [Socket Connection Issues](#6-socket-connection-issues)
7. [Duplicate Features/Buttons](#7-duplicate-featuresbuttons)
8. [Component Not Rendering](#8-component-not-rendering)

---

## 🔴 **1. Blank Page / No Display**

### **Symptoms:**
- Browser shows blank white page
- Console shows: `Uncaught ReferenceError: X is not defined`
- Or: `Adjacent JSX elements must be wrapped`

### **Common Causes:**
1. Missing import statement
2. Unclosed JSX tags
3. Orphaned components outside parent div

### **Solutions:**

#### **A. Missing Import:**
```typescript
// ❌ ERROR: Settings is not defined
<div className="...">
  <Settings size={16} />
</div>

// ✅ FIX: Add to imports
import { Settings } from 'lucide-react';
```

#### **B. Unclosed Tags:**
```typescript
// ❌ ERROR: Adjacent JSX elements
<div className="toolbar">
  <button>Save</button>
  <button>Load</button>
// Missing closing </div>

<div className="grid">
  {/* Content */}
</div>

// ✅ FIX: Close all tags properly
<div className="toolbar">
  <button>Save</button>
  <button>Load</button>
</div>

<div className="grid">
  {/* Content */}
</div>
```

#### **C. Orphaned Components:**
```typescript
// ❌ ERROR: Component outside parent
</div>  {/* Closed parent too early */}
  <button>Orphaned button</button>
</div>

// ✅ FIX: Keep components inside parent
<div className="parent">
  <button>Child button</button>
</div>
```

### **Quick Debug:**
1. **Check Console (F12)** - Look for red errors
2. **Check Line Number** - Error message shows line
3. **Check Imports** - All components must be imported
4. **Check Tags** - All `<div>` must have `</div>`

---

## 🔴 **2. Server Not Starting**

### **Symptoms:**
- `ERR_CONNECTION_REFUSED`
- `This site can't be reached`
- Port 4173 not responding

### **Common Causes:**
1. Node process crashed
2. Port already in use
3. Server didn't start properly

### **Solutions:**

#### **A. Kill All Node Processes:**
```bash
# Windows
taskkill /F /IM node.exe

# Then restart
npm run dev
```

#### **B. Check Port:**
```bash
# See what's using port 4173
netstat -ano | findstr :4173

# If busy, kill process by PID
taskkill /F /PID [process-id]
```

#### **C. Wait for Startup:**
```
Server takes 10-15 seconds to start!

Wait for:
✅ VITE v6.2.0  ready in 1234 ms
✅ ➜  Local:   http://localhost:4173/
```

### **Prevention:**
- Always wait 15 seconds after `npm run dev`
- Don't spam refresh during startup
- Check terminal for "ready" message

---

## 🔴 **3. JSX Syntax Errors**

### **Symptoms:**
```
Adjacent JSX elements must be wrapped in an enclosing tag
Did you want a JSX fragment <>...</>?
```

### **Common Causes:**
1. Missing wrapping `<div>` or `<>`
2. Sibling elements without parent
3. Conditional rendering without wrapper

### **Solutions:**

#### **A. Wrap Siblings:**
```typescript
// ❌ ERROR: Adjacent elements
<div>Header</div>
<div>Content</div>

// ✅ FIX: Wrap in parent
<div>
  <div>Header</div>
  <div>Content</div>
</div>

// OR use fragment
<>
  <div>Header</div>
  <div>Content</div>
</>
```

#### **B. Conditional Rendering:**
```typescript
// ❌ ERROR: Unwrapped conditional
{isLoggedIn && (
  <div>Welcome</div>
  <button>Logout</button>
)}

// ✅ FIX: Wrap conditional
{isLoggedIn && (
  <div>
    <div>Welcome</div>
    <button>Logout</button>
  </div>
)}
```

### **Quick Fix:**
- Count opening `<div>` tags
- Count closing `</div>` tags
- They MUST match!
- Use VSCode's bracket matching

---

## 🔴 **4. Missing Icon Imports**

### **Symptoms:**
```
ReferenceError: [IconName] is not defined
```

### **Common Cause:**
Using icon without importing from lucide-react

### **Solution:**

```typescript
// ❌ ERROR: Using without import
<Settings size={16} />

// ✅ FIX: Add to import statement
import { Settings, Users, Lock } from 'lucide-react';
```

### **Prevention:**
When adding new icon:
1. Copy icon name from lucide.dev
2. Add to import list (alphabetical order)
3. Save file
4. Icon will work

### **Full Import Example:**
```typescript
import {
  Activity,
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Eye,
  EyeOff,
  FileDown,
  FileText,
  GraduationCap,
  Grid3X3,
  Image as ImageIcon,
  Lightbulb,
  Lock,
  LogOut,
  Maximize,
  MessageSquare,
  Mic,
  MicOff,
  MousePointer2,
  Pencil,
  Ruler,
  Send,
  Settings,  // ← Don't forget!
  Sigma,
  Square,
  Star,
  Trash2,
  Triangle,
  Users,
  X,
} from 'lucide-react';
```

---

## 🔴 **5. Student Count Shows 0**

### **Symptoms:**
- Dashboard shows "0 Students"
- Even though students joined

### **Common Causes:**
1. **NORMAL BEHAVIOR** - You're the teacher!
2. No students have actually joined
3. Socket not broadcasting student-joined event

### **Solutions:**

#### **A. This is Normal!**
```
Teacher doesn't count as student!

You MUST open a second browser tab:
1. Tab 1: Teacher (already open)
2. Tab 2: New tab → Join Session → Enter room code
3. Tab 1: Now shows "1 Student" ✅
```

#### **B. Check Socket Events:**
```typescript
// Server should log:
🎓 Student joined room: ABC123 name: student1
📢 Notifying teacher about student: student1

// Teacher console should show:
🎓 Student joined: { id: '...', name: 'student1' }
📊 Updated students: { 'socket-id': {...} }
```

#### **C. Verify Same Room:**
```
Teacher Room: ABC123
Student Enters: ABC123

Must match EXACTLY (case-sensitive, include dashes)
```

### **Test Procedure:**
1. Create session as teacher
2. Copy room code
3. Open NEW browser tab (Ctrl+T)
4. Go to: http://localhost:4173/join-session
5. Enter name: student1
6. Enter room code: [paste from teacher]
7. Click Join
8. Teacher tab updates: 0 → 1 Students ✅

---

## 🔴 **6. Socket Connection Issues**

### **Symptoms:**
- `Socket connection failed`
- `Cannot connect to server`
- Students can't join

### **Common Causes:**
1. Server not running
2. Wrong server URL
3. Firewall blocking
4. Socket.IO version mismatch

### **Solutions:**

#### **A. Check Server:**
```bash
# Server must be running
npm run dev

# Look for:
✅ Server running on http://localhost:4173
```

#### **B. Check Client Connection:**
```typescript
// App.tsx - Should be:
const newSocket = io();  // Auto-connects to same origin

// NOT:
const newSocket = io('http://different-server:4173');  // ❌
```

#### **C. Check Console:**
```
Teacher Console:
✅ Socket connected: teacher-socket-id

Student Console:
✅ Socket connected: student-socket-id

Server Console:
🔌 Client connected: socket-id
🚪 Join room: ABC123 by student1 as student
```

### **Prevention:**
- Always start server BEFORE opening browser
- Don't change socket configuration
- Keep Socket.IO versions matching

---

## 🔴 **7. Duplicate Features/Buttons**

### **Symptoms:**
- Same button appears twice
- Stats showing in multiple places
- Confusing UI layout

### **Common Causes:**
1. Component added in multiple places
2. Old code not removed when adding new
3. Copy-paste errors

### **Solutions:**

#### **A. Search for Duplicates:**
```bash
# In VSCode, search for:
Ctrl+Shift+F → "Attendance"

# Should appear ONCE in button
# If appears twice → Delete duplicate
```

#### **B. Organize Layout:**
```
Proper hierarchy (top to bottom):

1. Stats Bar (Students | Drawing | Waiting)
2. Teacher Actions Panel (All controls)
3. Quick Actions Toolbar (Most used)
4. Student Grid (Content)

Each section appears ONCE!
```

#### **C. Clean Up:**
```typescript
// ❌ ERROR: Two stats sections
<div className="stats">0 Students</div>
<TeacherActions students={students} />  // Has stats
<div className="more-stats">0 Students</div>

// ✅ FIX: One stats section
<div className="stats">0 Students</div>
<TeacherActions students={students} />
```

### **Prevention:**
- Before adding feature, search if it exists
- Keep single source of truth
- Use component props, don't duplicate

---

## 🔴 **8. Component Not Rendering**

### **Symptoms:**
- Component imported but doesn't show
- No errors in console
- Blank space where component should be

### **Common Causes:**
1. Conditional rendering always false
2. Component returns null
3. Z-index issues (hidden behind other elements)
4. Display: none in CSS

### **Solutions:**

#### **A. Check Conditionals:**
```typescript
// ❌ ERROR: Condition always false
{isTeacher && role === 'student' && (  // Never true!
  <Component />
)}

// ✅ FIX: Correct condition
{isTeacher && (
  <Component />
)}
```

#### **B. Check Returns:**
```typescript
// ❌ ERROR: Always returns null
const Component = () => {
  if (!data) return null;
  // Forgot to return something!
}

// ✅ FIX: Return JSX
const Component = () => {
  if (!data) return <div>Loading...</div>;
  return <div>{data}</div>;
}
```

#### **C. Check Z-Index:**
```typescript
// ❌ ERROR: Hidden behind other elements
<div style={{ zIndex: -1 }}>  // Behind everything
  <Component />
</div>

// ✅ FIX: Bring to front
<div style={{ zIndex: 100 }}>
  <Component />
</div>
```

### **Debug Steps:**
1. Add `console.log('Component rendering')` inside component
2. Check if log appears in console
3. If yes → Component renders but hidden
4. If no → Component not rendering (check conditionals)

---

## 🛡️ **Prevention Checklist**

### **Before Committing Code:**

- [ ] All imports present
- [ ] All JSX tags closed
- [ ] No duplicate components
- [ ] Console shows no errors
- [ ] Server starts successfully
- [ ] All features work in browser
- [ ] Test with teacher + student tabs

### **After Adding Feature:**

- [ ] Import added to top of file
- [ ] Component used once (no duplicates)
- [ ] Proper JSX structure (wrapped in parent)
- [ ] No TypeScript errors
- [ ] Server restarts without errors
- [ ] Feature works in browser

### **Common Quick Fixes:**

```bash
# 1. Server won't start
taskkill /F /IM node.exe
npm run dev

# 2. Blank page
# Check console → Fix first error → Refresh

# 3. Feature not showing
# Search for component → Check if imported → Check conditionals

# 4. Student count 0
# Open second tab → Join as student → Count updates
```

---

## 📞 **Emergency Recovery**

### **If Everything Breaks:**

```bash
# 1. Kill all processes
taskkill /F /IM node.exe

# 2. Clear cache
npm cache clean --force

# 3. Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# 4. Restart server
npm run dev

# 5. Hard refresh browser
Ctrl + Shift + R
```

### **Last Resort:**
```bash
# Restore from last known good version
git stash
git pull origin main
npm install
npm run dev
```

---

## 🛡️ **Feature Protection Guidelines**

### **Before Adding New Features:**

1. **Read LOCKED-FEATURES.md**
   - Understand which features are production-critical
   - Know which files/functions cannot be modified
   - Test all locked features first

2. **Create Backup Commit**
   ```bash
   git add .
   git commit -m "🔒 Backup before adding [FEATURE_NAME]"
   git push origin main
   ```

3. **Add Features in Isolation**
   - Create NEW components (don't modify existing)
   - Add NEW socket events (don't modify existing)
   - Use NEW state variables (don't modify existing)
   - Keep locked features untouched

4. **Test Thoroughly**
   - Run complete testing checklist
   - Verify all locked features still work
   - Check console for errors
   - Test on multiple browsers

### **Protected Features (NEVER MODIFY):**

- ✅ Teacher Dashboard stats and buttons
- ✅ Save to USB/PC functionality
- ✅ Save All Work functionality
- ✅ Student real-time sync
- ✅ Hide Names feature
- ✅ Google Integration
- ✅ All socket event handlers
- ✅ All button click handlers
- ✅ All modal components

### **Safe to Extend:**

- ✅ Add NEW buttons (in new locations)
- ✅ Add NEW modals (with new state)
- ✅ Add NEW socket events
- ✅ Add NEW components
- ✅ Add NEW pages

### **Testing Checklist (MUST PASS):**

- [ ] Lobby Lock works
- [ ] Hide Names works
- [ ] Push Board works
- [ ] Save Individual works (with name & class)
- [ ] Save All Work works (complete session)
- [ ] Student drawing syncs to teacher
- [ ] Google Integration button visible
- [ ] All modals open/close
- [ ] No console errors
- [ ] All buttons visible
- [ ] No features disappeared

---

## 📞 **Emergency Recovery**

### **If Features Break:**

1. **Immediate Rollback:**
   ```bash
   git revert HEAD
   npm run dev
   ```

2. **Check What Broke:**
   ```bash
   git diff HEAD~1
   ```

3. **Restore from LOCKED-FEATURES.md:**
   - Document has exact line numbers
   - Restore broken features
   - Test thoroughly

4. **Verify Recovery:**
   - Run full testing checklist
   - Confirm 100% working
   - Deploy only when zero errors

---

## 📚 **Additional Resources**

- **React Docs:** https://react.dev
- **Lucide Icons:** https://lucide.dev
- **Socket.IO Docs:** https://socket.io/docs
- **Vite Troubleshooting:** https://vite.dev/guide/troubleshooting
- **LOCKED-FEATURES.md:** Complete feature protection guide

---

**Remember:** Most issues are simple fixes! Check console, read error messages, and fix one thing at a time. 🎉

**PROTECTED FEATURES MUST NEVER BREAK!** Always test before deploying. 🔒

**Made with ❤️ by AL ASAR JADEED**

