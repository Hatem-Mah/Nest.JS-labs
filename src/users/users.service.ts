import {
	BadRequestException,
	ConflictException,
	Inject,
	Injectable,
	NotFoundException
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { EmailNormalizer } from './email-normalizer';
import { User } from './entities/user.entity';
import { EMAIL_NORMALIZER, USERS_STORE } from './users.constants';

interface UsersStore {
	users: User[];
	nextId: number;
}

@Injectable()
export class UsersService {
	constructor(
		@Inject(USERS_STORE) private readonly store: UsersStore,
		@Inject(EMAIL_NORMALIZER) private readonly emailNormalizer: EmailNormalizer
	) {}

	// 9
	create(createUserDto: CreateUserDto): User {
		this.validateRequiredFields(createUserDto);

		const normalizedEmail = this.emailNormalizer.normalize(createUserDto.email);
		if (this.store.users.some((user) => user.email === normalizedEmail)) {
			throw new ConflictException('Email must be unique.');
		}

		const user: User = {
			// 7
			id: this.store.nextId++,
			firstName: createUserDto.firstName,
			lastName: createUserDto.lastName,
			age: createUserDto.age,
			password: createUserDto.password,
			email: normalizedEmail,
			courses: createUserDto.courses ?? []
		};

		this.store.users.push(user);
		return user;
	}

	findAll(): User[] {
		return this.store.users;
	}

	findOne(id: number): User {
		return this.findUserById(id);
	}

	update(id: number, updateUserDto: UpdateUserDto): User {
		const user = this.findUserById(id);

		const patch = Object.fromEntries(
			Object.entries(updateUserDto).filter(([, value]) => value !== undefined)
		) as Partial<User>;

		if (patch.email !== undefined) {
			const normalizedEmail = this.emailNormalizer.normalize(patch.email);
			const isTaken = this.store.users.some(
				(existing) => existing.email === normalizedEmail && existing.id !== id
			);
			if (isTaken) {
				throw new ConflictException('Email must be unique.');
			}
			patch.email = normalizedEmail;
		}

		Object.assign(user, patch);

		return user;
	}

	remove(id: number): User {
		const index = this.store.users.findIndex((user) => user.id === id);
		if (index === -1) {
			throw new NotFoundException(`User with id ${id} not found.`);
		}

		return this.store.users.splice(index, 1)[0];
	}

	attachImage(id: number, imageName: string): User {
		const user = this.findUserById(id);
		user.imageName = imageName;
		return user;
	}

	private findUserById(id: number): User {
		const user = this.store.users.find((item) => item.id === id);
		if (!user) {
			throw new NotFoundException(`User with id ${id} not found.`);
		}
		return user;
	}

	private validateRequiredFields(createUserDto: CreateUserDto): void {
		const missingFields = [
			['firstName', !createUserDto.firstName],
			['lastName', !createUserDto.lastName],
			['age', createUserDto.age === undefined],
			['password', !createUserDto.password],
			['email', !createUserDto.email]
		]
			.filter(([, isMissing]) => isMissing)
			.map(([field]) => field as string);

		if (missingFields.length > 0) {
			throw new BadRequestException(
				`Missing required fields: ${missingFields.join(', ')}`
			);
		}
	}
}
