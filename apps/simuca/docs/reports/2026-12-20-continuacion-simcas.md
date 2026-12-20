# Continuación de Simuca en Simcas

Informe de planificación. La sesión, las transiciones y la exportación de Simuca continúan dentro de Simcas.

## Objetivo

Dejar Simuca como especificación histórica y dirigir el trabajo actual al plan de Simcas.

## Alcance

Incluye qué se hereda de Simuca: línea de tiempo, transiciones seleccionables, mixer, sonoridad y vídeo HEVC.

No incluye seguir construyendo Simuca como aplicación macOS 13 Universal 2.

## Fases y tareas propuestas

El trabajo vivo está en `apps/simcas`. Las transiciones de Simuca se implementan en SCS-F2. El editor de vídeo sigue siendo futuro.

## Decisiones que necesita el propietario

Si el alojamiento de Audio Units de Simuca entra en Simcas 1.0.

## Riesgos

Ejecutar prompts antiguos de Simuca reabriría un anfitrión separado.
