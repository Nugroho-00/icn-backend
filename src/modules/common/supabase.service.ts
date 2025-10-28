import { Injectable, OnModuleInit } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { ConfigService } from '../config/config.service';

@Injectable()
export class SupabaseService implements OnModuleInit {
  private supabase!: SupabaseClient;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    this.supabase = createClient(
      this.configService.supabaseUrl,
      this.configService.supabaseServiceKey,
    ) as SupabaseClient;
  }

  getClient(): SupabaseClient {
    return this.supabase;
  }

  // Auth methods
  async signUp(email: string, password: string) {
    return this.supabase.auth.signUp({ email, password });
  }

  async signIn(email: string, password: string) {
    return this.supabase.auth.signInWithPassword({ email, password });
  }

  async getUser(token: string) {
    return this.supabase.auth.getUser(token);
  }

  // Database methods
  from(table: string) {
    return this.supabase.from(table);
  }
}
