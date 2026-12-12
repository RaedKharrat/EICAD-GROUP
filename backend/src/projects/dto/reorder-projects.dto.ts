import { ArrayMaxSize, IsArray, IsUUID } from 'class-validator';

export class ReorderProjectsDto {
  @IsArray() @ArrayMaxSize(500) @IsUUID('all', { each: true }) ids: string[];
}
