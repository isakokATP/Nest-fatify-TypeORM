import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Review } from '../../reviews/entities/review.entity';

@Entity('restaurants')
export class Restaurant {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 100 })
    name: string;

    @Column({ type: 'varchar', length: 100 })
    cuisine: string;

    @Column({ type: 'varchar', length: 255 })
    address: string;
    
    @Column({ type: 'enum', enum: ['google', 'text'], nullable: true })
    navigationType?: 'google' | 'text';

    @Column({ type: 'varchar', length: 255, nullable: true })
    googleMapsUrl?: string;

    @Column({ type: 'text', nullable: true })
    directionsText?: string;

    @Column({ type: 'decimal', precision: 2, scale: 1, default: 0.0 })
    rating: number;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @OneToMany(() => Review, (review) => review.restaurant)
    reviews?: Review[];
}