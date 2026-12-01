import { Module } from '@nestjs/common'
import { DatabaseModule } from '../database.module'
import { ScrumController } from './scrum.controller'
import { ScrumService } from './scrum.service'
import { CierreService } from './cierre.service'
import { CierreController } from './cierre.controller'
import { EvaluacionModule } from '../evaluacion/evaluacion.module'
import { BacklogIAService } from './backlog-ia.service'

@Module({ imports: [DatabaseModule, EvaluacionModule], controllers: [ScrumController, CierreController], providers: [ScrumService, CierreService, BacklogIAService], exports: [ScrumService, CierreService] })
export class ScrumModule {}
