import { Module } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { COURSES_STORE } from './courses.constants';

// 10
const createCoursesStore = () => ({ courses: [], nextId: 1 });

@Module({
  controllers: [CoursesController],
  providers: [
    CoursesService,
    // 6
    { provide: COURSES_STORE, useFactory: createCoursesStore }
  ]
})
export class CoursesModule {}
