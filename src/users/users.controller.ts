import {
	Body,
	BadRequestException,
	Controller,
	Delete,
	Get,
	UploadedFile,
	NotFoundException,
	Res,
	Param,
	ParseIntPipe,
	Patch,
	Post,
	UseGuards,
	UseInterceptors,
	UsePipes,
	ValidationPipe,
} from '@nestjs/common';
import type { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';
import { AuthGuard } from '../common/guards/auth/auth.guard';
import { RoleGuard } from '../common/guards/role/role.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { SkipResponseFormat } from '../common/decorators/skip-response-format.decorator';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { mkdirSync } from 'fs';

const uploadDestination = join(process.cwd(), 'uploads', 'users');

const imageUploadOptions = {
	storage: diskStorage({
		destination: (req: Express.Request, file, callback) => {
			mkdirSync(uploadDestination, { recursive: true });
			callback(null, uploadDestination);
		},
		filename: (req: Express.Request, file, callback) => {
			const extension = extname(file.originalname);
			callback(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`);
		},
	}),
};

@Controller('users')
@UseGuards(AuthGuard)
export class UsersController {
	constructor(private readonly usersService: UsersService) {}

	@Post()
	@Roles('Admin')
	@UseGuards(RoleGuard)
	create(@Body() createUserDto: CreateUserDto) {
		return this.usersService.create(createUserDto);
	}

	@Get()
	@Roles('Admin', 'SuperVisior')
	@UseGuards(RoleGuard)
	findAll() {
		return this.usersService.findAll();
	}

	@Get(':id')
	findOne(@Param('id', ParseIntPipe) id: number) {
		return this.usersService.findOne(id);
	}

	@Patch(':id')
	@Roles('Admin')
	@UseGuards(RoleGuard)
	@UsePipes(new ValidationPipe())
	update(
		@Param('id', ParseIntPipe) id: number,
		@Body() updateUserDto: UpdateUserDto
	) {
		return this.usersService.update(id, updateUserDto);
	}

	@Delete(':id')
	@Roles('Admin')
	@UseGuards(RoleGuard)
	remove(@Param('id', ParseIntPipe) id: number) {
		return this.usersService.remove(id);
	}

	@Post(':id/image')
	@Roles('Admin')
	@UseGuards(RoleGuard)
	@UseInterceptors(FileInterceptor('image', imageUploadOptions))
	uploadImage(
		@Param('id', ParseIntPipe) id: number,
		@UploadedFile() file: Express.Multer.File,
	) {
		if (!file) {
			throw new BadRequestException('Image file is required.');
		}

		return this.usersService.attachImage(id, file.filename);
	}

	@Get(':id/image')
	@Roles('Admin', 'SuperVisior')
	@UseGuards(RoleGuard)
	@SkipResponseFormat()
	getImage(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
		const user = this.usersService.findOne(id);

		if (!user.imageName) {
			throw new NotFoundException('User image not found.');
		}

		return res.sendFile(user.imageName, { root: uploadDestination });
	}
}
