import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn } from 'typeorm';
import { City } from './city.entity.js';

/** Apart from the city, so that listing cities never loads images. */
@Entity('city_map')
export class CityMap {
  @PrimaryColumn({ name: 'city_id', type: 'uuid' })
  cityId: string;

  @OneToOne(() => City, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'city_id' })
  city?: City;

  /** PNG */
  @Column({ type: 'bytea' })
  image: Buffer;
}
