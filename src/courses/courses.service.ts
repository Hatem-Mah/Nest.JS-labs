import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { COURSES_STORE } from './courses.constants';
import { Course } from './entities/course.entity';

interface CoursesStore {
  courses: Course[];
  nextId: number;
}

@Injectable()
export class CoursesService {
  constructor(@Inject(COURSES_STORE) private readonly store: CoursesStore) {}

  // 9
  create(createCourseDto: CreateCourseDto): Course {
    const missingFields = [
      ['name', !createCourseDto.name],
      ['grade', createCourseDto.grade === undefined]
    ]
      .filter(([, isMissing]) => isMissing)
      .map(([field]) => field as string);

    if (missingFields.length > 0) {
      throw new BadRequestException(
        `Missing required fields: ${missingFields.join(', ')}`
      );
    }

    const course: Course = {
      id: this.store.nextId++,
      name: createCourseDto.name,
      grade: createCourseDto.grade,
      students: createCourseDto.students ?? []
    };

    this.store.courses.push(course);
    return course;
  }

  findAll(): Course[] {
    return this.store.courses;
  }

  findOne(id: number): Course {
    return this.findCourseById(id);
  }

  update(id: number, updateCourseDto: UpdateCourseDto): Course {
    const course = this.findCourseById(id);

    const patch = Object.fromEntries(
      Object.entries(updateCourseDto).filter(([, value]) => value !== undefined)
    ) as Partial<Course>;

    Object.assign(course, patch);

    return course;
  }

  remove(id: number): Course {
    const index = this.store.courses.findIndex((course) => course.id === id);
    if (index === -1) {
      throw new NotFoundException(`Course with id ${id} not found.`);
    }

    return this.store.courses.splice(index, 1)[0];
  }

  private findCourseById(id: number): Course {
    const course = this.store.courses.find((item) => item.id === id);
    if (!course) {
      throw new NotFoundException(`Course with id ${id} not found.`);
    }
    return course;
  }
}
