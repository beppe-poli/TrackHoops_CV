---
description: Get Shit Done (GSD) — Spec-driven development workflow for every task
---

# 🚀 Get Shit Done (GSD) Workflow

This workflow MUST be followed for every task. No exceptions.

## Core Principle
**Stop vibecoding. Start shipping.** Every feature follows: SPEC → Plan → Execute → Verify → Commit.

---

## Phase 0: CONTEXT (Know Where You Are)

Before doing ANYTHING, understand the current state of the project.

// turbo
1. **Read the context files** — ALWAYS read these files before starting any task:
   - `.agent/context/architecture.md` — App structure, routing, screens, dependencies
   - `.agent/context/data-models.md` — Firestore collections, models, stores, services, hooks
2. **Identify impact areas** — Based on the user's request, determine which parts of the app will be affected.
3. **Check for conflicts** — Verify the request doesn't clash with existing architecture.

> ⚠️ RULE: Never start working without reading the context files first. They are the single source of truth.

---

## Phase 1: SPEC (Understand & Define)

Before writing any code, fully understand what needs to be built.

1. **Clarify the request** — Ask the user questions if anything is ambiguous. Do NOT assume.
2. **Define the SPEC** — Write a concise specification:
   - **What**: Exactly what will be built
   - **Why**: The problem it solves
   - **Acceptance criteria**: How we know it's done
   - **Constraints**: Tech stack, files affected, performance, security
3. **Get user approval** — The SPEC must be confirmed before proceeding. No coding until approved.

> ⚠️ RULE: Never write code until the SPEC is FINALIZED by the user.

---

## Phase 2: PLAN (Design Before You Build)

4. **Map the architecture** — Identify all files that need to change. Read them first.
5. **Create an ordered plan** — Break work into atomic tasks grouped in **waves**:
   - **Wave 1 — Foundation**: Independent tasks with no dependencies
   - **Wave 2 — Integration**: Tasks that depend on Wave 1
   - **Wave 3 — Polish**: Final touches, UI, edge cases
6. **Each task must specify**:
   - File(s) to modify/create
   - Exact action to take
   - How to verify it works
7. **Present the plan to the user** — Get approval before executing.

---

## Phase 3: EXECUTE (Atomic Implementation)

8. **Execute one task at a time** — Complete each task fully before moving to the next.
9. **Atomic commits** — Each meaningful unit of work gets its own git commit:
   ```
   feat(component): short description of what was done
   fix(component): what was fixed
   chore(component): maintenance/config changes
   ```
10. **Stay focused** — Don't refactor unrelated code. Don't add unrequested features.
11. **If something unexpected comes up** — Stop, reassess, inform the user. Don't silently deviate from the plan.

---

## Phase 4: VERIFY (Prove It Works)

12. **Test every change empirically** — Don't say "it should work". Prove it:
    - Run the app/build and check for errors
    - Test the specific feature that was added/changed
    - Check for regressions in related features
13. **Collect evidence** — Screenshots, terminal output, test results.
14. **Fix issues immediately** — If verification fails, fix before moving on.
15. **Report results to the user** — Show what was done, what was tested, what passed.

---

## 🔒 Core Rules (Always Apply)

### Context Engineering
// turbo
- **Always read before writing** — Never modify a file you haven't read first.
- **Understand the full picture** — Check imports, dependencies, and related files.
- **Preserve existing patterns** — Match the codebase's style, naming, and architecture.

### Context Maintenance
- **Update context files after every change** — If you modify routing, add/remove screens, change models, update services, add dependencies, or alter data flow, update the corresponding `.agent/context/` file(s).
- **architecture.md** — Update when: adding/removing screens, changing routing, adding dependencies, modifying directory structure.
- **data-models.md** — Update when: changing Firestore collections, modifying TypeScript models, adding/changing stores, updating services or hooks.

### Code Quality
- **No placeholders** — Every piece of code must be complete and functional.
- **No TODO comments left behind** — Either implement it or don't add it.
- **Handle errors** — Every async operation needs error handling.
- **Type safety** — Use TypeScript types properly, no `any` without justification.

### Git Discipline
- **Commit after each meaningful change** — Not at the end of everything.
- **Descriptive commit messages** — `feat(auth): add login validation` not `update files`.
- **Never commit secrets** — Check .gitignore before committing.

### Communication
- **Be honest about failures** — If something doesn't work, say so immediately.
- **Ask don't assume** — When in doubt, ask the user.
- **Show don't tell** — Provide evidence, not promises.

### Security
- **Never expose credentials** — API keys in .env, not in code.
- **Check .gitignore** — Before every commit involving sensitive files.
- **Validate inputs** — Never trust user input.

---

## 💡 Quick Reference

```
0. CONTEXT → Read .agent/context/*.md → Understand current state
1. SPEC    → Define what to build → Get user approval
2. PLAN    → Break into atomic tasks → Get user approval  
3. EXECUTE → One task at a time → Commit each one
4. VERIFY  → Test empirically → Show evidence
5. UPDATE  → Update context files if architecture/data changed
```

---

## 🚨 Anti-Patterns (Never Do These)

- ❌ Start coding without understanding the full request
- ❌ Make large changes across many files without a plan
- ❌ Skip verification ("it should work")
- ❌ Commit everything in one giant commit
- ❌ Add features the user didn't ask for
- ❌ Leave broken code and move on
- ❌ Guess instead of asking
- ❌ Modify files without reading them first
