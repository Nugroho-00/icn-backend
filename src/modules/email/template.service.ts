import { Injectable, Logger } from '@nestjs/common';
import * as Handlebars from 'handlebars';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class TemplateService {
  private readonly logger = new Logger(TemplateService.name);
  private templates: Map<string, HandlebarsTemplateDelegate> = new Map();

  constructor() {
    this.registerHelpers();
    this.loadTemplates();
  }

  private registerHelpers(): void {
    // Helper for greater than comparison
    Handlebars.registerHelper('gt', function (a: number, b: number) {
      return a > b;
    });

    // Helper for current year
    Handlebars.registerHelper('year', function () {
      return new Date().getFullYear();
    });
  }

  private loadTemplates(): void {
    const possiblePaths = [
      path.join(__dirname, 'templates'),
      path.join(process.cwd(), 'src', 'modules', 'email', 'templates'),
      path.join(process.cwd(), 'dist', 'modules', 'email', 'templates'),
    ];

    let templatesDir: string | null = null;

    for (const dir of possiblePaths) {
      if (fs.existsSync(dir)) {
        templatesDir = dir;
        this.logger.log(`Found templates directory at: ${dir}`);
        break;
      }
    }

    if (!templatesDir) {
      this.logger.error('Templates directory not found in any of the expected locations');
      this.logger.error(`Tried paths: ${possiblePaths.join(', ')}`);
      return;
    }

    try {
      const templateFiles = ['task-created.hbs', 'daily-summary.hbs', 'task-overdue.hbs'];

      templateFiles.forEach((file) => {
        const filePath = path.join(templatesDir, file);
        if (fs.existsSync(filePath)) {
          const templateContent = fs.readFileSync(filePath, 'utf-8');
          const templateName = file.replace('.hbs', '');
          this.templates.set(templateName, Handlebars.compile(templateContent));
          this.logger.log(`Loaded template: ${templateName}`);
        } else {
          this.logger.warn(`Template file not found: ${filePath}`);
        }
      });

      this.logger.log(`Successfully loaded ${this.templates.size} templates`);
    } catch (error) {
      this.logger.error('Error loading email templates:', error);
    }
  }

  render(templateName: string, data: any): string {
    const template = this.templates.get(templateName);
    if (!template) {
      const availableTemplates = Array.from(this.templates.keys()).join(', ');
      this.logger.error(
        `Template '${templateName}' not found. Available templates: ${availableTemplates}`,
      );
      throw new Error(`Template '${templateName}' not found`);
    }
    return template(data);
  }
}
