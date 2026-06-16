import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { RestaurantsService } from './restaurants.service';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewsService } from './reviews.service';

@Controller('restaurants') // http://localhost:3000/restaurants
export class RestaurantsController {
    constructor(
        private readonly restaurantsService: RestaurantsService,
        private readonly reviewsService: ReviewsService,
    ) {}

    @Post()
    async create(@Body() createRestaurantDto: CreateRestaurantDto) {
        return await this.restaurantsService.create(createRestaurantDto);
    }

    @Get()
    async findAll() {
        return await this.restaurantsService.findAll();
    }

    @Get(':id')
    async findOne(@Param('id', ParseIntPipe) id: number) {
        return await this.restaurantsService.findOne(id);
    }

    @Patch(':id')
    async update(@Param('id', ParseIntPipe) id: number, @Body() updateRestaurantDto: UpdateRestaurantDto) {
        return await this.restaurantsService.update(id, updateRestaurantDto);
    }

    @Delete(':id')
    async remove(@Param('id', ParseIntPipe) id: number) {
        return await this.restaurantsService.delete(id);
    }

    @Post(':id/reviews')
    async createReview(@Param('id', ParseIntPipe) id: number, @Body() createReviewDto: CreateReviewDto) {
        return await this.reviewsService.create(id, createReviewDto);
    }

    @Get(':id/reviews')
    async getReviews(@Param('id', ParseIntPipe) id: number) {
        return await this.reviewsService.findByRestaurant(id);
    }
}