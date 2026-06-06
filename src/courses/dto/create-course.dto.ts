export class CreateCourseDto {
	// 8
	name: string;
	grade: number;
	students?: number[];

	constructor(name: string, grade: number, students: number[] = []) {
		this.name = name;
		this.grade = grade;
		this.students = students;
	}
}
