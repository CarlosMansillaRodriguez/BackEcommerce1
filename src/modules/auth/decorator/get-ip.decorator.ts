import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export const GetIp = createParamDecorator((data:string,ctx:ExecutionContext)=>{
    const req=ctx.switchToHttp().getRequest();

    let ip=req.ip;

    if(typeof req.headers['x-forwarded-for']==="string"){
        ip=req.headers['x-forwarded-for'].split(",")[0];
    }
    
    return ip || 'uknow';

})