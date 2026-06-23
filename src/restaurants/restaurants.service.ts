import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Restaurant } from './entities/restaurant.entity';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';

@Injectable()
export class RestaurantsService {
  constructor(
    @InjectRepository(Restaurant)
    private readonly restaurantRepository: Repository<Restaurant>,
  ) {}

  async create(createRestaurantDto: CreateRestaurantDto): Promise<Restaurant> {
    const existingRestaurant = await this.restaurantRepository.findOneBy({
      name: createRestaurantDto.name,
    });
    if (existingRestaurant) {
      throw new ConflictException('Restaurant name already exists');
    }

    const newRestaurant = this.restaurantRepository.create(createRestaurantDto);
    return await this.restaurantRepository.save(newRestaurant);
  }

//   async findAll(): Promise<Restaurant[]> {
//     return await this.restaurantRepository.find({
//       order: { createdAt: 'DESC' },
//     });
//   }

  async findOne(id: number): Promise<Restaurant> {
    const restaurant = await this.restaurantRepository.findOneBy({ id });
    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }
    return restaurant;
  }

  async update(
    id: number,
    updateRestaurantDto: UpdateRestaurantDto,
  ): Promise<Restaurant> {
    const { address, rating, navigationType, googleMapsUrl, directionsText } =
      updateRestaurantDto as any;

    const toUpdate: Partial<Restaurant> = {
      id,
      ...(address !== undefined ? { address } : {}),
      ...(rating !== undefined ? { rating } : {}),
      ...(navigationType !== undefined ? { navigationType } : {}),
      ...(googleMapsUrl !== undefined ? { googleMapsUrl } : {}),
      ...(directionsText !== undefined ? { directionsText } : {}),
    };

    const preloaded = await this.restaurantRepository.preload(toUpdate);
    if (!preloaded) {
      throw new NotFoundException('Restaurant not found');
    }

    return await this.restaurantRepository.save(preloaded);
  }

  async delete(id: number): Promise<{ message: string }> {
    const restaurant = await this.findOne(id);
    await this.restaurantRepository.remove(restaurant);
    return { message: 'Restaurant removed successfully' };
  }

  async updateRating(id: number, newRating: number): Promise<void> {
    await this.restaurantRepository.update(id, { rating: newRating });
  }

  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await this.restaurantRepository.findAndCount({
      skip: skip,
      take: limit,
      order: {
        createdAt: 'DESC',
      },
    });
    const totalPages = Math.ceil(total / limit);
    return {
      data: data,
      meta: {
        totalItems: total, // จำนวนร้านทั้งหมดในระบบ
        itemCount: data.length, // จำนวนร้านที่ดึงมาได้ในหน้านี้
        itemsPerPage: limit, // จำนวนร้านต่อหน้า
        totalPages: totalPages, // จำนวนหน้าทั้งหมด
        currentPage: page, // หน้าปัจจุบัน
      },
    };
  }
}
