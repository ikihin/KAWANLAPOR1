# 🤝 Contributing to KawanLapor

Thank you for your interest in contributing to KawanLapor! This document provides guidelines and instructions for contributing.

---

## 🌟 Ways to Contribute

- 🐛 **Report bugs**: Found a bug? Let us know!
- 💡 **Suggest features**: Have an idea? Share it!
- 📖 **Improve documentation**: Help others understand better
- 🔧 **Submit code**: Fix bugs or add features
- 🎨 **Design improvements**: Enhance UI/UX
- 🌍 **Translations**: Add multi-language support
- 🧪 **Testing**: Help test new features

---

## 🚀 Getting Started

### 1. Fork the Repository

Click the "Fork" button on GitHub to create your copy.

### 2. Clone Your Fork

```bash
git clone https://github.com/YOUR_USERNAME/kawanlapor.git
cd kawanlapor
```

### 3. Set Up Development Environment

```bash
# Install dependencies
npm install

# Create a feature branch
git checkout -b feature/your-feature-name
```

### 4. Configure Supabase

Follow the [SETUP.md](SETUP.md) guide to configure your Supabase backend.

---

## 💻 Development Workflow

### 1. Make Your Changes

- Write clean, readable code
- Follow existing code style
- Add comments for complex logic
- Test your changes thoroughly

### 2. Code Style

We use:
- **ESLint** for linting
- **Prettier** for formatting
- **TypeScript** for type safety

```bash
# Check linting
npm run lint

# Auto-fix linting issues
npm run lint -- --fix
```

### 3. Commit Guidelines

Use clear, descriptive commit messages:

```bash
# Good commits
git commit -m "Add search functionality to reports"
git commit -m "Fix verification count bug"
git commit -m "Update README with deployment steps"

# Bad commits
git commit -m "fix stuff"
git commit -m "updates"
git commit -m "wip"
```

**Commit Message Format**:
```
<type>: <subject>

<body> (optional)

<footer> (optional)
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

### 4. Test Your Changes

```bash
# Run development server
npm run dev

# Test in browser
# - Connect wallet
# - Create report
# - Verify report
# - Add comment
# - Check all features
```

### 5. Push Changes

```bash
git push origin feature/your-feature-name
```

---

## 🔀 Pull Request Process

### 1. Create Pull Request

1. Go to your fork on GitHub
2. Click "New Pull Request"
3. Select `main` as base branch
4. Select your feature branch

### 2. PR Description Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update
- [ ] Refactoring
- [ ] Other (specify)

## Testing
How has this been tested?

## Screenshots (if applicable)
Add screenshots for UI changes

## Checklist
- [ ] Code follows project style
- [ ] Self-reviewed code
- [ ] Commented complex code
- [ ] Updated documentation
- [ ] No new warnings
- [ ] Tested locally
```

### 3. Review Process

- Maintainers will review your PR
- Address any requested changes
- Once approved, PR will be merged

---

## 🐛 Reporting Bugs

### Before Reporting

1. **Search existing issues**: Your bug might already be reported
2. **Test on latest version**: Ensure bug exists in latest code
3. **Reproduce consistently**: Can you make it happen again?

### Bug Report Template

```markdown
**Bug Description**
Clear description of the bug

**Steps to Reproduce**
1. Go to '...'
2. Click on '...'
3. Scroll down to '...'
4. See error

**Expected Behavior**
What should happen

**Actual Behavior**
What actually happens

**Screenshots**
If applicable

**Environment**
- OS: [e.g., Windows 11]
- Browser: [e.g., Chrome 120]
- Wallet: [e.g., Phantom 23.x]
- Network: [e.g., Devnet]

**Additional Context**
Any other relevant information
```

---

## 💡 Suggesting Features

### Feature Request Template

```markdown
**Feature Description**
Clear description of the feature

**Problem it Solves**
What problem does this solve?

**Proposed Solution**
How should it work?

**Alternatives Considered**
Other solutions you've thought of

**Additional Context**
Mockups, examples, etc.
```

---

## 📝 Code Guidelines

### React Components

```typescript
// Good: Functional component with TypeScript
interface MyComponentProps {
  title: string
  onAction: () => void
}

export function MyComponent({ title, onAction }: MyComponentProps) {
  const [state, setState] = useState<string>('')
  
  return (
    <div className="container">
      <h1>{title}</h1>
      <button onClick={onAction}>Action</button>
    </div>
  )
}
```

### File Naming

- Components: `PascalCase.tsx` (e.g., `ReportCard.tsx`)
- Utils: `camelCase.ts` (e.g., `formatDate.ts`)
- Types: `index.ts` in `types/` folder
- Styles: `kebab-case.css` (e.g., `global.css`)

### Component Structure

```typescript
// 1. Imports
import { useState } from 'react'
import { IconName } from 'lucide-react'
import { ComponentName } from './ComponentName'

// 2. Types/Interfaces
interface Props {
  // ...
}

// 3. Component
export function ComponentName({ prop }: Props) {
  // 4. State
  const [state, setState] = useState()
  
  // 5. Effects
  useEffect(() => {
    // ...
  }, [])
  
  // 6. Handlers
  const handleAction = () => {
    // ...
  }
  
  // 7. Render
  return (
    <div>
      {/* ... */}
    </div>
  )
}
```

### Styling with Tailwind

```tsx
// Good: Organized, readable classes
<div className="flex items-center gap-4 px-6 py-4 bg-white rounded-lg shadow-md">
  <Icon className="w-6 h-6 text-blue-600" />
  <span className="text-lg font-semibold text-gray-900">Title</span>
</div>

// Bad: Unorganized, hard to read
<div className="px-6 text-gray-900 gap-4 bg-white items-center shadow-md flex py-4 rounded-lg">
  ...
</div>
```

---

## 🧪 Testing

### Manual Testing Checklist

For any changes, test:

- [ ] Wallet connection/disconnection
- [ ] Report creation (with/without image)
- [ ] Report verification
- [ ] Comment system
- [ ] Search functionality
- [ ] Filters (category, status, location)
- [ ] Map view (if reports have coordinates)
- [ ] Activities timeline
- [ ] Leaderboard updates
- [ ] Notifications
- [ ] Responsive design (mobile/tablet/desktop)
- [ ] Browser compatibility (Chrome, Firefox, Safari)

### Future: Automated Tests

We welcome contributions to add:

- Unit tests (Vitest)
- Integration tests
- E2E tests (Playwright/Cypress)

---

## 📚 Resources

### Project Documentation

- [README.md](README.md) - Main documentation
- [SETUP.md](SETUP.md) - Setup guide
- [CONTRIBUTING.md](CONTRIBUTING.md) - This file

### External Resources

- [React Docs](https://react.dev)
- [Solana Docs](https://solana.com/docs)
- [Supabase Docs](https://supabase.com/docs)
- [Tailwind CSS](https://tailwindcss.com)

---

## 🏆 Recognition

Contributors will be:

- Listed in README.md
- Credited in release notes
- Mentioned in project updates
- Added to CONTRIBUTORS.md (if created)

---

## ❓ Questions?

- **Technical questions**: Open a GitHub Discussion
- **Quick help**: Check existing Issues/PRs
- **General questions**: Contact maintainers

---

## 📜 Code of Conduct

Be respectful, inclusive, and constructive:

✅ **Do**:
- Be respectful and professional
- Provide constructive feedback
- Help others learn
- Follow project guidelines

❌ **Don't**:
- Use offensive language
- Harass or discriminate
- Spam or troll
- Submit low-quality contributions

---

**Thank you for contributing to KawanLapor! 🎉**

_Together we build better civic tech for communities._
