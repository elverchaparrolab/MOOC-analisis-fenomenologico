# Seguridad

**MOOC de análisis fenomenológico** es un sitio estático publicado en GitHub Pages: no tiene servidor propio, base de datos ni cuentas de usuario. Lo que cada persona escribe en las herramientas se queda en su navegador.

## Medidas
- Política de seguridad de contenido (`Content-Security-Policy`) en las páginas HTML.
- Sin claves ni secretos en el repositorio; la validación automática busca claves expuestas en cada push.
- Dependabot revisa cada semana las acciones de GitHub y las dependencias de npm (Quartz).
- Licencia explícita en `LICENSE` / `LICENSE.md`.

## Reportar un problema
Si encuentras una vulnerabilidad o un enlace roto, escribe a través de https://elverchaparro.com. No publiques detalles de una vulnerabilidad en un issue abierto antes de que se corrija.
