import { Injectable, Logger } from '@nestjs/common';
import { SupabaseService } from '../common/supabase.service';
import { RegisterDto, LoginDto } from './dto';
import {
  UserNotFoundException,
  InvalidCredentialsException,
  EmailAlreadyExistsException,
  RegistrationFailedException,
  AuthenticationFailedException,
} from './exceptions/auth.exceptions';
import { DatabaseException } from '../../common/exceptions/common.exceptions';

interface UserProfile {
  id: string;
  email: string;
  username: string;
  created_at: string;
  updated_at: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(private supabaseService: SupabaseService) {}

  async register(registerDto: RegisterDto) {
    try {
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(registerDto.email)) {
        throw new RegistrationFailedException('Invalid email format');
      }

      // Validate password strength
      if (registerDto.password.length < 6) {
        throw new RegistrationFailedException('Password must be at least 6 characters long');
      }

      // Check if email already exists
      const existingUser = await this.supabaseService
        .from('users')
        .select('id')
        .eq('email', registerDto.email)
        .maybeSingle();

      if (existingUser.data) {
        throw new EmailAlreadyExistsException();
      }

      const authResponse = await this.supabaseService.signUp(
        registerDto.email,
        registerDto.password,
      );

      if (authResponse.error) {
        this.logger.error(`Registration failed: ${authResponse.error.message}`);
        throw new RegistrationFailedException(authResponse.error.message);
      }

      if (!authResponse.data?.user) {
        throw new RegistrationFailedException('User registration returned no data');
      }

      const { user, session } = authResponse.data;

      // Store additional user info in users table
      if (user && registerDto.username) {
        try {
          const userInsertResult = await this.supabaseService.from('users').insert({
            id: user.id,
            email: registerDto.email,
            username: registerDto.username,
          });

          if (userInsertResult.error) {
            this.logger.error(`Failed to insert user profile: ${userInsertResult.error.message}`);
            // Don't fail registration if profile insert fails
          }
        } catch (error) {
          this.logger.warn(`Failed to create user profile: ${error}`);
        }
      }

      return {
        user,
        session,
      };
    } catch (error) {
      if (
        error instanceof EmailAlreadyExistsException ||
        error instanceof RegistrationFailedException
      ) {
        throw error;
      }
      this.logger.error(`Unexpected error during registration: ${error}`);
      throw new RegistrationFailedException('An unexpected error occurred during registration');
    }
  }

  async login(loginDto: LoginDto) {
    try {
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(loginDto.email)) {
        throw new InvalidCredentialsException();
      }

      const authResponse = await this.supabaseService.signIn(loginDto.email, loginDto.password);

      if (authResponse.error) {
        this.logger.error(`Login failed: ${authResponse.error.message}`);
        throw new InvalidCredentialsException();
      }

      if (!authResponse.data?.session) {
        throw new AuthenticationFailedException('Login did not return a valid session');
      }

      const { user, session } = authResponse.data;

      return {
        user,
        session,
        access_token: session?.access_token,
      };
    } catch (error) {
      if (
        error instanceof InvalidCredentialsException ||
        error instanceof AuthenticationFailedException
      ) {
        throw error;
      }
      this.logger.error(`Unexpected error during login: ${error}`);
      throw new AuthenticationFailedException('An unexpected error occurred during login');
    }
  }

  async getProfile(userId: string): Promise<UserProfile> {
    try {
      if (!userId) {
        throw new UserNotFoundException('User ID is required');
      }

      const result = await this.supabaseService.from('users').select('*').eq('id', userId).single();

      if (result.error) {
        this.logger.error(`Failed to fetch user profile: ${result.error.message}`);
        throw new UserNotFoundException();
      }

      if (!result.data) {
        throw new UserNotFoundException();
      }

      return result.data as UserProfile;
    } catch (error) {
      if (error instanceof UserNotFoundException) {
        throw error;
      }
      this.logger.error(`Unexpected error fetching user profile: ${error}`);
      throw new DatabaseException('An unexpected error occurred while fetching user profile');
    }
  }
}
