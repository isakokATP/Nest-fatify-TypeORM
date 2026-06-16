import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, Max, IsIn, IsUrl, ValidateIf, Validate } from 'class-validator';
import { NavigationProvided } from '../../common/validators/navigation-provided.validator';

export class CreateRestaurantDto {
    @IsString()
    @IsNotEmpty({ message: 'กรอกชื่อร้านอาหาร' })
    name: string;

    @IsString()
    @IsNotEmpty({ message: 'กรอกประเภทอาหาร' })
    cuisine: string;

    @IsString()
    @IsOptional()
    address?: string;

    @IsOptional()
    @IsIn(['google', 'text'])
    @Validate(NavigationProvided)
    navigationType?: 'google' | 'text';

    @ValidateIf(o => o.navigationType === 'google')
    @IsUrl({}, { message: 'googleMapsUrl must be a valid URL' })
    @IsNotEmpty()
    googleMapsUrl?: string;

    @ValidateIf(o => o.navigationType === 'text')
    @IsString()
    @IsNotEmpty()
    directionsText?: string;

    @IsString()
    @IsOptional()
    guide?: string;

    @IsNumber()
    @Min(0)
    @Max(5)
    @IsOptional()
    rating?: number;
    
}