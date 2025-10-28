/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

/**
 * E2E Tests for Tasks Module
 *
 * NOTE: These tests require a real Supabase connection and are designed for manual testing.
 *
 * To run these tests:
 * 1. Ensure .env file has valid SUPABASE_URL and SUPABASE_SERVICE_KEY
 * 2. Run: npm run test:e2e -- tasks.e2e-spec.ts
 *
 * Tests are skipped by default in CI/CD to avoid external dependencies.
 * Remove .skip to run tests locally with proper Supabase setup.
 */
describe.skip('Tasks E2E - Sequential Task ID Generation', () => {
  let app: INestApplication;
  let accessToken: string;
  let userId: string;
  let createdTaskIds: string[] = [];

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Apply same configuration as main.ts
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );

    await app.init();

    // Register and login a test user
    const uniqueEmail = `test-${Date.now()}@example.com`;

    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: uniqueEmail,
        password: 'TestPassword123!',
        username: 'E2E Test User',
      })
      .expect(201);

    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: uniqueEmail,
        password: 'TestPassword123!',
      })
      .expect(200);

    accessToken = loginResponse.body.data.access_token;
    userId = loginResponse.body.data.user.id;
  });

  afterAll(async () => {
    // Cleanup: Delete all created tasks
    for (const taskId of createdTaskIds) {
      await request(app.getHttpServer())
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
    }

    await app.close();
  });

  describe('Sequential Task ID Generation', () => {
    it('should create first task with task-01', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/tasks')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          title: 'First E2E Task',
          description: 'Testing task-01 generation',
          status: 'todo',
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.task_id).toBe('task-01');
      expect(response.body.data.title).toBe('First E2E Task');
      expect(response.body.data.user_id).toBe(userId);

      createdTaskIds.push(response.body.data.id);
    });

    it('should create second task with task-02', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/tasks')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          title: 'Second E2E Task',
          description: 'Testing task-02 generation',
          status: 'in_progress',
        })
        .expect(201);

      expect(response.body.data.task_id).toBe('task-02');
      createdTaskIds.push(response.body.data.id);
    });

    it('should create third task with task-03', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/tasks')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          title: 'Third E2E Task',
          description: 'Testing task-03 generation',
          status: 'done',
        })
        .expect(201);

      expect(response.body.data.task_id).toBe('task-03');
      createdTaskIds.push(response.body.data.id);
    });

    it('should retrieve all tasks with correct task_ids', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/tasks')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.data).toHaveLength(3);

      const taskIds = response.body.data.data.map((task: any) => task.task_id);
      expect(taskIds).toContain('task-01');
      expect(taskIds).toContain('task-02');
      expect(taskIds).toContain('task-03');
    });
  });

  describe('Gap-Filling Logic', () => {
    let task02Id: string;

    it('should delete task-02', async () => {
      // Find task-02's UUID
      const tasksResponse = await request(app.getHttpServer())
        .get('/api/tasks')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      const task02 = tasksResponse.body.data.data.find((task: any) => task.task_id === 'task-02');
      task02Id = task02.id;

      await request(app.getHttpServer())
        .delete(`/api/tasks/${task02Id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      // Remove from cleanup list
      createdTaskIds = createdTaskIds.filter((id) => id !== task02Id);
    });

    it('should verify task-02 is deleted', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/tasks')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      const taskIds = response.body.data.data.map((task: any) => task.task_id);
      expect(taskIds).not.toContain('task-02');
      expect(taskIds).toContain('task-01');
      expect(taskIds).toContain('task-03');
      expect(response.body.data.meta.total).toBe(2);
    });

    it('should reuse task-02 for new task (gap-filling)', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/tasks')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          title: 'Fourth E2E Task - Should be task-02',
          description: 'Testing gap-filling logic',
          status: 'todo',
        })
        .expect(201);

      // CRITICAL: Should reuse task-02, NOT create task-04
      expect(response.body.data.task_id).toBe('task-02');
      expect(response.body.data.title).toBe('Fourth E2E Task - Should be task-02');

      createdTaskIds.push(response.body.data.id);
    });

    it('should verify gap is filled and tasks are sequential', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/tasks')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      const tasks = response.body.data.data;
      const taskIds = tasks.map((task: any) => task.task_id).sort();

      expect(taskIds).toEqual(['task-01', 'task-02', 'task-03']);
      expect(response.body.data.meta.total).toBe(3);
    });

    it('should create task-04 after gap is filled', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/tasks')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          title: 'Fifth E2E Task - Should be task-04',
          description: 'Testing sequential after gap fill',
          status: 'in_progress',
        })
        .expect(201);

      expect(response.body.data.task_id).toBe('task-04');
      createdTaskIds.push(response.body.data.id);
    });
  });

  describe('CRUD Operations', () => {
    it('should get a single task by ID', async () => {
      const taskId = createdTaskIds[0];
      const response = await request(app.getHttpServer())
        .get(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(taskId);
      expect(response.body.data.task_id).toBe('task-01');
    });

    it('should update a task without changing task_id', async () => {
      const taskId = createdTaskIds[0];
      const response = await request(app.getHttpServer())
        .patch(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          title: 'Updated E2E Task',
          status: 'done',
        })
        .expect(200);

      expect(response.body.data.task_id).toBe('task-01');
      expect(response.body.data.title).toBe('Updated E2E Task');
      expect(response.body.data.status).toBe('done');
    });

    it('should filter tasks by status', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/tasks?status=done')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      const tasks = response.body.data.data;
      tasks.forEach((task: any) => {
        expect(task.status).toBe('done');
      });
    });

    it('should search tasks by title', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/tasks?search=Updated')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.data.data.length).toBeGreaterThan(0);
      const task = response.body.data.data[0];
      expect(task.title).toContain('Updated');
    });

    it('should paginate tasks', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/tasks?page=1&limit=2')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.data.data.length).toBeLessThanOrEqual(2);
      expect(response.body.data.meta.page).toBe(1);
      expect(response.body.data.meta.limit).toBe(2);
    });

    it('should get task summary', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/tasks/summary')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('total');
      expect(response.body.data).toHaveProperty('newTasks');
      expect(response.body.data).toHaveProperty('completedTasks');
      expect(response.body.data).toHaveProperty('overdueTasks');
      expect(typeof response.body.data.total).toBe('number');
    });

    it('should get task status summary', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/tasks/status-summary')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('total');
      expect(response.body.data).toHaveProperty('todo');
      expect(response.body.data).toHaveProperty('inProgress');
      expect(response.body.data).toHaveProperty('done');
      expect(typeof response.body.data.total).toBe('number');
    });
  });

  describe('User Isolation', () => {
    let user2Token: string;
    const user2TaskIds: string[] = [];

    it('should create second user and verify independent task_id sequence', async () => {
      // Register second user
      const uniqueEmail = `test2-${Date.now()}@example.com`;

      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: uniqueEmail,
          password: 'TestPassword123!',
          username: 'E2E Test User 2',
        })
        .expect(201);

      // Login as second user
      const loginResponse = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: uniqueEmail,
          password: 'TestPassword123!',
        })
        .expect(200);

      user2Token = loginResponse.body.data.access_token;

      // Create task for user 2 - should also be task-01
      const taskResponse = await request(app.getHttpServer())
        .post('/api/tasks')
        .set('Authorization', `Bearer ${user2Token}`)
        .send({
          title: 'User 2 First Task',
          description: 'Should also be task-01',
          status: 'todo',
        })
        .expect(201);

      expect(taskResponse.body.data.task_id).toBe('task-01');
      user2TaskIds.push(taskResponse.body.data.id);
    });

    it('should verify users have independent task lists', async () => {
      // User 1 tasks
      const user1Response = await request(app.getHttpServer())
        .get('/api/tasks')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      // User 2 tasks
      const user2Response = await request(app.getHttpServer())
        .get('/api/tasks')
        .set('Authorization', `Bearer ${user2Token}`)
        .expect(200);

      expect(user1Response.body.data.meta.total).toBeGreaterThan(1);
      expect(user2Response.body.data.meta.total).toBe(1);
      expect(user2Response.body.data.data[0].task_id).toBe('task-01');
    });

    // Cleanup user 2 tasks
    afterAll(async () => {
      for (const taskId of user2TaskIds) {
        await request(app.getHttpServer())
          .delete(`/api/tasks/${taskId}`)
          .set('Authorization', `Bearer ${user2Token}`);
      }
    });
  });

  describe('Error Handling', () => {
    it('should return 401 without authentication', async () => {
      await request(app.getHttpServer()).get('/api/tasks').expect(401);
    });

    it('should return 404 for non-existent task', async () => {
      const fakeUuid = '00000000-0000-0000-0000-000000000000';
      await request(app.getHttpServer())
        .get(`/api/tasks/${fakeUuid}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);
    });

    it('should return 400 for invalid task creation', async () => {
      await request(app.getHttpServer())
        .post('/api/tasks')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          // Missing required fields
          description: 'Invalid task',
        })
        .expect(400);
    });
  });
});
