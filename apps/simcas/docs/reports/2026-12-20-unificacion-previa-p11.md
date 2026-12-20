# Unificación previa al antiguo P11

Informe de planificación. Define el paso intermedio que Gemini Neon debe ejecutar antes de seguir el desarrollo que Picnais tenía previsto en P11.

## Objetivo

Dejar un solo programa llamado Simcas, con el motor de look de Picnais ya construido hasta P10 y los módulos de sesión de Simuca incorporados de forma aislada.

## Alcance

Incluye el cambio de nombre, el workspace unificado y las fronteras entre módulos.

No incluye implementar transiciones, Metal de look, interfaz de línea de tiempo ni exportación HEVC. Eso sigue en prompts posteriores.

## Fases y tareas propuestas

1. SCS-P21 / SCS-FND-03: Gemini unifica y renombra.
2. SCS-P02 y SCS-P03 cierran contratos de presentación y el layout.
3. SCS-P04 continúa el almacén de perfiles, equivalente al antiguo PCN-P11.

## Decisiones que necesita el propietario

Si el identificador provisional `com.masific.simcas` se acepta durante SCS-P21 o se confirma antes en SCS-OWN-01.

## Riesgos

- Renombrar sin conservar las pruebas de PicnaisKit perdería el cimiento de P10.
- Copiar Simuca dentro de PicnaisKit mezclaría motores y dificultaría cambiar la interfaz después.
