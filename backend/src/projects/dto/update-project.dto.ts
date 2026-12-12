import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ProjectPhaseStatus, ProjectServiceType } from '../project.entity';
import { EvolutionSectionDto } from './create-project.dto';

export class UpdateProjectDto {
  @IsOptional()
  @IsString()
  titre?: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsOptional()
  @IsString()
  dateDeConstruction?: string | null;

  @IsOptional()
  @IsIn(['en_etude', 'encours', 'terminer'])
  phaseDeProjet?: ProjectPhaseStatus;

  @IsOptional()
  @IsIn(['architecture', 'interior', 'construction', 'renovation'])
  service?: ProjectServiceType;

  @IsOptional()
  @IsString()
  metrage?: string | null;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  location?: string | null;

  @IsOptional()
  @IsIn(['normal', 'wide'])
  span?: 'normal' | 'wide';

  @IsOptional()
  @IsString()
  coverImage?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  supplImages?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  videos?: string[];

  @IsOptional()
  @ValidateNested()
  @Type(() => EvolutionSectionDto)
  evolutionSection?: EvolutionSectionDto | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  highlights?: string[];

  @IsOptional()
  @IsBoolean()
  comingSoon?: boolean;

  @IsOptional()
  @IsInt()
  displayOrder?: number;
}
