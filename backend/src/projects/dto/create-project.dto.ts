import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ProjectPhaseStatus, ProjectServiceType } from '../project.entity';

export class EvolutionSectionDto {
  @IsBoolean()
  enabled: boolean;

  @IsOptional()
  @IsBoolean()
  includeInProgress?: boolean;

  @IsArray()
  @IsString({ each: true })
  beforeImages: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  inProgressImages: string[];

  @IsArray()
  @IsString({ each: true })
  afterImages: string[];

  @IsOptional()
  @IsString()
  description?: string;
}

export class CreateProjectDto {
  @IsString()
  @IsNotEmpty()
  titre: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsOptional()
  @IsString()
  dateDeConstruction?: string;

  @IsIn(['en_etude', 'encours', 'terminer'])
  phaseDeProjet: ProjectPhaseStatus;

  @IsIn(['architecture', 'interior', 'construction', 'renovation'])
  service: ProjectServiceType;

  @IsOptional()
  @IsString()
  metrage?: string;

  @IsString()
  @IsNotEmpty()
  category: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsIn(['normal', 'wide'])
  span?: 'normal' | 'wide';

  @IsString()
  @IsNotEmpty()
  coverImage: string;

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
