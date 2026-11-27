import { Module } from '@nestjs/common';
import { BarbeiroController } from './barbeiro.controller.js';
import { BarbeiroService } from './barbeiro.service.js';

import { EquipeController, EquipeGuard } from '../equipe/equipe.controller';
import { EquipeService } from '../equipe/equipe.service';

@Module({ controllers: [BarbeiroController, EquipeController], providers: [BarbeiroService, EquipeService, EquipeGuard] })
export class BarbeiroModule {}
