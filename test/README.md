# E2E Testing Guide

## Overview

This directory contains End-to-End (E2E) tests for the Task Board Backend API.

## Test Files

- `app.e2e-spec.ts` - Basic application health check tests
- `tasks.e2e-spec.ts` - Comprehensive task management tests (requires Supabase)

## Running E2E Tests

### Run All E2E Tests

```bash
npm run test:e2e
```

### Run Specific Test File

```bash
npm run test:e2e -- app.e2e-spec.ts
npm run test:e2e -- tasks.e2e-spec.ts
```

### Run with Increased Timeout

```bash
npm run test:e2e -- --testTimeout=30000
```

## Prerequisites

### For `app.e2e-spec.ts`

- No external dependencies required
- Tests basic application bootstrap and health check

### For `tasks.e2e-spec.ts`

## Requires real Supabase connection

- Valid `.env` file with:
  - `SUPABASE_URL`
  - `SUPABASE_SERVICE_KEY`
  - `GEMINI_API_KEY`

## Important Notes

### Why tasks.e2e-spec.ts is Skipped by Default

The `tasks.e2e-spec.ts` file is marked with `describe.skip()` because:

1. **External Dependencies**: Requires live Supabase database connection
2. **Email Validation**: Supabase Auth has strict email validation
3. **Data Persistence**: Tests create real data that needs cleanup
4. **CI/CD Compatibility**: Skipped to avoid requiring infrastructure in CI/CD pipelines

### Running Skipped Tests Locally

To run the skipped tests with proper environment setup:

1. Ensure you have valid Supabase credentials in `.env`
2. Remove `.skip` from `describe.skip()` in `tasks.e2e-spec.ts`
3. Run: `npm run test:e2e -- tasks.e2e-spec.ts`

## Test Coverage

### app.e2e-spec.ts

- ✅ Application bootstrap
- ✅ Health check endpoint

### tasks.e2e-spec.ts (When Enabled)

- Sequential Task ID generation (task-01, task-02, task-03...)
- Gap-filling logic when tasks are deleted
- CRUD operations (Create, Read, Update, Delete)
- Filtering by status
- Search functionality
- Pagination
- Task summaries (legacy and status-based)
- User isolation (independent task sequences per user)
- Error handling (401, 404, 400)

## Unit Tests vs E2E Tests

| Type                  | Coverage | Speed | Dependencies  | Status              |
| --------------------- | -------- | ----- | ------------- | ------------------- |
| **Unit Tests**        | 74 tests | Fast  | None (mocked) | ✅ All Passing      |
| **E2E Tests (app)**   | 1 test   | Fast  | None          | ✅ Passing          |
| **E2E Tests (tasks)** | 21 tests | Slow  | Supabase      | ⏭️ Skipped (Manual) |

## Recommendations

- **For CI/CD**: Use unit tests (74 tests, all passing)
- **For Local Development**: Enable e2e tests with proper environment
- **For Manual QA**: Use Swagger UI at `/docs` endpoint

## Troubleshooting

### "Email address is invalid" Error

- This is a Supabase Auth validation error
- Supabase requires properly formatted email addresses
- Test emails with timestamps may not pass validation

### Connection Timeout

- Increase timeout: `--testTimeout=30000`
- Check Supabase connection in `.env`

### Database Cleanup

- E2E tests should clean up after themselves
- Check `afterAll()` hooks in test files

## Contributing

When adding new E2E tests:

1. Follow existing patterns in `tasks.e2e-spec.ts`
2. Include proper cleanup in `afterAll()` hooks
3. Document any external dependencies
4. Consider using `describe.skip()` if tests require specific infrastructure
