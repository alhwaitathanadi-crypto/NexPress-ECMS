import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Form } from './entities/form.entity';
import { FormSubmission } from './entities/form-submission.entity';
import { FormsService } from './forms.service';
import { FormsController } from './forms.controller';
import { RecaptchaService } from './recaptcha.service';
import { Site } from '../sites/entities/site.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Form, FormSubmission, Site])],
  providers: [FormsService, RecaptchaService],
  controllers: [FormsController],
  exports: [FormsService, RecaptchaService],
})
export class FormsModule {}
