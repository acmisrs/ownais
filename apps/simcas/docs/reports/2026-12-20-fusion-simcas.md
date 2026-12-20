# Fusión de Picnais y Simuca en Simcas

Informe de planificación. Define cómo Simcas unifica los dos proyectos y desde qué punto continúa el desarrollo.

## Objetivo

Construir Simcas como programa único de sesiones en vídeo, partiendo de Picnais tras PCN-P10 e incorporando la sesión, las transiciones y la exportación de Simuca.

## Alcance

Incluye el motor de look, la línea de tiempo, las transiciones seleccionables, el mixer, la presentación de imagen y la exportación HEVC.

No incluye el editor de vídeo no lineal ni Dai Mach.

## Fases y tareas propuestas

Las fases actuales son SCS-F0 a SCS-F6. El editor de vídeo queda en SCS-F7. Cada motor vive en su módulo. La interfaz solo consume contratos de presentación.

El siguiente envío es SCS-P21, a cargo de Gemini Neon: unificar Picnais y Simuca, renombrar el programa a Simcas y dejar los módulos aislados. Después siguen SCS-P02, SCS-P03 y el motor de look SCS-P04, que sustituye al antiguo PCN-P11.

## Decisiones que necesita el propietario

- SCS-OWN-01: identificador de paquete y tipo de documento.
- Si el alojamiento de Audio Units entra en Simcas 1.0.
- Publicación del panel y pestaña en Plasmia.

## Riesgos

- Reabrir prompts de Picnais 1.0.
- Acoplar la interfaz a Metal o al DSP.
- Medir tarde el rendimiento HEVC.
