import {
  Injectable,
  NotFoundException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Form } from './entities/form.entity';
import { FormSubmission } from './entities/form-submission.entity';
import { RecaptchaService } from './recaptcha.service';

@Injectable()
export class FormsService {
  constructor(
    @InjectRepository(Form)
    private readonly formsRepository: Repository<Form>,
    @InjectRepository(FormSubmission)
    private readonly submissionsRepository: Repository<FormSubmission>,
    private readonly recaptchaService: RecaptchaService,
  ) {}

  async findAll() {
    return this.formsRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const form = await this.formsRepository.findOne({
      where: { id },
      relations: ['submissions', 'site'],
    });
    if (!form) {
      throw new NotFoundException(`Form with ID ${id} not found`);
    }
    return form;
  }

  async create(data: Partial<Form>) {
    const form = this.formsRepository.create(data);
    return this.formsRepository.save(form);
  }

  async update(id: string, data: Partial<Form>) {
    await this.findOne(id);
    await this.formsRepository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: string) {
    const form = await this.findOne(id);
    return this.formsRepository.remove(form);
  }

  async submit(formId: string, data: any, metadata?: any) {
    const form = await this.formsRepository.findOne({
      where: { id: formId },
      relations: ['site'],
    });

    if (!form) throw new NotFoundException('Form not found');
    if (!form.isPublished) {
      throw new Error('This form is not accepting submissions');
    }

    // reCAPTCHA verification
    const siteSettings = form.site?.settings;
    if (siteSettings?.recaptchaEnabled && siteSettings?.recaptchaSecretKey) {
      const token = data.recaptchaToken;
      const isValid = await this.recaptchaService.verify(
        token,
        siteSettings.recaptchaSecretKey,
      );
      if (!isValid) {
        throw new HttpException(
          'reCAPTCHA verification failed',
          HttpStatus.BAD_REQUEST,
        );
      }
      // Remove token from submission data
      delete data.recaptchaToken;
    }

    // TODO: Perform validation based on form.fields rules

    const submission = this.submissionsRepository.create({
      formId,
      data,
      metadata,
    });

    return this.submissionsRepository.save(submission);
  }

  async findSubmissions(formId: string) {
    return this.submissionsRepository.find({
      where: { formId },
      order: { createdAt: 'DESC' },
    });
  }
}
