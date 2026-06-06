import { PartialType } from '@nestjs/mapped-types';
import { CreateCourseDto } from './create-course.dto';

// Step 9: update uses the same fields, but all are optional.
export class UpdateCourseDto extends PartialType(CreateCourseDto) {}
