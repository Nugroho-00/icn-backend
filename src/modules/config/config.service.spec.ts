import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from './config.service';

describe('ConfigService', () => {
  let service: ConfigService;
  let originalEnv: NodeJS.ProcessEnv;

  beforeAll(() => {
    originalEnv = { ...process.env };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  beforeEach(async () => {
    process.env.PORT = '3000';
    process.env.SUPABASE_URL = 'https://test.supabase.co';
    process.env.SUPABASE_SERVICE_KEY = 'test-service-key';
    process.env.GEMINI_API_KEY = 'test-gemini-key';
    process.env.USE_SMTP = 'true';
    process.env.SMTP_HOST = 'smtp.test.com';
    process.env.SMTP_PORT = '587';
    process.env.SMTP_USER = 'test@test.com';
    process.env.SMTP_PASS = 'password';
    process.env.FRONTEND_URL = 'http://localhost:3001';

    const module: TestingModule = await Test.createTestingModule({
      providers: [ConfigService],
    }).compile();

    service = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('port config', () => {
    it('should return port as number', () => {
      expect(service.port).toBe(3000);
    });

    it('should return default port when PORT is not set', () => {
      delete process.env.PORT;
      const testService = new ConfigService();
      expect(testService.port).toBe(8800);
    });
  });

  describe('supabase config', () => {
    it('should return supabase URL', () => {
      expect(service.supabaseUrl).toBe('https://test.supabase.co');
    });

    it('should return supabase service key', () => {
      expect(service.supabaseServiceKey).toBe('test-service-key');
    });
  });

  describe('AI config', () => {
    it('should return Gemini API key', () => {
      expect(service.geminiApiKey).toBe('test-gemini-key');
    });
  });

  describe('email config', () => {
    it('should return useSmtp as boolean', () => {
      expect(service.useSmtp).toBe(true);
    });

    it('should return SMTP host', () => {
      expect(service.smtpHost).toBe('smtp.test.com');
    });

    it('should return SMTP port as number', () => {
      expect(service.smtpPort).toBe(587);
    });

    it('should return SMTP user', () => {
      expect(service.smtpUser).toBe('test@test.com');
    });

    it('should return SMTP password', () => {
      expect(service.smtpPass).toBe('password');
    });

    it('should return frontend URL', () => {
      expect(service.frontendUrl).toBe('http://localhost:3001');
    });

    it('should handle useSmtp as false', () => {
      process.env.USE_SMTP = 'false';
      const testService = new ConfigService();
      expect(testService.useSmtp).toBe(false);
    });

    it('should handle missing USE_SMTP as false', () => {
      delete process.env.USE_SMTP;
      const testService = new ConfigService();
      expect(testService.useSmtp).toBe(false);
    });
  });

  describe('missing required config', () => {
    it('should handle missing SUPABASE_URL', () => {
      delete process.env.SUPABASE_URL;
      const testService = new ConfigService();
      expect(testService.supabaseUrl).toBe('');
    });

    it('should handle missing GEMINI_API_KEY', () => {
      delete process.env.GEMINI_API_KEY;
      const testService = new ConfigService();
      expect(testService.geminiApiKey).toBe('');
    });
  });
});
