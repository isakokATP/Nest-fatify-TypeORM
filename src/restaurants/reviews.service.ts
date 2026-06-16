import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { Restaurant } from './entities/restaurant.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
    @InjectRepository(Restaurant)
    private readonly restaurantRepository: Repository<Restaurant>,
    private readonly usersService: UsersService,
  ) {}

  async create(restaurantId: number, dto: CreateReviewDto): Promise<Review> {
    const restaurant = await this.restaurantRepository.findOneBy({ id: restaurantId });
    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    if (dto.userId) {
      try {
        await this.usersService.findOne(dto.userId);
      } catch (e) {
        throw new BadRequestException('userId is invalid');
      }
    } else if (!dto.isAnonymous) {
      throw new BadRequestException('Provide a valid userId or set isAnonymous to true');
    }

    const review = this.reviewRepository.create({
      restaurantId,
      userId: dto.userId,
      rating: dto.rating,
      comment: dto.comment,
      photos: dto.photos,
      visitAt: dto.visitAt ? new Date(dto.visitAt) : undefined,
    });

    return await this.reviewRepository.save(review);
  }

  async findByRestaurant(restaurantId: number): Promise<Review[]> {
    return await this.reviewRepository.find({ where: { restaurantId }, order: { createdAt: 'DESC' } });
  }
}
