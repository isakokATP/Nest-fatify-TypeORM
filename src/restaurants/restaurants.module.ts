import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RestaurantsService } from './restaurants.service';
import { RestaurantsController } from './restaurants.controller';
import { Restaurant } from './entities/restaurant.entity';
import { Review } from './entities/review.entity';
import { ReviewsService } from './reviews.service';
import { UsersModule } from '../users/users.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Restaurant, Review]),
        UsersModule,
    ],
    controllers: [RestaurantsController],
    providers: [RestaurantsService, ReviewsService],
    exports: [RestaurantsService, ReviewsService],
})

export class RestaurantsModule {}