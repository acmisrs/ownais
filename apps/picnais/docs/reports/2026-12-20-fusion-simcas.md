# Fusión de Picnais y Simuca en Simcas

Informe de planificación. Describe la actualización que unifica los dos proyectos en Simcas a partir del estado actual de Picnais.

## Objetivo

Seguir el desarrollo desde PCN-P10 como un solo programa, Simcas, que crea sesiones de vídeo: música en línea de tiempo, transiciones seleccionables entre temas, e imagen presentada con el motor de look de Picnais.

## Alcance

Entra:

- Nombre definitivo Simcas.
- Continuación sobre el repositorio de Picnais.
- Sesión, transiciones, mixer y exportación HEVC de Simuca.
- Looks de Picnais sobre una imagen o una presentación de dos imágenes.
- Aislamiento de la interfaz para poder cambiarla después.

Queda fuera:

- Terminar Picnais 1.0 y Simuca 1.0 como apps separadas.
- El editor de vídeo no lineal, que pasa a alcance futuro.
- Dai Mach.
- Publicar el panel o tocar Plasmia sin el paso de publicación.

## Fases y tareas propuestas

1. SCS-P21, antes del antiguo P11, unifica los dos programas y cambia el nombre de Picnais a Simcas.
2. SCS-F0 congela contratos de presentación y el layout modular.
3. SCS-F1 termina el motor de look heredado de Picnais.
4. SCS-F2 construye sesión, reproducción y transiciones.
5. SCS-F3 liga cada imagen de la sesión a una receta de look.
6. SCS-F4 construye la interfaz solo contra contratos de presentación.
7. SCS-F5 exporta audio y vídeo HEVC.
8. SCS-F6 cierra calidad y lanzamiento.
9. SCS-F7 deja el editor de vídeo para más adelante.

Orden de producto:

```text
Picnais hasta P10 ----+
                      +--> Simcas 1.0 --> editor de vídeo futuro
Simuca especificación +
```

## Decisiones que necesita el propietario

1. Identificador `com.masific.simcas` y extensión `.simcas`.
2. Confirmar que Audio Units de Simuca entran en Simcas 1.0 o quedan para después. Esta planificación deja las transiciones y el mixer en alcance actual; el alojamiento de Audio Units puede añadirse como módulo aislado si lo pides.
3. Publicar el panel y añadir la pestaña Ownais › Simcas.

## Riesgos

- Un documento híbrido mal cortado mezclaría undo de sesión y de look.
- Si la interfaz importa motores, el cambio gráfico futuro romperá funciones.
- El spike HEVC de Simuca no cerró el objetivo de 10× tiempo real a 1080p; hay que medirlo en Simcas.
- La galería canónica de la DJ sigue vacía y no bloquea el motor.
