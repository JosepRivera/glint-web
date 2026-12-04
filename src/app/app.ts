import { Component } from '@angular/core';
import { Carta } from './carta/carta';

@Component({
  selector: 'app-root',
  imports: [Carta],
  template: '<app-carta />',
})
export class App {}
