import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Sesion } from './sesion';

export const conSesion: CanActivateFn = () => {
  const sesion = inject(Sesion);
  return sesion.token() ? true : inject(Router).parseUrl('/login');
};
