import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'time_off_requests' })
export class TimeOffEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'text' })
  employeeId!: string;

  @Column({ type: 'text' })
  locationId!: string;

  @Column({ type: 'text' })
  startDate!: string;

  @Column({ type: 'text' })
  endDate!: string;

  @Column({ type: 'integer' })
  days!: number;

  @Column({ type: 'text' })
  status!: string;

  @Column({ type: 'text', nullable: true })
  hcmRefId!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
