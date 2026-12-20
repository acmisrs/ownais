# Archivo de planificación de Picnais

Informe de planificación. Recoge la información de Picnais 1.0 para que el desarrollo continúe como Simcas. El estado vivo de lo ya cerrado sigue en el plan de Picnais; el trabajo restante vive en Simcas.

## Objetivo

Conservar en Informes la visión, el alcance y el punto de parada de Picnais después de PCN-P10, y dejar claro qué se hereda en Simcas.

## Alcance

Entra:

- Qué era Picnais 1.0 y qué hay ya construido.
- Qué contratos y módulos se heredan.
- Qué prompts de Picnais quedan sustituidos.

Queda fuera reescribir las especificaciones matemáticas de cámara: siguen en `apps/picnais/docs/specs/` y Simcas las consume como motor de look.

## Fases y tareas propuestas

Picnais 1.0 preveía un anfitrión fotográfico: importar, receta de capas, Metal, AppKit, Finder y lanzamiento. Tras PCN-P10 están cerrados cimientos, contratos, esquema de perfiles, referencia CPU e importación.

Lo ya hecho y heredado:

| Hecho | Evidencia |
| --- | --- |
| F0 y F1 cerradas | Plan Ownais de Picnais |
| PCN-P07 a PCN-P10 integrados | Grupo G1 de Fase 2 |
| Contratos `contract-v1` | Dominio, render, documento v1, fixtures |

Lo que Picnais 1.0 aún no había empezado y ahora continúa en Simcas:

| Trabajo Picnais | Continuación Simcas |
| --- | --- |
| PCN-P11 almacén de perfiles | SCS-P04 |
| PCN-P12 estado del documento | SCS-P05 |
| PCN-P13 y PCN-P14 Metal | SCS-P06 y SCS-P07 |
| PCN-P16 grafo y exportación de imagen | SCS-P08 |
| PCN-P15 y siguientes de interfaz y lanzamiento | SCS-F4 a SCS-F6, ya como anfitrión de sesión |

Las tareas pendientes de Picnais de alcance actual desde PCN-PRF-05 hasta PCN-QLT-08 quedan canceladas. Calibración, Android y Web siguen en alcance futuro de Picnais hasta que el propietario las mueva.

## Decisiones que necesita el propietario

1. Confirmar `com.masific.simcas` y el documento `.simcas` en SCS-OWN-01.
2. Decidir si Calibración, Android y Web siguen ligadas al motor de look de Picnais dentro de Simcas.

## Riesgos

- Si un agente ejecuta un prompt antiguo de Picnais 1.0, reabriría el anfitrión fotográfico.
- Si las especificaciones de Picnais se copian y divergen, el motor de look perdería su oráculo.
- Cancelar tareas no borra el historial: el panel de Picnais debe leerse como cimiento cerrado, no como producto abandonado a medias.
