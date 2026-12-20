# Integración de Picnais y Simuca en un solo programa

Informe de planificación para el propietario. No es un parte de estado: describe la actualización que uniría las dos aplicaciones. El estado vivo sigue en el plan de cada aplicación.

## Objetivo

Preparar un único programa macOS más completo, en el que Picnais aporte la capacidad de foto y Simuca la capacidad de sesión musical, sin mezclar motores ni documentos. El programa debe poder recibir más capacidades después.

## Alcance

Entra en este informe:

- El punto de partida real de ambos proyectos a 20 de diciembre de 2026.
- La forma de integración recomendada.
- Las fases futuras `SMC-F8` y `SMC-F9`.
- Las decisiones que el propietario tiene que tomar antes de fusionar código.

Queda fuera:

- Cambiar el alcance de Picnais 1.0 o de Simuca 1.0.
- Publicar el panel o tocar Plasmia sin aprobación.
- Dai Mach.
- Elegir ya el nombre comercial definitivo.

### Punto de partida

| Proyecto | Qué es | Estado de construcción | Siguiente trabajo |
| --- | --- | --- | --- |
| Picnais | Emulación reversible de cámaras y efectos ópticos sobre fotos | 44,9 % del alcance actual. F0 y F1 cerradas. F2 al 77,4 %. Metal e interfaz aún no empezados. | Terminar referencia CPU, importación y estado del documento; después Metal y AppKit. |
| Simuca | Sesiones musicales, transiciones, LUFS, Audio Units, WAV/FLAC y vídeo HEVC | Especificación congelada. P00–P13 hechos. M1 listo con condiciones. | SMC-P14 y SMC-P15: decodificador e importación. |

Hechos que condicionan la integración:

- Picnais exige macOS 26 y solo Apple Silicon. Simuca apunta a macOS 13 y binario Universal 2.
- Picnais usa documento de receta y perfiles `.picnais`. Simuca usa paquete `.simuca`.
- Picnais renderiza imagen con Metal y referencia CPU. Simuca renderiza audio con DSP C/C++17 en tiempo real.
- Ambos son AppKit, no destructivos, locales y sin comentarios en el código.
- El único solape útil de imagen es ImageIO, bookmarks y la carátula de Simuca. No es el pipeline de cámara.

## Fases y tareas propuestas

La integración no entra en el alcance actual. Queda en fases futuras de Simuca, visibles en este panel.

1. **SMC-OWN-01** — El propietario decide nombre del programa, si las dos 1.0 se cierran por separado y la plataforma mínima común.
2. **SMC-F8 / SMC-P39 / SMC-INT-01** — Congelar el contrato del anfitrión modular: servicios compartidos, registro de capacidades y protocolo de documento.
3. **SMC-F8 / SMC-P40 / SMC-INT-02** — Un solo `.app` abre un documento de foto y un documento de sesión. Apagar una capacidad deja la otra usable.
4. **SMC-F9 / SMC-P41 / SMC-INT-03** — El registro de capacidades admite un tercer módulo sin reescribir los motores actuales.

Orden recomendado de producto:

```text
Picnais 1.0  ----+
                 +--> decisiones del propietario --> anfitrión --> programa unificado --> más capacidades
Simuca 1.0   ----+
```

No se propone llamar a esta unión «Picnais 2.0». Picnais 2.0, si existe, debería seguir siendo la evolución de la app de foto: calibración, Android o Web. La unión es un programa nuevo o una suite ejecutable, no una versión menor de Picnais.

## Decisiones que necesita el propietario

1. **Cierre de las 1.0.** ¿Se publican Picnais 1.0 y Simuca 1.0 como apps separadas antes de integrar? Recomendación: sí.
2. **Nombre del programa.** ¿Ownais, Simnais u otro nombre? Recomendación: no decidirlo a mitad de Picnais 1.0. Ownais ya nombra la suite de planificación.
3. **Plataforma común.** ¿macOS 13 Universal 2, o macOS 26 solo Apple Silicon? Recomendación: el programa unificado adopta el mínimo más estricto que el propietario acepte; hoy Picnais ya es Apple Silicon y macOS 26.
4. **Qué se comparte.** ¿Solo el anfitrión, menús y archivos, o también temas y cola de exportación? Recomendación: compartir anfitrión, archivos, bookmarks, ciclo de vida y materiales; no compartir motores.
5. **Dónde vive el código.** ¿Repos separados más un repo de programa, o un monorepo? Recomendación: repos de capacidad separados y un repo de programa cuando empiece SMC-F8.

## Riesgos

- Integrar ahora retrasaría las dos 1.0 y mezclaría contratos inestables.
- Un documento híbrido foto+sesión complicaría undo, UTI y Quick Look.
- Bajar Picnais a macOS 13 o subir Simuca a macOS 26 cambia pruebas, Liquid Glass y Audio Units.
- El spike HEVC de Simuca no alcanzó 10× tiempo real a 1080p; eso hay que cerrarlo en Simuca 1.0, no en la integración.
- La galería canónica de la DJ sigue siendo un hueco de producto de Simuca, no del programa.
- Para ver este plan en `masific.com/admin#ownais/simuca` hace falta publicar Ownais y añadir la pestaña en Plasmia, con aprobación del propietario.
