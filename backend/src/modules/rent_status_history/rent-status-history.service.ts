import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { RentStatusHistory } from "@/modules/rent_status_history/entities/rent-status-history.entity";

@Injectable()
export class RentStatusHistoryService {
  constructor(
    @InjectRepository(RentStatusHistory)
    private readonly history: Repository<RentStatusHistory>,
  ) {}

  getLatest() {
    return this.history.find({ order: { id: "DESC" }, take: 100 });
  }

  getByRent(rentId: string) {
    return this.history.find({ where: { rent_id: rentId }, order: { id: "ASC" } });
  }
}
