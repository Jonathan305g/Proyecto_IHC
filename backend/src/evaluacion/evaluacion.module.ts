import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Module,
  Param,
  Post,
  Put,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { DatabaseModule } from '../database.module'
import { EvaluacionService } from './evaluacion.service'
import { EvaluacionIA } from './ia'
import { BadRequestException } from '@nestjs/common'
@Controller('metodos-evaluacion')
class CatalogoController {
  constructor(private readonly service: EvaluacionService) {}
  @Get() catalogo() {
    return this.service.catalogo()
  }
}
@Controller('planes/:planId')
class EvaluacionController {
  constructor(private readonly service: EvaluacionService) {}
  @Get('evaluaciones') listar(@Param('planId') p: string) {
    return this.service.listar(p)
  }
  @Post('evaluaciones') crear(@Param('planId') p: string, @Body() b: unknown) {
    return this.service.crear(p, b)
  }
  @Get('evaluaciones/:estudioId') detalle(
    @Param('planId') p: string,
    @Param('estudioId') s: string
  ) {
    return this.service.detalle(p, s)
  }
  @Put('evaluaciones/:estudioId') editar(
    @Param('planId') p: string,
    @Param('estudioId') s: string,
    @Body() b: unknown
  ) {
    return this.service.editar(p, s, b)
  }
  @Post('evaluaciones/:estudioId/capturas')
  @UseInterceptors(
    FileInterceptor('archivo', { limits: { fileSize: 1048576, files: 1, fields: 2 } })
  )
  subir(
    @Param('planId') p: string,
    @Param('estudioId') s: string,
    @Body() b: unknown,
    @UploadedFile() f: any
  ) {
    return this.service.subirCaptura(p, s, b, f)
  }
  @Get('evaluaciones/:estudioId/capturas/:capturaId') captura(
    @Param('planId') p: string,
    @Param('estudioId') s: string,
    @Param('capturaId') c: string
  ) {
    return this.service.captura(p, s, c)
  }
  @Delete('evaluaciones/:estudioId/capturas/:capturaId') borrar(
    @Param('planId') p: string,
    @Param('estudioId') s: string,
    @Param('capturaId') c: string,
    @Body() b: unknown
  ) {
    return this.service.borrarCaptura(p, s, c, b)
  }
  @Put('evaluaciones/:estudioId/filas/:filaId') fila(
    @Param('planId') p: string,
    @Param('estudioId') s: string,
    @Param('filaId') f: string,
    @Body() b: unknown
  ) {
    return this.service.guardarFila(p, s, f, b)
  }
  @Post('evaluaciones/:estudioId/criterios') personalizado(
    @Param('planId') p: string,
    @Param('estudioId') s: string,
    @Body() b: unknown
  ) {
    return this.service.personalizado(p, s, b)
  }
  @Post('evaluaciones/:estudioId/filas/:filaId/historia') historia(
    @Param('planId') p: string,
    @Param('estudioId') s: string,
    @Param('filaId') f: string,
    @Body() b: unknown
  ) {
    return this.service.crearHistoria(p, s, f, b)
  }
  @Post('evaluaciones/:estudioId/analizar') @HttpCode(200) analizar(
    @Param('planId') p: string,
    @Param('estudioId') s: string,
    @Body() b: unknown
  ) {
    return this.service.ejecutarIA(p, s, 'analizar', b)
  }
  @Post('evaluaciones/:estudioId/prototipos') @HttpCode(200) generar(
    @Param('planId') p: string,
    @Param('estudioId') s: string,
    @Body() b: unknown
  ) {
    return this.service.ejecutarIA(p, s, 'prototipo', b)
  }
  @Post('evaluaciones/:estudioId/prototipos/local') @HttpCode(200) generarLocal(
    @Param('planId') p: string,
    @Param('estudioId') s: string,
    @Body() b: unknown
  ) {
    return this.service.generarPrototipoLocal(p, s, b)
  }
  @Get('evaluaciones/:estudioId/prototipos/:prototipoId') prototipo(
    @Param('planId') p: string,
    @Param('estudioId') s: string,
    @Param('prototipoId') x: string
  ) {
    return this.service.prototipo(p, s, x)
  }
  @Get('evaluaciones/:estudioId/prototipos/:prototipoId/:formato') async descargar(
    @Param('planId') p: string,
    @Param('estudioId') s: string,
    @Param('prototipoId') x: string,
    @Param('formato') f: string
  ) {
    if (!['html', 'json'].includes(f)) throw new BadRequestException('Selecciona HTML o JSON.')
    const r = await this.service.prototipo(p, s, x),
      bytes = Buffer.from(
        f === 'html'
          ? r.html
          : JSON.stringify(
              {
                version_fuente: r.version_fuente,
                fuentes: r.fuentes,
                especificacion: r.especificacion,
              },
              null,
              2
            )
      )
    return new StreamableFile(bytes, {
      type: f === 'html' ? 'text/html; charset=utf-8' : 'application/json; charset=utf-8',
      disposition: `attachment; filename="propuesta-${s}-${x}.${f}"`,
      length: bytes.length,
    })
  }
  @Get('evaluaciones/:estudioId/exportar/:formato') async exportar(
    @Param('planId') p: string,
    @Param('estudioId') s: string,
    @Param('formato') f: string
  ) {
    const r = await this.service.exportar(p, s, f)
    return new StreamableFile(r.bytes, {
      type: r.tipo,
      disposition: `attachment; filename="evaluacion-${s}.${r.extension}"`,
      length: r.bytes.length,
    })
  }
  @Get('cuestionarios') cuestionarios(@Param('planId') p: string) {
    return this.service.cuestionarios(p)
  }
  @Put('cuestionarios/:sesionId') guardarCuestionario(
    @Param('planId') p: string,
    @Param('sesionId') s: string,
    @Body() b: unknown
  ) {
    return this.service.guardarCuestionario(p, s, b)
  }
}
@Module({
  imports: [DatabaseModule],
  controllers: [CatalogoController, EvaluacionController],
  providers: [EvaluacionService, EvaluacionIA],
  exports: [EvaluacionService, EvaluacionIA],
})
export class EvaluacionModule {}
