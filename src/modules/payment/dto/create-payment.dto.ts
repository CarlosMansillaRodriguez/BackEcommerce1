import { Type } from "class-transformer";
import { ArrayMinSize, IsArray, ValidateNested } from "class-validator";
import { OrderProductDto } from "src/modules/order/dto/create-order.dto";



export class CreatePaymentDto {
    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(()=>OrderProductDto)
    items: OrderProductDto[];
}