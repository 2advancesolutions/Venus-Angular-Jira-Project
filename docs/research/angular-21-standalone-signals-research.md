# Angular 21 Standalone Components & Signals Research

## Latest Patterns and Best Practices (2024)

### Key Resources Identified
1. **Official Angular Documentation**: https://angular.dev/guide/signals
2. **Angular University Guide**: https://blog.angular-university.io/angular-signals/
3. **Angular 2024 Examples Repo**: https://github.com/valerisuleo/angular-2024
4. **Angular v21 Announcement**: https://blog.angular.dev/announcing-angular-v21-57946c34f14b

### Core Patterns for Angular 21 Standalone Components

#### 1. Standalone Component Structure
- Use `standalone: true` in component decorators
- Import `CommonModule` and `FormsModule` directly in components
- No need for NgModules
- Use `imports: [CommonModule, FormsModule, OtherStandaloneComponents]`

#### 2. Signals Best Practices
- Use `signal()` for reactive state management
- Use `computed()` for derived state
- Use `effect()` for side effects
- Prefer signals over RxJS for simple reactive patterns
- Use `linkedSignal` for dependent state

#### 3. Signal Components Patterns
- Use `input()` and `input.required()` for component inputs
- Use `output()` for component outputs
- Use `model()` for two-way binding
- Component inputs are signals by default in signal components

#### 4. Project Structure Recommendations
```
src/
├── app/
│   ├── components/
│   │   ├── standalone/
│   │   └── shared/
│   ├── services/
│   │   └── signals/
│   ├── models/
│   └── utils/
```

#### 5. State Management with Signals
- Create signal-based services for business logic
- Use `inject()` for dependency injection
- Keep components thin - move logic to services
- Use `resource()` for async data fetching

### Migration Patterns
- Gradually migrate from NgModule to standalone
- Use Angular CLI schematics for automatic migration
- Test thoroughly after each migration step
- Keep NgModules during transition period

### Performance Optimizations
- Use `ChangeDetectionStrategy.OnPush` with signals
- Leverage fine-grained reactivity
- Avoid unnecessary subscriptions with signals
- Use `untracked()` to prevent signal tracking when needed

### Common Pitfalls to Avoid
- Don't mix RxJS and signals unnecessarily
- Avoid deep signal nesting
- Don't overuse effects - prefer computed signals
- Ensure proper cleanup in effects

## Next Steps for Implementation
1. Set up Angular 21 project with standalone components
2. Implement signal-based state management
3. Create reusable standalone components
4. Establish service layer with signals
5. Add proper TypeScript strict mode configuration