import { Controller, Get, Param, ParseUUIDPipe, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Roles } from "@/common/decorators/roles.decorator";
import { Role } from "@/common/enums/role.enum";
import { AuthGuard } from "@/common/guard/auth.guard";
import { RolesGuard } from "@/common/guard/roles.guard";
import { RentStatusHistoryService } from "@/modules/rent_status_history/rent-status-history.service";

/** Read only. The rent service writes one entry each time a status changes. */
@ApiTags("Admin – Rent history")
@ApiBearerAuth()
@UseGuards(AuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller("rent-status-history")
export class RentStatusHistoryController {
  constructor(private readonly history: RentStatusHistoryService) {}

  @Get()
  @ApiOperation({ summary: "Admin: the latest 100 status changes of all rents" })
  latest() {
    return this.history.getLatest();
  }

  @Get("rent/:rentId")
  @ApiOperation({ summary: "Admin: all status changes of one rent" })
  ofRent(@Param("rentId", ParseUUIDPipe) rentId: string) {
    return this.history.getByRent(rentId);
  }
}
