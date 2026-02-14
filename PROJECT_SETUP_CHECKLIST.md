# Claude Code Project Setup & Workflow Checklist

## Phase 1: Preparation (Before Writing Code)

### 1.1 Create CLAUDE.md File
- [ ] Add Git repository address
- [ ] Add instruction: Keep code as clean as possible
- [ ] Add instruction: Save temporary testing files under `tmp/` folder (not in Git)
- [ ] Add instruction: Delete "dead" code when making changes
- [ ] Add instruction: Extract repeated code into separate files/functions
- [ ] Add instruction: Document substantial fixes in CLAUDE.md
- [ ] Add project-specific instructions as needed

#### Essential Workflow Instructions (Add to CLAUDE.md)
- [ ] **Approach-First Development**: "Before writing any code, you must describe your proposed approach in detail and wait for explicit approval. If the requirements are ambiguous or unclear in any way, always ask clarifying questions before proceeding with implementation. Never make assumptions about requirements."

- [ ] **Task Decomposition Rule**: "If a task requires changes to more than 3 files, stop immediately. Break the task down into smaller, manageable subtasks first. Present the breakdown for approval before proceeding. This helps maintain focus and reduces the risk of cascading errors."

- [ ] **Proactive Testing Strategy**: "After writing any code, you must: (1) List all the ways this change could potentially break existing functionality, (2) Suggest specific tests to cover these scenarios, (3) Identify edge cases that need consideration. Do this before marking the task as complete."

- [ ] **Test-Driven Bug Fixing**: "When addressing a bug, always follow this workflow: (1) First, write a test that reproduces the bug and fails, (2) Then fix the code, (3) Verify the test now passes, (4) Run related tests to ensure no regressions. Never fix a bug without a test that proves it's fixed."

- [ ] **Self-Improvement Loop**: "Every time I correct you or point out a mistake, you must immediately add a new, specific rule to this CLAUDE.md file to prevent that exact error from happening again. Include the date and context of the correction. This file should grow smarter with every mistake."

### 1.2 Set Up Hooks
Create hooks for event-triggered automation:
- [ ] Create hook: Prevent writing code to protected Git branches (e.g., `main`)
- [ ] Create hook: Prevent dangerous commands (permanent deletion prevention)
- [ ] Create hook: Automatic code formatting after significant changes
- [ ] Create hook: Code review on major changes
- [ ] Create hook: Code review before Git commits (blocking)
- [ ] (Optional) Configure advanced Git integration for team code reviews

### 1.3 Configure settings.json
- [ ] Copy from previous project or create new
- [ ] Add approved commands to prevent repetitive permission requests
- [ ] Configure when to call hooks
- [ ] Add MCP configurations (e.g., Playwright)
- [ ] Have CC search internet for Best Practices before writing

---

## Phase 2: Getting Started

### 2.1 Create Core Documentation Files

#### PRD File (.PRD)
- [ ] Create PRD file with CC Teams (5 roles: CEO, PM, Frontend, Backend, AI)
- [ ] Document background and business problem
- [ ] Define product being built
- [ ] Outline roadmap
- [ ] Write user stories
- [ ] Specify technical requirements
- [ ] Define success metrics
- [ ] Have CC ask maximum questions before starting
- [ ] Review and approve PRD before proceeding

#### Tech Spec File
- [ ] Create Tech Spec file with CC Teams
- [ ] Process product requirements into technical requirements
- [ ] Review and approve Tech Spec before proceeding

#### Status.md File
- [ ] Create Status.md file
- [ ] Document project information
- [ ] Document folder structure
- [ ] Document what each component contains
- [ ] Track completed work
- [ ] Track pending work
- [ ] Track unresolved bugs
- [ ] Update after almost every change

### 2.2 Link Documentation
- [ ] Add links to PRD, Tech Spec, and Status.md in CLAUDE.md
- [ ] Add instruction to CLAUDE.md: Update Status.md after each code change

---

## Phase 3: Working on the Project

### 3.1 Web Application Projects
- [ ] Install and configure Playwright MCP (mandatory for web apps)
- [ ] Set up automated debugging workflows

### 3.2 Development Best Practices
- [ ] Request detailed logs for each run (saved persistently)
- [ ] Commit to Git frequently (avoid "getting carried away" without checkpoints)
- [ ] Review code changes before each commit
- [ ] Use code review hooks to maintain quality

### 3.3 Optional Enhancements
- [ ] Explore Skills (mixed opinions on effectiveness)
- [ ] Use Sub Agents (mostly built-in to CC now)

---

## Phase 4: Special Considerations for AI/ML Projects

### 4.1 Data & Model Work - Extra Vigilance Required
- [ ] Verify CC hasn't simplified runtime (e.g., sampling instead of full dataset)
- [ ] Double-check numerical comparisons and interpretations
- [ ] Verify CC follows CLAUDE.md instructions (sometimes ignored)
- [ ] Understand the technical requirements deeply before delegating
- [ ] Verify output matches what was actually requested
- [ ] Maintain strong ML/DL knowledge to validate work
- [ ] Don't rely solely on CC for critical logic

### 4.2 Quality Assurance
- [ ] Review assumptions CC makes during implementation
- [ ] Validate data processing steps
- [ ] Verify model training procedures
- [ ] Check simulation accuracy
- [ ] Test edge cases manually

---

## Quick Reference: Critical Files

| File | Purpose |
|------|---------|
| `CLAUDE.md` | Instructions for Claude Code, links to all key files |
| `.PRD` | Product requirements, user stories, success metrics |
| `Tech Spec` | Technical requirements and implementation plan |
| `Status.md` | Current project state, structure, progress, bugs |
| `settings.json` | Approved commands, hook triggers, MCP configs |
| `.hooks/` | Event-triggered automation scripts |
| `tmp/` | Temporary testing files (not in Git) |

---

## Notes & Warnings

⚠️ **Model Limitations:**
- Makes bugs frequently - critical developers must understand requirements deeply
- May simplify operations without being asked (especially with large datasets)
- Sometimes confused with numerical comparisons
- May ignore CLAUDE.md instructions occasionally

✅ **When It Works Well:**
- Enables solo developers to tackle ambitious projects
- Accelerates development when paired with strong technical knowledge
- Most effective with clear documentation and frequent checkpoints

💡 **Knowledge Requirements:**
- Basic projects: Programming knowledge helpful but not strictly required
- AI/ML projects: Deep technical knowledge essential for validation
- Code review: Understand enough to verify CC did what was requested
