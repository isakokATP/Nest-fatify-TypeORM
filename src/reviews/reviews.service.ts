import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { RestaurantsService } from '../restaurants/restaurants.service';
import { User } from '../users/entities/user.entity';
import { Restaurant } from 'src/restaurants/entities/restaurant.entity';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,

    @Inject(forwardRef(() => RestaurantsService))
    private restaurantsService: RestaurantsService,

    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(createReviewDto: CreateReviewDto): Promise<Review> {
    const { userId, comment, rating, restaurantId, newRestaurant } =
      createReviewDto;

    try {
      const user = await this.userRepository.findOneBy({ id: userId });
      if (!user) throw new NotFoundException('ไม่พบผู้ใช้งานนี้ในระบบ');

      let targetRestaurant: Restaurant;

      if (restaurantId) {
        const found = await this.restaurantsService.findOne(restaurantId);
        if (!found) throw new NotFoundException('ไม่พบร้านอาหารที่ระบุ');
        targetRestaurant = found;
      } else if (newRestaurant) {
        targetRestaurant = await this.restaurantsService.create(newRestaurant);
      } else {
        throw new BadRequestException(
          'ต้องระบุ restaurantId หรือ newRestaurant อย่างใดอย่างหนึ่ง',
        );
      }

      const newReview = new Review();
      newReview.comment = comment;
      newReview.rating = rating;
      newReview.user = user!;
      newReview.restaurant = targetRestaurant;

      const savedReview = await this.reviewRepository.save(newReview);

      const allReviews = await this.reviewRepository.find({
        where: { restaurant: { id: targetRestaurant.id } },
      });

      const totalScore = allReviews.reduce(
        (sum, r) => sum + Number(r.rating),
        0,
      );
      let averageRating = totalScore / allReviews.length;

      averageRating = Math.round(averageRating * 10) / 10;
      await this.restaurantsService.updateRating(
        targetRestaurant.id,
        averageRating,
      );
      savedReview.restaurant.rating = averageRating;

      return savedReview;
    } catch (error) {
      throw error;
    }
  }

  async findOne(id: number): Promise<Review> {
    const review = await this.reviewRepository.findOne({
      where: { id },
      relations: { user: true, restaurant: true },
    });
    if (review) throw new NotFoundException('Review Notfound: ${id}');
    return review!;
  }

  async findAll(): Promise<Review[]> {
    return await this.reviewRepository.find({
      relations: { user: true, restaurant: true },
    });
  }

  async findByRestaurant(restaurantId: number): Promise<Review[]> {
    return await this.reviewRepository.find({
      where: { restaurant: { id: restaurantId } },
      relations: {
        user: true,
      },
      order: { createdAt: 'DESC' },
    });
  }
}
