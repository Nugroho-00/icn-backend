/* eslint-disable */
import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { SupabaseService } from '../common/supabase.service';
import { RegisterDto, LoginDto } from './dto';

describe('AuthService', () => {
  let service: AuthService;
  let supabaseService: jest.Mocked<SupabaseService>;

  beforeEach(async () => {
    const mockSupabaseService = {
      signUp: jest.fn(),
      signIn: jest.fn(),
      from: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
        insert: jest.fn().mockResolvedValue({ data: {}, error: null }),
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: SupabaseService,
          useValue: mockSupabaseService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    supabaseService = module.get(SupabaseService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const registerDto: RegisterDto = {
        email: 'test@example.com',
        password: 'password123',
        username: 'Test User',
      };

      const mockUser = {
        id: '123',
        email: registerDto.email,
      };

      const mockSession = {
        access_token: 'mock-token',
      };

      // @ts-expect-error - Mock data type
      supabaseService.signUp.mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null,
      });

      const result = await service.register(registerDto);

      expect(result.user).toEqual(mockUser);
      expect(result.session).toEqual(mockSession);
      expect(supabaseService.signUp).toHaveBeenCalledWith<[string, string]>(
        registerDto.email,
        registerDto.password,
      );
    });
  });

  describe('login', () => {
    it('should login user successfully', async () => {
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      const mockUser = {
        id: '123',
        email: loginDto.email,
      };

      const mockSession = {
        access_token: 'mock-token',
      };

      // @ts-expect-error - Mock data type
      supabaseService.signIn.mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null,
      });

      const result = await service.login(loginDto);

      expect(result.user).toEqual(mockUser);
      expect(result.access_token).toEqual(mockSession.access_token);
      expect(supabaseService.signIn).toHaveBeenCalledWith<[string, string]>(
        loginDto.email,
        loginDto.password,
      );
    });
  });
});
