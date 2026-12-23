# Bitácora del proyecto

Historial compartido entre dispositivos y sesiones de Claude. **Agrega una entrada al terminar cada tarea**
(la más nueva arriba): fecha, dispositivo/sesión si se sabe, qué se hizo, decisiones tomadas y pendientes.

---

## 2026-12-16: Capítulo 20 terminado: En este pueblo, tu sombra hace lo que piensas
- Guion v2 aprobado. Motor de cine: `roblox-shorts-personajes/hacer_cap20.py` + `roblox-shorts/scenes/cap20.js`, pieza nueva
  `roblox-shorts/cine/sombra.js` (siluetas negras planas que actúan en paredes: baila, abraza, se burla, señala, se ríe,
  se hace bolita y se pone de pie, guiña). 77.8 s, QA PASS (-14.1 LUFS, true peak -1.3 dBTP).
- Copiado a `Videos para subir\Capitulo 20 - Tu sombra hace lo que piensas\`. `done/capitulo20/` y assets guardados.
- Lección: las sombras en el piso no se leen; en una pared clara junto al dueño, sí (ver GUIA_DIRECCION §5).
- Pendiente: fichas del CEO de los Cap. 19 y 20 sin pegar (borradores en `docs/guiones/`); El Almanaquero (Cap. 21) espera aprobación.

## 2026-12-16: Borrador del Cap. 20 (la sombra que se queda sentada)
- El dueño pidió el de las sombras "con la fórmula exacta de los virales". Se estudiaron cuadro por cuadro "Tu sombra
  muestra quién eres de verdad" (917K) y "Tu sombra hace travesuras" (405K); la fórmula de 11 beats está en
  `docs/guiones/capitulo20.md`. Historia, personajes y título propios.
- Sombras saturadas esta semana; disparador nuevo: "si te levantas de golpe, tu sombra se queda sentada". Pendiente: aprobación
  del guion. El Almanaquero pasa al Cap. 21.
- El dueño rechazó la v1: quiere "tu sombra hace lo que piensas o lo que en verdad eres". v2 con la fórmula del viral de 917K
  (galería de contrastes → "menos la vecina nueva" → el viento le quita el paraguas → la sombra que delata es la de Sticky).

## 2026-12-16: Capítulo 19 terminado: En este pueblo, tu bufanda se teje con tus recuerdos
- El dueño pidió un video "tal cual" uno de @en.este.pueblo (superpoder con la primera palabra); no se copió: misma fórmula
  con historia nuestra. Sombra y color descartados (ya existen en YouTube); la bufanda de recuerdos no apareció.
- Motor de cine: `roblox-shorts-personajes/hacer_cap19.py` (27 líneas, voces Jorge y abuela Dalia, `genre: heartfelt`,
  música por actos de cómico a cálido y corte seco) + `roblox-shorts/scenes/cap19.js` + piezas nuevas `cine/tejido.js`
  (bufanda `tira()`, `muestra()` que se teje punto por punto con dibujos, `escuela()`, `banca()`, `agujas()`, `taza()`).
- QA PASS: 86 s, -14.2 LUFS, true peak -1.4 dBTP. Copiado a `Videos para subir\Capitulo 19 - Tu bufanda se teje con tus recuerdos\`.
- Lecciones en `docs/GUIA_DIRECCION.md` §5 (cámara calculada desde la pieza con `cerca()`, canvas de alto fijo, cargar en brazos).
- Ficha del CEO en `docs/guiones/capitulo19.md`, **sin pegar** (pedir permiso). Siguiente: Cap. 20 El Almanaquero, pendiente de aprobación.

## 2026-12-15: Capítulo 18 terminado: Nunca le digas en qué piso vives
- El dueño eligió El Ascensorista (propuesta 2 del brief de viralidad). Motor de cine: `hacer_cap18.py` + `scenes/cap18.js`
  + piezas nuevas `cine/ascensorista.js` (monstruo con cara de indicador de pisos y brazos de reja) y `cine/edificio.js`
  (vestíbulo, pasillo del 7, torre de 13 pisos, botonera, carta).
- 21 líneas, 90 s. Indicador ▼ n del elevador en el overlay (13 → 7 en rojo, giro: 14), bucle con el encuadre del inicio,
  silencio antes de las dos últimas líneas. Regla dicha en 2.06 s (esa línea a 1.4x y sin coma).
- Tres rondas de hojas de tomas (cara de latón quemada por la luz, pantallas rojas que tapaban el cuadro, Lupe fuera de
  cuadro en la calle, la aguja tapando la cara de Lupe en el 7). Lecciones en `GUIA_DIRECCION.md` §5.
- Guion y ficha del CEO (sección 40, sin cameo) en `docs/guiones/capitulo18.md`. Pendiente: Cap. 19 El Almanaquero.

## 2026-12-15: El dueño volvió a pegar el brief de viralidad
- La entrega completa (regla, monstruo, guion segundo a segundo, narración, portada, copy y checklist) ya estaba en
  `docs/guiones/propuestas_2026-12-14.md` para los 3 capítulos. Se actualizó: Cap. 17 terminado, sin líneas de cameo
  (decisión del dueño del 2026-12-14). Siguiente sugerido: Cap. 19 El Almanaquero (antes de Navidad), pendiente de aprobación.

## 2026-12-14: Capítulo 17 terminado: Nunca le digas tu edad al Pastelero
- El dueño pidió arrancar con El Pastelero (propuesta 1 del brief de viralidad). Motor de cine: `hacer_cap17.py` +
  `scenes/cap17.js` + monstruo nuevo `cine/pastelero.js` (`pastelero()`, `pastel(max)`, `escaparate()`).
- 22 líneas, 87 s. Contador de velas n/8 en el overlay (9/8 en rojo en el giro), bucle con el encuadre del inicio,
  silencio total antes de las dos últimas líneas.
- Tres rondas de hojas de tomas para destapar planos (tía, manga del monstruo, globos, cama alta para "debajo de la cama").
  Un FAIL de QA por márgenes en 5 s era el mantel blanco junto a la reja negra; se subió la cámara y pasó.
- Guion, notas y ficha del CEO (sección 32, NO pegada en el doc) en `docs/guiones/capitulo17.md`, sin la línea de cameo.
- El dueño reconfirmó "No cameos". Ficha del Cap. 17 pegada en el doc del CEO como sección 39 (la del Cap. 16 ya
  estaba como sección 37). Subido a GitHub.

## 2026-12-14: Brief de viralidad y propuestas de los Capítulos 17–19 (pendientes de aprobación)
- El dueño pegó un brief nuevo para Sticky 3D, basado en los datos del Cap. 10 (468 K vistas): regla cotidiana que se
  rompe escribiendo un comentario, monstruo con la cara del objeto, primer cuadro con el monstruo grande de día y sin
  título, víctima antes del segundo 15, número en pantalla, giro imposible, el monstruo dice "no escribas ___" y corte seco.
- Tres guiones completos en `docs/guiones/propuestas_2026-12-14.md`: El Pastelero (edad, velas), El Ascensorista (piso,
  piso 14 de 13) y El Almanaquero (qué día es hoy, 32 de diciembre). "Nunca le digas tu nombre" se descartó porque ya es el
  Cap. 12 y otro canal tiene 864 K vistas con esa regla.
- **Pendiente:** que el dueño elija y apruebe. Antes de producir hay que decidir el texto del cameo (choca con la orden
  del 2026-12-07) y confirmar que la frase final del monstruo reemplaza a la regla de "sin cierre hablado".

## 2026-12-14: Capítulo 16 terminado: Si tocas el agua del lago, El Tapón sale a devolverte tu basura
- El dueño aprobó el guion. Video de 2:02 (122.3 s), **QA PASS** (-14.3 LUFS, pico -1.3 dBTP), silencio antes de
  "Se te cayó esto." (-25.7 dB pico). Copiado a `Videos para subir\Capitulo 16 - Si tocas el agua del lago\… (short).mp4`.
- Pieza nueva `roblox-shorts/cine/tapon.js` (El Tapón, gigante de basura con cara de coladera, cien ojos de muñecos,
  guantes de hule por IK, `chico()`, `basura()`, `guanteSuelto()`); `lago()`, `burbuja()`, `fuente()` y `letrero()` en
  `lugares.js`; `bano()` en `interiores.js`; utilería de lago y `pato()` con botas en `utileria.js`.
- SFX nuevos hechos con código (`tools/make_tapon.py`): `desague`, `chapuzon`, `goteo`; en los catálogos y sincronizados.
- Lecciones en `docs/GUIA_DIRECCION.md` §5 (planos abiertos a ≥ 60 studs del monstruo, guante suelto para agarrar en el
  muelle, toma cenital del remolino falla el QA de lente tapado si no se ve orilla).
- Ficha del CEO (sección 31) lista en `docs/guiones/capitulo16.md`, **sin pegar** en el doc.
- **Pendiente:** el dueño revisa el video; no se ha subido ni publicado nada y los commits no se han empujado (orden del dueño).
  Tomas más flojas: "Solo un dedo" (se ve la onda, no el dedo), cara de Sticky poco visible en las líneas 19–20.

## 2026-12-11: Tendencias de la semana (navegador, sin vidIQ) y guion del Capítulo 16 (pendiente de aprobación)
- Reporte completo en `docs/investigacion/2026-12-11_tendencias_navegador.md`. vidIQ se quedó sin créditos (se renuevan el 13 de diciembre); toda la búsqueda se hizo en YouTube con el navegador
  integrado. TikTok pide sesión y no se revisó.
- Lo que más sube: "En este pueblo, si [acción], [castigo]" (15–45 K en 1–3 días), monstruo gigante que castiga al
  que se porta mal ("The Giant Monster Punished Karen!", 788 K en 1 día), flojo contra trabajador, The Hob en
  gameplays largos. Otros canales ya subieron "El pueblo que no podía dejar de bailar" y "El Vigía" (parecidos a
  nuestros Cap. 15 y Vigilante).
- El dueño eligió "tocar el agua y sale un monstruo", grotesco. Ojo: "EN ESTE PUEBLO, NADIE PUEDE TOCAR EL AGUA!!!"
  es de Gelo (10 M), así que el Cap. 16 usa un giro propio: **El Tapón**, gigante de basura del lago con coladera por
  cara, que te devuelve lo que tiraste. Guion en `docs/guiones/capitulo16.md` (33 líneas, 391 palabras, ~2:00).
- **Pendiente:** aprobación del guion; luego `tapon.js`, lago, burbuja del fondo, reparto, voz, render, QA y ficha 31.

## 2026-12-10: Capítulo 15 terminado: Si tu cajita de música se queda sin cuerda, la Bailarina sale a buscarte
- El dueño aprobó el guion. Video de 2:04 (124.0 s), **QA PASS** (-14.4 LUFS, pico -1.3 dBTP, sin parpadeo), silencio
  antes de "¿Bailamos?" (-27 dB pico). Copiado a `Videos para subir\Capitulo 15 - Si tu cajita se queda sin cuerda\… (short).mp4`.
- Pieza nueva `roblox-shorts/cine/bailarina.js`: La Bailarina (caja de música de 6 patas de latón, vitrina con cilindro
  de púas, llave, tapa-boca con espejo, bailarina de porcelana sin cara, `sitio(i)` y `cabeza()`), `figura(H)`,
  `porcelana(c)`, `taller()`, `delantal()`, `despertador()`, `laptop()`, `pedestal()`; `cajita(color)` en `utileria.js`.
- Audio original por código `tools/make_cajita.py`: música `cajita_vals` y `cajita_gigante`, SFX `cajita_enorme`,
  `cajita_frase` y `cajita_frena` (sincronizados con Audio-Compartido y descritos en su CATALOGO).
- `hacer_cap15.py` (roblox-shorts-personajes), `scenes/cap15.js` y `done/capitulo15/`. Herramienta nueva
  `tools/hoja_tomas.py`: hojas de stills numeradas línea.toma. Lecciones (porcelana y bloom, tapa abierta, cara en ventana)
  en `docs/GUIA_DIRECCION.md` §5.
- Ficha SEO/copy (sección 30, pregunta-juego "¿Tu canción?", sin cameo) pegada en el doc del CEO el mismo día, en un segundo intento (el conector ya aceptó escrituras), con el formato de la sección 29. Copia también al final de `docs/guiones/capitulo15.md`.

## 2026-12-09: Guion del Capítulo 15: Si tu cajita de música se queda sin cuerda, la Bailarina sale a buscarte
- El dueño eligió la idea 4 de la ronda 2. Guion en `docs/guiones/capitulo15.md` (33 líneas, ~384 palabras,
  ~2:00), **pendiente de aprobación**.
- Originalidad: lo más parecido es "La bailarina se los llevaba a todos" (Coqui Roblox, 386 K: cabeza de muñeca de
  porcelana gigante con cara). Para diferenciarnos, el monstruo es la caja de música entera que camina sobre patas de
  latón, con una bailarina sin cara arriba; la gente se vuelve figurita de porcelana. Nada de "Ballerina Cappuccina".
- Pendiente al aprobar: `cine/bailarina.js`, `figurita()`, `cajita()`, melodía de cajita original por código.

## 2026-12-09: Investigación ronda 2 para el Capítulo 15
- `docs/investigacion/2026-12-09b_en_este_pueblo_ronda2.md`: 16 búsquedas × 7 filtros (811 videos, 609 medidos),
  22 videos nuevos (outliers: Minezy "gato PEW PEW" 268x, Nuko Yt "gigante dormido" 240x, Zento "pueblo de la
  mentira y de la verdad", serie "X World" de Noobified con 10 M en un día), 8 patrones, 10 ideas y 2 series.
- Hallazgo: las 30 reglas candidatas ya existen en versiones chicas; lo que diferencia es el monstruo y el giro.
- Recomendación: Cap. 15 = "SI TU MUÑECO DE NIEVE NO TIENE BUFANDA, VIENE POR LA TUYA" (La Ventisca). Falta que el
  dueño elija.

## 2026-12-09: Capítulo 14 terminado: Si tiras las luces de Navidad, vuelven por ti
- El dueño aprobó el guion. Video de 2:02 (122.4 s), **QA PASS** (-14.2 LUFS, pico -1.4 dBTP), silencio antes de la
  última línea (-27 dB pico). Copiado a `Videos para subir\Capitulo 14 - Si tiras las luces\… (short).mp4`.
- Pieza nueva `roblox-shorts/cine/enredo.js`: El Enredo (gigante de cables, cada foquito es un ojo con pupila, cabeza-nudo
  con focos blanco→rojo, `agacha`/`baja`), `arbolE()` (el monstruo enroscado como árbol), `foquitos`, `guirnalda`,
  `rollo`, `monton`, `amarre` (casa amarrada como regalo) y `lazo`. Escenas en `scenes/cap14.js`; `done/capitulo14/`.
- Segundo render: la toma de "¡No puedo abrir la puerta!" temblaba a ~5 Hz (el render la marcó como parpadeo) y la puerta
  no salía en cuadro; ahora tiembla a < 2 Hz y se ven la puerta y la manija. Lecciones en `docs/GUIA_DIRECCION.md` §5.
- Ficha SEO/copy agregada al Doc del CEO como sección 29 (pregunta-juego: "¿Tus luces prenden?", sin cameo).

## 2026-12-09: Guion completo del Capítulo 14 (pendiente de aprobación)
- `docs/guiones/capitulo14.md` (34 líneas, El Enredo, Lupita, Don Remigio, giro de las casas a oscuras) y
  `roblox-shorts-personajes/hacer_cap14.py`. Falta: aprobación del dueño, `scenes/cap14.js`, `cine/enredo.js`, voz y render.

## 2026-12-09: Capítulo 14 elegido: Si tiras las luces de Navidad, vuelven por ti (borrador)
- El dueño eligió "Las luces que amarran". La regla original (pelea → amarrados) chocaba con un Short de SKYGOR Español
  de 1.6M, así que el dueño cambió el detonante a "si tiras las luces". Borrador en `docs/guiones/capitulo14.md`.
- Pendiente: guion completo línea por línea, `cine/enredo.js` y aprobación antes de producir.

## 2026-12-09: Investigación de "En este pueblo…" en YouTube + 10 ideas y 2 series
- Informe completo en `docs/investigacion/2026-12-09_en_este_pueblo.md`: 25 videos con vistas, likes, fecha,
  vistas por día y outliers (Kip Stories 83K subs → 9.7M; OddlyBlox 10.6K subs → 4.6M con un gigante a oscuras).
- Hallazgos: los Shorts grandes duran 1:40–2:45; en auge = celos/amor + monstruo grande; el formato está saturado de
  canales chicos con IA, lo que separa es el monstruo, la producción y el giro.
- 10 ideas originales (cada una buscada en YouTube: solo hay versiones < 30K) y 2 series: "El Calendario que Cuenta"
  (diciembre, 6 eps) y "Oficina de Reglas Rotas" (8 eps, cuaderno rojo como hilo).
- Pendiente: que el dueño elija la idea o la serie para el Capítulo 14.

## 2026-12-07: Revisión de originalidad en YouTube (Caps. 12 y 13)
- Búsqueda directa en YouTube (gratis; vidIQ sin créditos). **Cap. 12:** existe "En este pueblo, nunca digas tu nombre"
  (864K vistas): monstruo alto cubierto de papelitos con nombres que te llama, en una escuela; y otro de 30K con la misma
  premisa. Se parece a El Que Te Llama. **El dueño decidió dejarlo así** y publicarlo como está.
- **Cap. 13:** hay videos con la regla de la comida (plato que te sigue, no pararte de la mesa, la casa se encoge), pero
  ninguno con un gigante que se traga casas. Original.
- Regla nueva de trabajo: antes de proponer un guion, buscar en YouTube la regla, el título y el monstruo.

## 2026-12-07: Sin cameos en Sticky 3D por ahora (orden del dueño)
- Se quitó la frase del cameo ("el comentario más creativo sale como personaje…") y el estado del cameo de las fichas de
  los Capítulos 12 y 13 (secciones 25 y 28 del documento del CEO); las secciones de capítulos ya publicados no se tocaron.
- Regla nueva en CLAUDE.md. El sereno (Cap. 12) y la cocinera (Cap. 13) quedan como personajes normales; `const CAMEO`
  queda vacío, así que los videos no cambian y no hay que volver a renderizar.

## 2026-12-07: Capítulo 13 terminado: Si tiras comida, El Tragón se come tu casa (motor de cine)
- `roblox-shorts-personajes/hacer_cap13.py` + `roblox-shorts/scenes/cap13.js`: 35 líneas, 114.6 s, voz gratis a 1.32 con
  pausa 0.22 (a 1.25 duraba 119.6 s). Sticky Jorge, El Tragón Álvaro muy grave, Tito Salomé, la cocinera Dalia. Música por
  actos y silencio total antes de "¿Vas a terminar eso?" (-41 dB); termina en corte seco.
- Gancho del segundo 0: `corte_seco` + `boom_grave` + whoosh, cámara subiendo junto a la torre y "NO TIRES / COMIDA".
- Piezas nuevas en `roblox-shorts/cine/`: `tragon.js` (El Tragón, ~85 studs, cuatro patas, panza transparente con casas y
  cosas, boca vertical que se abre como cierre, 12 ojos con parpadeo propio, nariz-flor, baba, dedos de cuchara por IK;
  `panza()` = el interior verde con casas flotando; `velo()` = mirar a través de la panza) y `comida.js` (plato, brócoli,
  sándwich, olla con chorro de sobras, bote con tapa, mesa larga, perro gordito, bici, sofá, buzón, cucharón, luna).
- Escenarios: barrio de Tito (x -150) con lotes vacíos, cocina/fonda (x 300, sin el microondas), cuarto (x 150), panza
  (x 600), río con restaurante (x -150, z 110) y la mesa larga en la calle. La plaza del sándwich quedó en z -40 para que
  la torre no tape al monstruo.
- Cameo `[CAMEO GANADOR DE EL QUE TE LLAMA]`: la cocinera ("¡Plato limpio, casa segura!"); el apodo va en `const CAMEO`.
- Lecciones en GUIA §5: piezas de la cara de un gigante por fuera del cuerpo, cámaras que no caigan dentro de casas, rodar
  compensando la posición, ventana como marco 2D.
- QA PASS (1080x1920, -14.2 LUFS, true peak -0.9 dBTP). Copiado a `Videos para subir\Capitulo 13 - Si tiras comida\`.
  Ficha SEO/copy en la sección 28 del documento del CEO (las 26 y 27 ya eran de otro canal).

## 2026-12-07: Guion del Capítulo 13 (pendiente de aprobación)
- `docs/guiones/capitulo13.md`: "Si tiras comida, El Tragón se come tu casa", pedido del dueño de un monstruo más grande
  y grotesco. El Tragón mide unos 80 studs (más que la torre del reloj): panza transparente con casas adentro, boca vertical
  de la barbilla a la panza, 12 ojos. 35 líneas, 351 palabras, pregunta-juego "¿Qué cenaste?", cameo de la cocinera.

## 2026-12-07: Capítulo 12 terminado: Nunca digas tu nombre después de las 9 (El Que Te Llama, motor de cine)
- `roblox-shorts-personajes/hacer_cap12.py` + `roblox-shorts/scenes/cap12.js`: 34 líneas, 111 s, voz gratis a 1.25 (Sticky
  Jorge, monstruo Álvaro grave, Luna Salomé, sereno Gonzalo, la "mamá" Dalia grave). Música por actos (misterio, cómico,
  tensión, piano, cálido, misterio) y **silencio total ~0.8 s antes de la última línea**; termina en corte seco.
- Gancho del segundo 0: `corte_seco` + `campana` + whoosh, cámara corriendo por la calle y "NO DIGAS / TU NOMBRE".
- Piezas nuevas en `roblox-shorts/cine/`: `llamador.js` (El Que Te Llama: abrigo con 124 etiquetas de un atlas que vuelan
  como pájaros, etiqueta en blanco en el pecho, cabeza de costal con ojos de botón que brillan, cuello con bocas cosidas,
  dedos de aguja) y `nombres.js` (gafete de apodo, rótulo que se borra, cuaderno, mochila, vidrio donde la aguja escribe
  L-U-N, farolillo, silbato, bigote). La torre del reloj ahora tiene manecillas en las 9 (`S.man` en `cap12.js`).
- Cameo `[CAMEO GANADOR DE EL RELOJERO]`: el sereno ("¡Apodos, apodos!"). Cuando el CEO elija el comentario, poner el apodo
  en `const CAMEO` de `scenes/cap12.js` (sale un cartelito sobre el sereno) y volver a renderizar.
- Lección: el signo del brazo de los Classic estaba anotado al revés; manos a la boca = `[150, -50]` (GUIA §5 corregida).
- QA PASS: 1080x1920, 111.0 s, -14.4 LUFS, true peak -1.3 dBTP. Copiado a `Videos para subir\Capitulo 12 - Nunca digas tu nombre\`.
- **Pendiente:** subir a las plataformas con la ficha de la sección 25 del documento del CEO.

## 2026-12-07: Reglas nuevas del CEO, Capítulo 11 v2 y guion del Capítulo 12 (pendiente de aprobación)
- **Auditoría del CEO:** "El Relojero" (Cap. 10) es el formato ganador en las 3 plataformas. Reglas nuevas en CLAUDE.md:
  1) **corte seco**, sin despedida ni llamada a la acción hablada (en Facebook la retención caía de 42 % a 26 % justo ahí);
  2) **gancho en el segundo 0**: SFX seco, la cámara en movimiento, texto grande de 4 palabras como máximo y la regla de golpe;
  3) **pregunta-juego de 2 palabras** solo en el copy y el comentario fijado.
- `tools/qa_check.py`: el criterio "Cierre final" ahora **falla** si la última línea es una despedida hablada o si el primer
  segundo está mudo (antes exigía el cierre con `???`).
- **Capítulo 11 v2:** sin la línea del cierre; texto "NUNCA DIGAS SALUD" + `corte_seco` en el segundo 0; la música se corta
  antes del último "Gracias." (`None` en la lista de `hacer_cap11.py`) y el video termina ahí. 128.9 s, QA PASS. Reemplaza al
  de `Videos para subir`. Ficha del documento (sección 20) con la pregunta-juego "¿Qué dijiste?".
- **Capítulo 12, guion:** `docs/guiones/capitulo12.md`, "Nunca digas tu nombre después de las 9" (opción B), con El Que Te
  Llama, Luna, cameo del sereno `[CAMEO GANADOR DE EL RELOJERO]` y la pregunta-juego "¿Tu apodo?". Ficha en el documento del
  CEO (sección 25).
- **Pendiente:** aprobación del guion 12; revisar en YouTube que la idea sea original (vidIQ sin créditos); nombre del ganador del cameo.

## 2026-12-05: Capítulo 11 terminado — NUNCA LE DIGAS SALUD!!! (terror con humor, motor de cine)
- Aprobado por el dueño, producido y entregado en `Videos para subir/Capitulo 11 - Nunca le digas salud`. 134.4 s, QA PASS
  (-14.4 LUFS, pico -1.2 dBTP). Los estornudos quedaron unos 10 dB bajo la voz, como pidió el dueño.
- **Sonido nuevo:** `estornudo.wav` y `estornudo_gigante.wav` (BigSoundBank, CC0, descargado con permiso del dueño), catalogados y
  sincronizados. También se suben `burbujeo`, `sorbo` y `rebobinar_vhs`, que llegaron de la biblioteca compartida.
- **Piezas nuevas en `roblox-shorts/cine/`:** `resfriado.js` (El Resfriado: cobija de retazos, cuello con bufandas, nariz que
  brilla, brazos largos con dedos), `gris.js` (volverse gris de pies a cabeza), `lugares.js` (colina, fachada del Centro de Salud
  con tabla, arco de boda con pastel), utilería (ráfaga de estornudo, neblina, pan, moneda, copa, sombrero, techo, bufandas,
  ovillo) y las luces `bruma`, `bruma_roja` e `interior_rojo`. Generador: `roblox-shorts-personajes/hacer_cap11.py` + `scenes/cap11.js`.
- Lecciones en la guía §5: el signo del segundo ángulo de los brazos (positivo = hacia dentro), y la niebla o las ráfagas
  delante de los personajes los dejan blancos.
- **Pendiente:** publicar y ver la retención. El aviso PACE del motor (2.2 palabras/s) se ignoró a propósito por las pausas de suspenso.

## 2026-12-04: Capítulo 11 (guion) — NUNCA LE DIGAS SALUD!!! — pendiente de aprobación
- El dueño pidió otro Short con la calidad del Capítulo 10, sacado de los virales de Gelo y similares. Se juntaron dos cosas que
  pegan: una regla sobre algo que todos hacemos sin pensar (Gelo) y una criatura gigante con una regla social (Kip Stories).
- Guion y monstruo (El Resfriado) originales: `docs/guiones/capitulo11.md`. **Temas que Gelo ya tiene y se descartaron:** contar
  ("NADIE CUENTA HASTA TRES") y mirar atrás.
- Ficha con título, alternativos, tags y hashtags en el documento del CEO (sección 20).
- **Pendiente:** aprobación del guion, y permiso para descargar un sonido real de estornudo (CC0): la biblioteca no tiene ninguno.

## 2026-12-04: Capítulo 10 terminado — NUNCA LE DIGAS LA HORA!!! (terror, motor de cine)
- Aprobado por el dueño, producido y entregado en `Videos para subir/Capitulo 10 - Nunca le digas la hora`. 118.8 s, QA PASS (-14.2 LUFS).
- **Corrección del dueño:** Luna es la amiga de la escuela (Capítulo 7), no una hermanita. El guion quedó actualizado.
- **Piezas nuevas reutilizables** en `roblox-shorts/cine/`: `interiores.js` (cuarto, cocina, pasillo ámbar), `utileria.js` (reloj de
  muñeca con hora, nieve), El Relojero sentado, navideño y señalando con un dedo, y las luces `interior`, `interior_azul` y `ambar`.
- Render completo: unos 11 minutos. Ficha en el documento del CEO (sección 19). Lecciones de encuadre en la guía §5.
- **Pendiente:** publicar el video y ver la retención, para decidir si el terror sigue como serie.

## 2026-12-04: Capítulo 10 (terror) — guion, motor de cine y escena de prueba — pendiente de aprobación
- El dueño pidió un Short de terror igual al de https://www.youtube.com/shorts/DR5lWsiVR1g y autorizó mejorar el motor. Se tomó la
  fórmula, la cámara y la luz; el monstruo (El Relojero), la regla y la historia son originales. Guion: `docs/guiones/capitulo10.md`.
- **Motor de cine nuevo** en `roblox-shorts/cine/` (ver CLAUDE.md y la guía §5). Escena de prueba de 15.5 s: las 5 primeras líneas.
- **Biblioteca de assets** (pedida por el dueño): `python tools/guardar_assets.py` y `docs/CATALOGO_ASSETS.md`. Ahora git guarda
  todas las piezas de `roblox-shorts/custom/`.
- El QA de la prueba marca FAIL en duración y cierre, porque es solo la apertura; audio, márgenes y encuadre pasan.
- **Pendiente:** aprobación del guion y del look; luego, las tomas de las líneas 6-26, la ficha del CEO y la entrega.

## 2026-12-04: Capítulo 9 — AQUÍ NADIE BOSTEZA!!! (producción, 96.6 s)
- Guion aprobado. Generador: `roblox-shorts-personajes/hacer_cap9.py` (28 líneas, 52 tomas). Historia en `done/capitulo9/`.
- Primer render: QA PASS. Se corrigió después: 6 memes → 3, la boca del gigante no se movía, y el globo `???` tapaba la cara.
- Parches nuevos del motor (17-22): gigantes, pares de cara, plaza de noche sin banderines, sin entrada caminando automática,
  `talk` explícito y altura del `???`. Lecciones en `docs/GUIA_DIRECCION.md` §3e.
- Render final: QA PASS (96.6 s, -14.3 LUFS), hoja de contacto revisada y copiado a `Videos para subir`.

## 2026-12-04: Capítulo 9 (guion) — AQUÍ NADIE BOSTEZA!!! — pendiente de aprobación
- El dueño pidió otro Short viral inspirado en lo más visto y comentado de Gelo. Se revisó su canal en el navegador (vidIQ
  sin créditos hasta el 2026-12-20): los 3 más vistos son "NADIE PISA EL SUELO" (49M), "NADIE DICE SU NOMBRE" (43M) y "NADIE USA
  LAS MANOS" (41M); los más comentados, "SI PASAS UN AÑO SIN NOVIA" y "AQUÍ NADIE DICE QUE NO" (5.3 mil comentarios cada uno).
- Estructura común: regla cotidiana prohibida → 4-6 chistes rápidos → el recién llegado la rompe → alguien desaparece → pista
  sobre el alcalde → el monstruo no era malo → el alcalde recibe su merecido.
- Guion propio: `docs/guiones/capitulo9.md`. Se descartó "nadie dice gracias" porque Gelo ya la tiene: **buscar siempre el
  tema en su canal antes de escribir.**
- **Nuevo paso por capítulo:** agregar su ficha (título, títulos alternativos, descripción, tags, comentario fijado y copy por red)
  al Google Doc "Banco SEO, Horarios y Copy Multiplataforma" para que el CEO la revise, con el formato de los otros capítulos 3D,
  antes de "Registro y Plantilla". El Capítulo 9 ya está ahí (sección 16). Falta la ficha del Capítulo 5.
- Guion aprobado el mismo día.

## 2026-12-02: Capítulo 8 — EN ESTE MUNDO, UNA SIRENA EN TU CABEZA SUENA CUANDO TIENES MIEDO!!! (82.4 s)
- Guion de Claude con la fórmula de Gelo, aprobado por el dueño: `docs/guiones/capitulo8.md`. Generador:
  `roblox-shorts-personajes/hacer_cap8.py` (22 líneas; la línea 6 del guion se partió en 3: cereal, caricaturas, dormido).
- **Look más parecido a Gelo** (nuevo en la guía, §2b): ~40 % de primeros planos `face` (fondo desenfocado automático),
  `taste.camera.lens` 1.0 y `taste.look` con `saturation` 1.12 / `contrast` 1.03 (en `taste.camera` el planificador la rechaza).
- **Parche 15:** la noche es más clara (filtro de noche 0.45 en vez de 0.8); la plaza de noche quedaba casi negra y el QA
  la marcaba como "lente tapado".
- Piezas nuevas en `roblox-shorts/custom/`: `head-siren` (+ copias b–g; estados off/on/loud/blue/arrow, `at_s`, `off_at`,
  `dir`; destellos ≤ 2 Hz), `chick`, `spider`, `cereal-bowl`, `stethoscope`, `flashlight-b`/`-c`.
- Sonido nuevo: `assets/sfx/sirena.wav` y `sirena_larga.wav` (sirena de juguete, dominio público, Wikimedia Commons),
  registrada en los dos catálogos y sincronizada a los otros proyectos.
- Música: storytime_podcast → misterio_suspenso (desde "Una noche") → piano_emotivo (desde que encuentra a Mía), `cap8_mezcla.mp3`.
- Lecciones: un objeto 3D con `"at"` se queda en ese lugar todo el capítulo (el pollito seguía en la plaza al final:
  usar otras marcas); `"pose": "lie"` en `hbed` dentro de un `blocking` de toma dejó a Sticky en el suelo (se cambió a
  dormido en el sofá); una tercera copia de `world:plaza` salió con otro trazado (reusar el mismo lugar con otro `time`);
  sentarse en el suelo = gesto con `legL/legR` 88° y `drop` 1.9 (`st_sentado_suelo`), sin silla.
- `qa.json` del capítulo: duración 75–150 s (la guía pide 75–95 s).
- **Faroles** (`custom/street-lamp.js`, PointLight cálida): la plaza de noche no tiene luces; con 2 faroles se ven las caras.
- **QA ajustado:** "lente tapado" ya no falla por un cielo de noche casi negro cuando hay un sujeto iluminado (≥ 8 % del
  cuadro claro); queda como aviso en la nota. Una pared o un objeto de tono medio que llena el cuadro sigue siendo FAIL.
- **v2 (pedido del dueño: la sirena duraba mucho y sonaba más fuerte que la voz):** `sirena.wav` recortada a 1.1 s y
  `sirena_larga.wav` a 2.2 s; **parche 16:** `"sfx_gain"` en una toma ajusta el volumen de su efecto (la mezcla nivela por
  pico, y un sonido continuo como la sirena sonaba al nivel de la voz). Las sirenas van con `sfx_gain: -12`.
  Regla: efectos continuos (sirena, alarma, zumbido) siempre cortos (≤ 1.5 s) y con `sfx_gain` -10 a -12.
- Resultado: 82.4 s, QA PASS (-14.3 LUFS). Copiado a `Videos para subir/Capitulo 8 - La sirena que suena cuando tienes miedo/`.

## 2026-12-02: Capítulo 7 — EN ESTE MUNDO, TODOS PUEDEN VER LO QUE PIENSAS!!! (87.5 s)
- El dueño pidió otro Short "como los de Gelo, siempre como referencia, por la viralidad". Se revisó su canal en el
  navegador: lo más visto (40M "tu hijo nace maldito", 30M "reloj en el pecho", 16M "aquí nadie se baña") comparte una
  regla visible sobre el cuerpo, ejemplos graciosos, giro emocional, primeros planos y pantallas negras en los saltos.
- Guion propio aprobado por el dueño: `docs/guiones/capitulo7.md` (burbujas de pensamiento; la de Sticky vacía hasta que
  le dice "hola" a Luna, la niña nueva del gorro amarillo). Generador: `roblox-shorts-personajes/hacer_cap7.py`.
- Piezas nuevas: `mind-bubble` (+ copias b-f; texto, dibujo, vacía con puntitos, `lit` que se enciende), `black-card`,
  `flying-hat`, `magnifier`, `sock-box`, `exam-paper`, `yellow-beanie`. Luna con gorro y sin gorro son dos actores con la
  misma cara fijada (`"face": "side-cute"`) y el mismo pelo.
- Música: el script arma `audio/local/musica/cap7_mezcla.mp3` con ffmpeg (storytime_podcast → cruce a piano_emotivo
  justo en la línea del viento, leído de voice/timing.json).
- QA: PASS (1080x1920, 87.47 s, -14.3 LUFS, pico -1.4 dB).
- Lecciones: `world:campus` y `world:park` no tienen banca como marca (`"pieces"` no la agrega en exteriores); `"pose":
  "sit"` en una coordenada trae una silla. `slouchy` no se ve con pelo largo; `beanie` sí. Las palabras de corte con
  tilde (bebé, decían, encendió, mía) se cambian por otras de la frase.
- **v2 (2026-12-02):** el dueño vio que Luna atravesaba la silla y que el gorro le atravesaba la cabeza. Causas: el
  `"pose": "sit"` en una coordenada del patio creó una silla que se quedó en esa marca todo el lugar (Luna de pie, Luna
  sin gorro y Sticky quedaban dentro de ella), y el `beanie` encima del pelo largo. Arreglo: sin sentarse (la línea 11
  ahora dice "Nadie se juntaba con ella", también en `docs/guiones/capitulo7.md`) y Luna con gorro va sin pelo debajo;
  Luna sin gorro conserva su pelo. Regla nueva en `docs/GUIA_DIRECCION.md` §3c. QA: PASS (87.43 s, -14.3 LUFS).

## 2026-12-01: Capítulo 6 — EN ESTE MUNDO, UN NÚMERO SOBRE TU CABEZA DICE CUÁNTAS PERSONAS TE EXTRAÑAN!!! (111.8 s)
- Al dueño no le gustó el Cap. 5 ("no tiene sentido, las animaciones no me gustan") y pidió que Claude escriba el guion
  con el estilo de Gelo (Short de referencia: "EN ESTE MUNDO, UN NÚMERO TE DICE DÓNDE ESTÁ TU ALMA GEMELA!!!", 136 s).
  Se tomó **solo la fórmula** (regla del mundo + número gigante sobre la cabeza que cambia, 2-3 ejemplos rápidos, el
  misterio del protagonista, investigación de noche con linterna, giro emocional, cierre cálido, narración en primera
  persona, planos medios); la historia, el título y los personajes son nuestros (Don Tito y el pan). El dueño aprobó el guion.
- `roblox-shorts-personajes/hacer_cap6.py`: 28 líneas, 57 tomas, 9 lugares (plaza, hospital, frente de casa con camión,
  casa de Sticky, bosque de noche con fogata, calle de noche, casa de la colina, sala de Don Tito, recuerdo en sepia).
- Piezas nuevas: `head-number` (+ copias b/c/d para varios en una toma; número sobre la cabeza y gigante arriba, cuenta
  animada `from`/`to`, flecha), `memory-tint` (recuerdo sepia, sin teñir subtítulos), `flashlight` (luz real), `old-photo`,
  `bread-basket`. Voz de Sticky narrando (es-MX-JorgeNeural), música `piano_emotivo.mp3`.
- QA: `qa.json` junto al story fija el rango de duración de un capítulo largo (`{"dur": [85, 150]}`); resultado PASS en
  todo (1080x1920, 111.83 s, -14.3 LUFS, pico -1.4 dB).
- Lecciones: (1) en este motor el texto con `*asteriscos*` sale literal en el subtítulo: las palabras clave van en
  `"keys"`. (2) Al llegar a un lugar nuevo el primer plano debe ser `wide`. (3) `building:house:bedroom` es muy chico para
  la cámara; el hospital (`hbed`) sí sirve. (4) Autos estacionados de `world:suburb` tapan a la gente: mejor `city:house`.
  (5) El navegador del render se cerró una vez a mitad (63 %): se volvió a lanzar y salió bien.
- Pendiente: la calle de noche queda muy oscura y en el bosque Sticky sale de espaldas en una toma.
- **v2 (2026-12-02):** el dueño vio "epilepsia" (personajes que se mueven rapidísimo, como bugueados) y en la última toma
  la cámara girando con ellos caminando. Causas: bucles a 4-9 Hz (`st_temblar` 9, `st_temblor_viejo` 4) y la caminata
  alejándose de la cámara. Arreglo: bucles suaves ≤ 2 Hz (`st_miedo_suave`, `st_emocion`, `st_no_lento`, `st_tocar_lento`),
  Sticky camina hacia la cámara y Don Tito lo espera de frente saludando. Además el planificador ponía las piezas de
  pantalla sobre el personaje principal (el 40 de Don Tito salía sobre Sticky): parche 14 respeta su `"owner"`, y cada
  personaje usa siempre su propia copia de `head number` (`DUENO` en hacer_cap6.py; nueva copia `-e`). Regla en
  `docs/GUIA_DIRECCION.md` §3c. El render se cayó una vez al 85 % (navegador cerrado); al relanzarlo reusa los pedazos.
  QA: PASS en todo (111.83 s, -14.3 LUFS).

## 2026-12-01: QA automático de videos (`tools/qa_check.py`)
- Pedido del dueño: auditar cada video antes de publicarlo. No existen `render_episode.py` ni `episodes/`/`outputs/`;
  se conectó al motor real: parche 13 de `tools/parche_roblox_shorts.py` hace que `node render.mjs video` corra el QA al
  terminar un video completo (nombre de la carpeta = `scene` del story, p. ej. `qa_frames/capitulo5/`).
- Criterios: resolución 9:16; duración (PASS 52–59.5, WARN 50–52 y 59.5–60, FAIL fuera); audio con `ebur128`
  (-16..-12 LUFS, true peak ≤ -0.5 dBTP, no mudo); márgenes (texto blanco/amarillo con contorno negro en el 10 % lateral,
  solo en la franja de subtítulos `caption.y` ± 9 %, para que el decorado y el contador de la esquina no den falsos
  positivos); lente tapado (color agrupado > 65 % del cuadro); cierre (última línea con "comentario más creativo",
  `question marks` y `comment counter`, y los últimos 3.5 s con audio).
- Salida: 8 cuadros + `contact_sheet.jpg` (4x2 con tiempos) + `qa_report.json`; código de salida 1 si algo falla.
- Calibración: Cap. 4 da PASS en todo. Cap. 5 da **FAIL en duración (60.63 s)**; el resto PASS. Un texto cortado de prueba
  en el borde se detecta (22 % de la franja) y una pared que tapa el 73 % del cuadro también; el pasto real da 22 %.
- Pendiente: recortar el Capítulo 5 a ≤ 59.5 s (p. ej. menos pausas o voz del cierre más rápida) y volver a renderizar.

## 2026-12-01: Capítulo 5 — En este pueblo está PROHIBIDO PARPADEAR (60.6 s)
- Pedido del dueño ("Episodio #4" de su guion, 7 escenas, 60–62 s); continúa el gancho del Cap. 4 (Pueblo #2). Hecho
  en v3.8 con `roblox-shorts-personajes/hacer_cap5.py`; story.json del Cap. 4 guardado en `roblox-shorts/done/capitulo4/`.
- 3 lugares: entrada (`world:market`, cartel "REGLA #2" con ojo tachado), calle de las burbujas (`world:downtown`,
  neón "SIN PARPADEAR"/"DULCES SUEÑOS", burbujas de jabón) y salida (`world:hills`; `world:meadow` tenía árboles que tapaban a Sticky).
- Reparto nuevo: niño de gorra rosa (queda en burbuja), niño de mochila (aguanta el viento), vecina (confeti → burbuja de
  chicle), Señor Pestañeo (pijama azul con estrella, gorro de dormir, bigote blanco, almohada gigante, cara `sleepy`),
  gato gigante (`cat kid`, escala 1.4, máx. del motor), 2 Guardias Ojo (robots flotantes) y el cartero del cierre.
- Piezas nuevas en `roblox-shorts/custom/`: `bubble-trap` (burbuja sobre la imagen, `gum` rosa), `eye-bot` (3D, estados
  watch/scan/error), `wind-gust`, `confetti`, `soap-bubbles`, `watch-holo` ("PAUSA DEL SISTEMA"), `giant-pillow`,
  `town-sign` (copia de rule-sign). Cambios: `rule-sign` (`eye`, `float`, `color`), `lie-meter` (`ok`, `blink`, `what`),
  `digital-watch` (`since`: cronómetro de segundos sin parpadear, arranca cuando Sticky dice "activado").
- Animación nueva en la biblioteca: `st_ojos`, `st_bufanda`, `st_burbuja`, bucle `st_flotar`, secuencia `st_pirueta`
  (spin + slide + rise). Flotar en la burbuja = key con `"rise": 2.6`.
- Audio: -14.3 LUFS, pico -1.3 dB, 38 SFX reales (reloj_tictac, boing, viento, ding, corcho_botella, pop, latido, snap,
  revelacion, glitch, corte_seco…), música `misterio.mp3` a -24, sin memes.
- Final: `Videos para subir\Capitulo 5 - En este pueblo esta PROHIBIDO PARPADEAR\... (short).mp4`.
- **Lecciones:** (1) el motor arma cada pieza custom una vez por nombre: dos `rule sign` con textos distintos salen iguales
  (usar otro archivo). (2) El planificador lee el `does`: "star pajamas" le agregó una estrella en la mano; no nombrar
  objetos que no deben aparecer. (3) Las tomas `INS` de una cosa flotante salen desde arriba: mejor un `medium` de la gente con la cosa.
  (4) La escala de un personaje va de 0.4 a 1.4. (5) "dusk" no existe: `time` es morning/day/noon/evening/night.
- Pendiente: no hubo plano picado real (la cámara `top` es solo de mapa); el plano "elevado" del guion se hizo `wide`.

## 2026-12-01: Capítulo 4 — En este pueblo NADIE puede decir la VERDAD (~57 s)
- Pedido del dueño (guion pegado de 7 escenas, 56–58 s). No existen `episodes/` ni `render_episode.py`: se hizo en el
  motor v3.8 con `roblox-shorts-personajes/hacer_cap4.py` (story.json del Cap. 3 guardado en `roblox-shorts/done/capitulo3/`).
- 4 lugares: plaza (mediodía, cartel "REGLA #1"), parque (guardia calvo + chica; antes calle vieja, pero los autos
  estacionados tapaban la cámara), callejón de noche (`world:downtown`, `"view": "road"`, neón rojo, portón SALIDA) y
  la salida al amanecer (`world:hills`, línea blanca). `"life": {"people": 0, "cars": 0}` (un extra quedaba dentro de una piedra).
- Diálogos con voz propia por línea (`"voice"`): narrador es-US-Alonso, Sticky es-MX-Jorge, ciudadano es-AR-Tomas,
  chica es-MX-Dalia, guardia es-ES-Alvaro con `"pitch": "-18%"` (-30 % en "Error... paradoja"), alcalde es-CO-Gonzalo.
  La boca solo se mueve con `"talk"` en el plano.
- Piezas nuevas en `custom/`: `rule-sign` (cartel LED que parpadea), `truth-scanner` (linterna roja → verde),
  `lie-meter` (✔ MENTIRA / ESCANEANDO / ⚠ ERROR sobre la cabeza), `short-circuit` (chispas y humo azul, dibujado en pantalla sobre los collares: como pieza 3D el motor la escondía dentro de la gente), `neon-sign`,
  `town-gate`, `white-line`, `notification` ("PUEBLO #2: PROHIBIDO PARPADEAR"). `digital-watch` acepta `"until"`:
  cuenta regresiva en vivo que llega a 00:00 cuando Sticky mira su reloj en la salida (el script la calcula de timing.json).
- Parche 11: subtítulos con margen seguro del 12 % a cada lado (la letra se achica si no cabe). Parche 12: `"pitch"` por línea.
- Gestos nuevos: `st_gafas`, `st_corbatin`, `st_dedo`, `st_cielo`, `st_calva`, `st_aplauso`, `st_bloquear`; bucles
  `st_aplaudir`, `st_sudar`, `st_salsa`.
- Lecciones: las palabras de corte con tilde ("además", "desaparecería", "débil") se descartan solas: usar otra palabra.
  Si dos cortes quedan a menos de ~1 s, el planificador quita uno.
- Cierre: "¿Tú qué habrías respondido? El comentario más creativo... ¡sale como personaje en el próximo capítulo!" con la
  notificación, `???` y el contador.
- v2 (mismo día): arregladas las tomas del parque donde el guardia quedaba de espaldas: guardia y chica con
  `"facing": "camera"`, chica más cerca (plano general), y el guardia ya plantado junto a Sticky (sin caminar hacia el
  fondo) bloqueándolo con `st_bloquear_izq`. Lección: un `"look"` en el act gira todo el cuerpo hacia el otro; para que
  alguien hable de frente junto a otro, sin `look`.

## 2026-12-01: Capítulo 3 v3 — Sticky hace las acciones, cámara abierta y guía propia
- Pedido del dueño: "solo se ve Sticky parado hablando". Ahora cada toma tiene `act` (gestos `st_*` propios: mirar el
  reloj, bolsillos, golpe de lado, bajo la cama, leer, deslizar, retroceder, temblar) o `move` (camina por la calle,
  entra al vestíbulo y al cuarto, va a la pared, a la cama, a la puerta del baño, sale corriendo). Narración sin boca.
- La llave se ve pasar de la mano del recepcionista a la de Sticky (`give` + `reach`).
- Lente 0.82 (más ambiente), mayoría de planos generales; el reloj de la esquina es el contador (11:52 → 12:05).
- Nueva llegada: Sticky camina de noche por la calle hasta el hotel (línea 1).
- Guía propia: `docs/GUIA_DIRECCION.md` (manda sobre DIRECTING.md de la skill). Lección: con un personaje mirando
  una pared, la cámara "front" se mete en la pared; se resolvió con el inserto de la pared y él golpeándola.

## 2026-12-01: Capítulo 3 v2 — suspenso, foco en la acción y cámara calmada
- Guion partido en 19 tramos con `"pause"` por línea (0.35–1.4 s de silencio antes de cada giro): dura ~83 s.
  Voz gratis a `--speed 1.08 --pause 0.3` (154 palabras/min).
- `"genre": "horror"` y `"taste": {"camera": {"shake": 0, "push": 0.2}, "pace": {"shot": 2.4, "gap": 1.0, "hold": 2.5}}`:
  42 planos en 83 s (~2 s cada uno, antes 1 s); nada de cámaras `low` ni `face`.
- Insertos de lo que pasa (`"subject": "<cosa>", "who": []`): la puerta 404 que se vuelve ladrillo, la tele con estática
  y con los huéspedes, la maleta en la cama y el comprobante en el piso bajo la puerta del baño. Los objetos en la mano
  (llave, libreta, comprobante) van en plano medio de Sticky sosteniéndolos (el inserto "en la mano" metía el brazo delante).
- Parche 10: el motor imitaba la cámara "OG" (zoom, deslizamiento, giro y 40 % de planos con inclinación holandesa
  de 4-8°): ahora todo eso se escala con `taste.camera.push` y con push < 0.6 no hay inclinación. Otros episodios sin
  taste siguen igual (push = 1).
- Vestíbulo: con `"only": true` el mostrador se movió a x 20.8; recepcionista y Sticky lado a lado mirando a cámara
  delante del mostrador (frente a frente siempre dejaba a uno de espaldas o con el brazo delante del lente).

## 2026-11-30: Capítulo 3 "El hotel donde nadie puede salir de su habitación" + SFX reales conectados
- Guion del dueño, 12 líneas (59.5 s, voz gratis a 1.22). Script generador: `roblox-shorts-personajes/hacer_cap3.py`;
  el `story.json` del Capítulo 2 quedó en `roblox-shorts/done/capitulo2/`.
- Elenco nuevo: recepcionista (`old man`) y aldeano del cierre (`mailman`). Lugares: vestíbulo y habitación 404 del nuevo
  edificio `hotel` (agregado al motor por el parche) y la calle del hotel de noche.
- Piezas propias en `roblox-shorts/custom/`: puerta 404 que se vuelve ladrillo con destello y vuelve a ser puerta,
  puerta del baño, tele antigua con estática y tres huéspedes pidiendo ayuda, llave oxidada 404, libreta roja con la regla,
  comprobante sin firmar, maleta y reloj digital "11:59 -> 12:00" en pantalla.
- **SFX reales:** antes `story.json` solo aceptaba los 12 sonidos del kit y `assets/sfx` no se copiaba al motor. El parche
  ahora copia `assets/sfx` + `assets/sfx_drive` (sin 🔴) a `audio/local/sfx` y `plan-scene` acepta esos nombres.
  Ruta y lista documentadas en CLAUDE.md. (No existen `render_episode.py` ni `episodes/cap03.json` en este repo: el
  equivalente es roblox-shorts + `story.json`.)
- `"scenery": true` (parche): el decorado de cada toma se ve sin que la cámara lo persiga (antes la cámara apuntaba a la
  puerta/tele y dejaba a Sticky fuera). Lección: el mostrador del vestíbulo tiene "front" y "back" en el mismo punto.
- Salida final en `C:\Users\cit\Desktop\Videos para subir\Capitulo 3 - El hotel donde nadie puede salir\` con "(short)".
- Pendiente: "Subí por las escaleras" no muestra escaleras (el hotel no tiene); una toma con la cabeza algo cortada (línea 7).

## 2026-11-30: Capítulo 2 v3 (ajustes puntuales)
- Inicio sin ramas: `tools/parche_roblox_shorts.py` (paso 5) oculta los árboles de la calle a menos de 26 studs de
  donde actúan los personajes (parche en `lib/blocky/director.js`; volver a correr el parche tras actualizar la skill).
- Planos limpios: Bruno en "del Chef Bruno" con cámara `left` (antes cara cortada / hombro de Sticky tapando);
  clientes con `two` + `wide`; la hamburguesa como plano medio sostenida (no inserto que cortaba la cabeza);
  "alguien la probaba" con cámara `left`. Lección: dentro del comedor `front`/`low` se meten en la mesa; usar `two`/`left`/`right`.
- Escape coherente: en "Todos escaparon" los clientes empiezan sentados y se levantan en "instante" (bloqueo por toma).
  "Me fui sin pagar": Sticky camina por la vereda alejándose (sin auto ni cruce peatonal).
- Se mantuvo: diseño de Sticky, audio, ritmo, cartel CUENTA x2, frase de cierre y cierre con `???` + contador.
- Respaldo del guion anterior: `roblox-shorts/story.v2.json` (local). Video: `roblox-shorts/out/capitulo2_restaurante_v3.mp4` (no se sube).

## 2026-11-30: Capítulo 2 corregido (v2)
- Truco clave de v3.8: poner `"subject"` y `"camera"` (front|left|right|low|wide|two|over) en cada toma activa la cámara
  dirigida del motor (cara siempre legible, sin obstrucciones, sin cabezas cortadas) aunque la historia no sea `directed`.
- Sticky lejos del árbol ([-1, 8]), vecino en plano sobre el hombro, clientes lejos del refrigerador de vidrio,
  abrazo con los dos juntos, el auto estacionado en el carril de estacionamiento (x 5.3, fuera del tráfico) y
  salida limpia hasta el auto; cierre con `???` + `comment counter`. Lección: las palabras con acento no sirven de `on`.
- `roblox-shorts/out/capitulo2_restaurante_v2.mp4` (55 s, -14.3 LUFS). El PC se reinició durante el render: se relanzó.
- Pendiente: el motor aún deja notas de lectura (40, la mayoría leves); el primer plano de la llegada no muestra a Sticky al volante.


## 2026-11-30: Capítulo 2 "El restaurante del que nadie puede salir" (motor v3.8)
- Sticky guardado como personaje fijo de v3.8 (`roblox-shorts-personajes/sticky.look.json` -> `node character.mjs save sticky ...`):
  calvo, blanco, gafas `nerd` negras, bufanda azul, `suit` negro con corbatín y `bracelet` verde brillante (el reloj).
- `roblox-shorts/story.json`: guion del dueño palabra por palabra (la última línea partida en dos para mostrar a Bruno atrapado
  dentro), 14 líneas, 49 tomas; calle con el auto de Sticky (`city:diner`), comedor con mesas pedidas (`pieces`) y cocina
  (`building:diner`). Voz gratis es-MX-JorgeNeural a 212 ppm; cierre a 3.39 s (velocidad por línea: `beat.speed`, nuevo en
  `parche_roblox_shorts.py`). Subtítulos `caption: {words: 3, y: 0.72}`. Mezcla final -14.3 LUFS, pico -1.4 dB.
- Video: `roblox-shorts/out/capitulo2_restaurante.mp4` (55 s, ~16 min de render).
- Lo que falta (24 notas del motor): varias tomas muy cerradas (torsos, la cabeza de Sticky cortada al sentarse, el vecino
  de espaldas), el auto llega sin verse a Sticky adentro, las palabras con acento no sirven como punto de corte, y el
  "pueblo costero" quedó como calle soleada (el mundo `beach` no tiene calle para autos). Mezcla de caras (sonrisa + ojos de
  miedo) no existe: se usó `sweat`.


## 2026-11-30: instalada la skill roblox-shorts v3.8 (motor para el Capítulo 2)
- El zip estaba en Descargas (`roblox-shorts-v3.8.zip`), no dentro de stick3DD. Revisado antes de instalar: solo conecta a
  nodejs.org, polyfork.dev / shuriken.studio (kits 3D gratis) y Fish/ElevenLabs (si hay llave); borra solo sus temporales.
- No había versión anterior: instalación nueva. Skill en `.claude/skills/roblox-shorts` (con nota local del workspace) y
  workspace en `roblox-shorts/` (fuera de git salvo historias). `node setup.mjs` -> READY con foto de prueba.
- `tools/parche_roblox_shorts.py`: efectos 10-14 dB bajo la voz (antes impacto -1 y transición -7), música -24 dB (antes -10),
  biblioteca local registrada (43 sonidos: 12 del kit + 31 nuestros 🟢/🟡; los 6 🔴 excluidos) y música de
  `assets/musica` normalizada a -14 LUFS. Repetirlo tras cada actualización.
- Escaneo de `assets/musica` y `sfx_drive` (LUFS integrados): música de -9.7 (lofi_vlog, sax_noche_lluvia) a -28.5
  (storytime_podcast); memes de -2.6 (yeet, muy alto) y -5.6 (augh_grito) a -27 (spiderman3, faaah): por eso se normaliza.
- Sin llaves de voz (Fish/ElevenLabs): se usa la voz gratis. Pendiente: Capítulo 2.


## 2026-11-30: cierre fijo del canal + render "Se roban los domingos" v2
- Regla del dueño: cada Short cierra (≤3.5 s, sin pedir likes) con "El comentario más creativo de este video... ¡sale como
  personaje en el próximo capítulo!" + un aldeano mirando a cámara con un cartel "?" + SFX `money`. Plantilla: toma
  `29_cierre` y `cartel()` en `projects/domingos/make_story.py` (fuera de `partir()`). La línea va a edge-tts +38 % (3.46 s).
- `blocky-studio/out/domingos_v2.mp4` (1:39, 78 tomas). Puntaje medido 67.3 (v1 63.1): cámara 32 -> 56, ritmo 67 -> 81.
  Subtítulos 58 (bajados al 75 % a pedido y en bloques por frase). Pendiente: detalle (39) y que las frases cortas no queden
  en una sola palabra.


## 2026-11-30: "Se roban los domingos" v2 + reglas de animación y audio
- Motor: clips `scribble`, `shakeHands`, `swingStrike`, `lookBack`, `flinch`; `walk` con rebote y cabeza que se mece;
  actores `lie` (acostados en la cama, respirando); micro-movimiento en reposo y torso que acompaña al hablar; prop `bar`.
- Subtítulos cortados por puntuación (`end` en cada caption; 4 palabras = 2+2, nunca una suelta al final de un bloque).
- Director: cámaras a mano con giro y contraplano automático; partido hasta 2 s por toma (77 tomas). Sticky dormido en
  la cama, panadero tachando, golpe con barra en arco, alcalde de espaldas con el reloj en la espalda frente a las casas.
- Audio: `mix_audio.py` nivela por RMS (efectos -12 dB, ambientes -20 dB, música -24 dB) + `loudnorm` -14 LUFS / -1.5 dBTP.
  Música por acto desde `assets/musica` (misterio_suspenso, lofi_vlog, sax_oscuro, piano_triste_lluvia, storytime_trap_inspirador).
  Memes: `m_silencio_incomodo` y `m_bruh` (🟡); 🟢: `m_comer_caricatura`, `m_revelacion`.
- Inventario de `assets/musica`: 15 pistas (5 sintéticas .wav + 10 mp3 de Pixabay sin Content ID); `assets/sfx_drive`: 37 efectos
  (15 🟢, 16 🟡, 6 🔴 que no se usan).


## 2026-11-30: render de "Se roban los domingos" listo
- `blocky-studio/out/domingos.mp4` (1:38). Subtítulos en orden, en bloques de 2-3 palabras.
- Puntaje medido 63.1 (final ~63.7). Bajo por: cámara 32 (17 % de cuadros quietos: las tomas con cámara escrita a mano
  no tienen giro ni cortes extra), ritmo 67 (tomas de 2 s), detalle 39, subtítulos 74 (bajados al 75 % a pedido).
- Pendiente v2: pasar las cámaras manuales por `cam()` o darles giro y que `partir()` también las corte; los grupos de
  subtítulos no deberían cruzar de una frase a otra (cortar en pausas largas).


## 2026-11-30: "EN ESTE PUEBLO SE ROBAN LOS DOMINGOS!!!" (video completo)
- Guion condensado a 335 palabras (30 líneas) con todas las pistas; voz 205 ppm, 1:38. Alcalde con su propia voz.
- **Sticky es el protagonista, calvo** (gafas, bufanda, esmoquin) + reloj digital en la muñeca. El dueño lo pidió
  explícitamente: el pelo orgánico es solo para secundarios.
- `projects/domingos/make_story.py` = helpers de vigilante + `tomas.py` (escenas nuevas: escuela, torre de día/noche,
  sótano con máquina y cadena, sótano con hojas volando, calendario gigante con X gruesas, llave dorada brillante).
  50 tomas, 97 sonidos (bip, clic, papel, clank, campana, latido), música: misterio, cómico, tensión, triste, cálido.
- sfx nuevos en el estudio: `bip`, `clank` (sintéticos) y copias de `papel`, `campana`, `boom_grave`, `latido`, `golpe`.


## 2026-11-30: "Se roban los domingos": voz, motor y prueba de 4 cuadros
- `blocky-studio/projects/domingos/`: guion aprobado (43 líneas, 508 palabras), voz por línea (alcalde con su voz),
  203 ppm, pausas 0.36 s, ~2:30 min. `prueba4.py` arma 4 cuadros clave en `projects/domingos_prueba/`.
- Motor: subtítulos en bloques de 2-3 palabras con la palabra actual en amarillo (`Captions.tsx`); multitudes con
  separación mínima de 2.6 studs (`crowd.ts`); aceras planas en `suburb` (pies en Y=0); torso `paper` (hojas
  arrugadas), extras `watch` (reloj digital de muñeca) y `clockHands` (manecillas en la espalda); props `sphere` y `torus`.
- Reparto: Tomi (protagonista, flequillo + reloj), Nico, alcalde, Hombre del Calendario (papel, escala 1.9), panadero.
- Pendiente: llave dorada más visible, X del calendario más grandes, director completo (make_story.py) y render.


## 2026-11-30: dos agentes, Opus para dirigir y Haiku para renderizar
- `orchestrator.py`: el ejecutor se separa en `director` (Opus: proyecto, storyboard, correcciones, sin render) y
  `render` (Haiku: mezcla, render y verificación). Variables `CLAUDE_MODEL_DIRECTOR` y `CLAUDE_MODEL_RENDER`.
- Agentes de Claude Code para usar desde la app: `.claude/agents/director-video.md` (opus) y `render-video.md` (haiku).


## 2026-11-30: Claude Code CLI instalado para el orquestador
- `npm install -g @anthropic-ai/claude-code` (2.1.332). En Windows npm crea `claude.cmd`, que corta los prompts de
  varias líneas; `orchestrator.py` ahora usa el ejecutable real (`node_modules/@anthropic-ai/claude-code/bin/claude.exe`).
- Probado: `claude -p ... --model haiku` responde con la sesión del dueño.


## 2026-11-30: metadatos de YouTube al aprobar (orchestrator.py)
- Al recibir `APROBADO`, `gemini_generate_seo_and_next_ideas()` lee `current_plan.md` y guarda
  `blocky-studio/out/youtube_metadata.txt`: 5 títulos (<50 caracteres, ganador marcado), descripción + 6 hashtags,
  tags (<450 caracteres, avisa si se pasa) y 3 ideas para el próximo Short (gancho, giro A/B, elemento visual).
- Se cambió `#roblox` por `#animacion3d`: el video no es de Roblox y YouTube lo cuenta como metadatos engañosos.


## 2026-11-30: "El Vigilante" v5 en el pueblo suburbano (listo para renderizar)
- `projects/vigilante/make_story.py`: calles, plaza y recuerdos ahora en el set `suburb` (cielo azul con nubes de día,
  `NIGHT_NAVY` de noche); el campo de noche con luz desde la cámara para que se vea el Vigilante. Don Bigotes es el
  alcalde nuevo (galera, traje azul marino, banda, bigote), el niño tiene flequillo y la mamá coleta. 61 tomas, 76 s.
- Storyboard revisado (`out/vig_storyboard5.jpg`); detalle bajó a 43 porque ahora hay más cielo: lo visual manda.
- `orchestrator.py`: `CLAUDE_MODEL` (por defecto `haiku`) pasa `--model` a `claude -p`.
- Pendiente: render final v5 (el dueño lo corre con Haiku) y puntaje.


## 2026-11-30: noche azul con estrellas y luna, subtítulos más abajo
- Look `NIGHT_NAVY` (`looks/index.ts`): cielo azul marino, estrellas y luna (`stars`, `moon`, `moonSize` nuevos en `sky.ts`).
- Subtítulos: `CAPTION_TUNE.baseline` 682 -> 722 (centro de letras ~72 %), pedido del dueño para no tapar torsos;
  el puntaje de "captions" puede bajar un poco (el objetivo medido era 0.709).
- `prueba_pueblo`: mamá y niño separados.


## 2026-11-30: pueblo suburbano, pelo orgánico y alcalde nuevo (motor blocky-studio)
- Voz de `projects/vigilante` ahora a 1.06x con pausas ~0.28 s: 203 ppm, pasa `voice_check` (se descartó la versión 1.12x).
- `src/engine/avatar/hair.ts`: pelo sin cajas (domos suaves, esferas, cápsulas y mechones curvos con punta,
  `lock()`); estilos nuevos `fringe` (niño con flequillo) y `topHat` (galera con cinta y ala curva).
- Extras nuevos en el reparto: `mustache` (bigote de manubrio con tubos curvos) y `sash`/`sash2` (banda cruzada).
- Set nuevo `suburb` (`src/engine/sets/suburb.ts`): casas pastel con techo a dos aguas, ventanas con marco blanco,
  porche, cerca, aceras con juntas, calle con línea, árboles redondos, farolas y colinas en el horizonte; `lit` enciende
  ventanas y farolas de noche. Cielo azul con nubes por `lookOverrides.sky` (DAY_SUN solo sale gris).
- Prueba: `blocky-studio/projects/prueba_pueblo` (4 tomas fijas). Pendiente: pasar "El Vigilante" a este set y renderizar.


## 2026-11-30: voz a 1.12x y pausas de 0.15 s (El Vigilante, narración)
- `projects/vigilante/audio/narration.wav` reescrito: pausas recortadas (mediana 0.24 s) y acelerado a 1.12x; alineado de nuevo.
  Original guardado como `narration_antes_112.wav`. Ritmo 230 ppm (más rápido de lo que marca la skill: aceptado).
- Pendiente: renderizar con la nueva voz; packs CC0 de Kenney (la descarga automática no funciona desde aquí); pelo y
  sombrero .glb; pueblo suburbano; alcalde con traje azul marino y galera.


## 2026-11-30: orchestrator.py (Gemini director/auditor <-> Claude Code ejecutor)
- `orchestrator.py` en la raíz: Gemini (`gemini-2.5-pro`, cambiable con `GEMINI_MODEL`) escribe guion + plan plano por
  plano en `current_plan.md`; `claude -p` lo produce con blocky-studio y renderiza `blocky-studio/out/orquestado.mp4`;
  Gemini revisa el video (APROBADO o hasta 5 correcciones) y Claude corrige, máx. 4 rondas.
- Clave en `.env` (`GEMINI_API_KEY=...`, ignorado por git). El CLI `claude` no está en el PATH de este PC: instalarlo o
  definir `CLAUDE_BIN`. No hay modelos `.glb` en `./assets/`: el ejecutor usa los avatares del motor hasta que existan.
- Aún sin probar (el dueño pondrá su clave antes).


## 2026-11-27: mejoras al motor blocky-studio y "El Vigilante" v4
- Looks nuevos `NIGHT_GLOW`, `INTERIOR_DAY`, `INTERIOR_NIGHT` (más luminosos; luma media 92 vs 83).
- Torso `tuxedo` (solapas de satín, camisa en V, botones, bolsillos, pañuelo y trama de tela) para Sticky elegante.
- Whip-out automático antes de cada whip-in. Puntajes: medido 78.6 (v3 77.6), final ~74.5. Historial: 63.6 → 72.1 → 72.9 → v4.
- Pendiente: texturas en relieve (paredes, grava de la plaza) y movimientos de cámara dentro de la toma para subir detalle y cámara.


## 2026-11-27: "El Vigilante" v3
- Más gente (dos bandas en exteriores), librero con libros y cuadros, casas y cerca en el campo, whip en 2 de 3 tomas,
  más giro de cámara, primeros planos un poco más abiertos y solapas grises en el esmoquin de Sticky.
- Puntaje medido 77.6 (v2 77.3): meseta. Cámara 64, detalle 54, color 77. Lo que falta ya es trabajo del motor
  (texturas en paredes/suelo, exposición de las luces de noche e interior, movimientos de cámara más rápidos).


## 2026-11-27: "El Vigilante" v2 con las lecciones aplicadas
- `make_story.py`: giro de cámara al final de cada toma, cortes extra automáticos (`partir()`), utilería en la calle
  (cajas, barriles, farol, carretilla) y final de noche. 67 tomas, 119 sonidos, render ~12 min.
- Puntaje: medido 77.3 (v1 67.3), final 72.1 (v1 63.6). Cámara 21 → 60, ritmo 66 → 86. Lo más débil ahora: detalle (58).


## 2026-11-27: primer video completo con blocky-studio ("El Vigilante")
- `blocky-studio/projects/vigilante/`: guion de `episodios/vigilante_noches`, voz por línea con edge-tts (Don Bigotes y el
  Vigilante con su propia voz), 84 s, 181 palabras/min. `make_story.py` arma 44 tomas, 7 lugares (calle día/noche, plaza,
  campo, cocina, cuarto con cama hecha de props, recuerdo cálido) y la música por actos (`audio/music.wav`).
- Motor: `scale` en los actores (`src/schema/shots.ts`, `programs/reel.ts`) para el Vigilante gigante (1.6).
- Render de 85 s en ~12 min. Puntaje de la skill: 63.6/100 (medido 67.3, visual 55). Lo peor: cámara (21, demasiados
  cuadros quietos) y ritmo (tomas de 2 s vs 1.46). Lecciones anotadas en `blocky-studio/lab/lessons.md`.


## 2026-11-27: motor blocky-studio (skill del tutorial), prueba de 10 s
- El dueño dejó la carpeta `Skills/` y pidió seguir el paso a paso del video "How to Create a Roblox Style Animation Full Workflow".
- Revisé el zip antes de instalar (solo descarga sonidos CC0 de Openverse si se le pide). Instalé la skill en
  `.claude/skills/blocky-3d-story-video` y el estudio en `blocky-studio/` (Node + Remotion + Three.js + faster-whisper).
- Motor extendido: `extras` en el reparto (bufanda, corbatín, gafas) para Sticky elegante; `align.py` con `ALIGN_LANG=es`.
- Prueba `projects/sticky10`: voz edge-tts, pausas recortadas (0.64 → 0.36 s), 8 tomas de ~1.4 s, 18 sonidos del paquete,
  música `tension`. Render de 11 s en 1 min 37 s. Storyboard: color 64/100, detalle 44/100 (escenas vacías).
- Pendiente: más props por escena (sube "detalle"), escenarios nuevos (plaza del reloj, habitación), que el Vigilante sea
  más alto (escala en el motor) y un video completo con este motor si al dueño le gusta.


## 2026-11-27: ritmo de Shorts, música por actos, voces por personaje, parpadeo y lip-sync
- Revisión del demo `pueblo_vidrio` (render completo: 160 min a calidad 50, ~4 s/cuadro) y crítica del dueño (vía Gemini):
  sin música, voz lenta, cámara quieta, caras pobres, guion sin giro.
- `tools/make_music.py`: 5 pistas por acto (misterio, tension, triste, calido, comico). `build.py` las cruza por escena
  (`"musica"`), con `silencio` para cortes secos y ducking bajo la voz.
- 16 sfx nuevos más "de cine" en `tools/make_sfx.py` (tiza, lápiz, puerta, boom_grave, riser, latido, risa_eco…) y whoosh automático en cada corte.
- Voz ágil en bloques: `+12%`, recorte de silencios al inicio/final y respiro de 0.12 s. Voces distintas por personaje (`voz`/`tono`).
- Cortes internos de cámara cada ~2.5 s (plano/contraplano en el inicio de una palabra), `temblor`, `flashback` (sepia).
- Caras: variantes `__parpadeo` y `__habla` → parpadeo aleatorio y lip-sync con `"habla"`. Caras nuevas: terror, llorando,
  furioso, sospecha, brillante (emisiva), asombro. Personaje nuevo `sombra` (El Vigilante).
- Episodio nuevo con la fórmula completa: `episodios/vigilante_noches` (30 escenas, ~80 s).
- Pendiente: pelo 3D con mechones y más props por escenario (pupitres con cosas, tablas en ventanas), luces de farol con cono
  a la noche, música/sfx reales CC0 (el dueño autorizó descargarlos), render más rápido.


## 2026-11-26: look más cercano a la referencia, Sticky elegante y monitor de render
- Caras simples estilo juguete en `assets/faces_simple/` (`tools/make_faces_simple.py`), usadas automáticamente en el estilo bloques.
- Cabeza de bloques más chica y redondeada (HEAD 0.76, bisel 24 %), brazos pegados al cuerpo y colores vivos (vista Standard).
- **Sticky elegante** (decisión del dueño): esmoquin negro con solapas de satín, camisa blanca, corbatín, pañuelo en el bolsillo,
  gafas de lectura de media luna (`lentes_lectura`), calvo y bufanda azul. La versión anterior quedó como `sticky_casual`.
- `tools/monitor.py`: página local (http://localhost:8765) con el progreso de cada render. `build.py` escribe `out/estado.json` por etapa.
- Velocidad medida sin raytracing: ~1.7 s por cuadro a calidad 50 (antes ~4 s con raytracing).


## 2026-11-26: mejoras sugeridas por Gemini (revisadas y aplicadas)
- Se consultó a Gemini (en el navegador del usuario) cómo se hacen los videos de referencia. Coincide con nuestro enfoque:
  Blender EEVEE, caras 2D sobre la cabeza, voces IA, cortes rápidos y palabra clave en color. Su sugerencia de importar
  avatares de Roblox (Rbx2Blender) **se descartó** por derechos: seguimos con muñecos propios.
- `efecto_progresivo`: barrido animado de vidrio o piedra de los pies a la cabeza, con borde brillante (nodo "Progreso" en `bloques_bl._barrido`).
  Usa transparencia DITHERED (BLENDED producía cabezas fantasma).
- Render más rápido: raytracing apagado y nodo Ambient Occlusion en cada material del estilo bloques.
- Cámara en mano (modificador NOISE en el objetivo de la cámara) y "zoom golpe" automático en cada `*palabra clave*`.
- Subtítulos subidos al 30 % desde abajo (zona segura de la interfaz de Shorts).

**Pendientes sugeridos por Gemini que aún no se hacen**
- Parpadeo automático y boca 2D sincronizada con el volumen de la voz (necesita variantes de cara con boca abierta).
- Romper personajes en pedazos (bisect con bmesh + cuerpos rígidos) para escenas de "se rompe".
- Quitar silencios de la voz con el filtro `silenceremove` de FFmpeg.
- Voces distintas por personaje cuando hablan (no solo el narrador).


## 2026-11-26: estilo "bloques" y formato "Reglas del pueblo"
- Análisis de un canal de referencia de Shorts con muñecos de bloques (1–21 M de vistas): historias de 100–130 s
  con una regla rara ("Si…", "En este pueblo…"), narración en primera persona, giro final, cámara muy cercana,
  cortes cada 2–3 s y la palabra clave del subtítulo en color. Solo se usó como referencia de formato: personajes, historias y escenarios son nuestros.
- Se evaluó generar con IA de video (vidIQ): ~780 créditos por video y la cuenta tiene 0 (plan de 150/mes). Por eso se usa Blender.
- Nuevo estilo `"estilo": "bloques"`: materiales suaves (Principled), sin contornos, bordes biselados, sombras suaves,
  raytracing de EEVEE y texturas procedurales (`bl_util.mat_textura`: adoquín, ladrillo, pasto, madera, piedra).
- `pipeline/bloques_bl.py`: humanos de bloques (ropa por partes, pelo de bloques, 22 accesorios) y animales de bloques,
  además de los efectos `piedra` y `vidrio`. Reparto en `assets/personajes_bloques.json` (19 personajes, mismos ids + `vecino` y `amiga`).
- Escenarios nuevos: `pueblo` (plaza, torre con reloj, estatua, casas) y `sala`. Las paredes interiores ahora miden 12 de alto.
- Planos nuevos: `hombro`, `pies` y `espalda`. Subtítulos: `*palabra*` sale en amarillo.
- Episodio demo: `episodios/pueblo_vidrio/` ("EN ESTE PUEBLO, SI NADIE TE SALUDA, TE VUELVES DE VIDRIO!!!"), 22 escenas, 80 s.

**Pendientes**
- Render lento para 80–120 s (estimado: más de 1 h a calidad 50). Ideas: menos muestras, 24 fps, renderizar tomas en paralelo.
- `espalda` mira hacia -Y: en interiores no hay pared atrás.
- Faltan escenarios de bloques: casa por fuera con jardín, tienda, hospital, salón de clases blanco.
- Falta animar la boca al hablar y hacer que los efectos aparezcan poco a poco (ahora la toma entera ya es de vidrio o de piedra).


## 2026-11-25: regla de sincronización con GitHub
- `CLAUDE.md` ahora exige `git pull` al empezar y commit + push al terminar cada cambio, para que todos los dispositivos estén al día.
- Repo remoto: https://github.com/johnemma2510-design/Videos4d (rama `main`).

## 2026-11-25: reparto, escenarios y preparación para GitHub
- Se reorganizó el render en módulos: `bl_util.py`, `personajes_bl.py`, `escenarios.py`, `poses.py` y `blender_render.py`.
- **Reparto** en `assets/personajes.json`: 17 personajes (13 humanos y 4 animales: perro, gato, pájaro, cerdo).
  Los humanos se arman con accesorios 3D (pelo, gorras, sombreros, ropa, bastón) y capas de cara (bigote, barba, lentes, pestañas…).
- **Escenarios**: de 3 se pasó a 10 (cocina, escuela, parque, ciudad, playa, espacio, bosque, además de los anteriores), todos con modo `noche`.
- El guion acepta varios personajes por escena (`extras`, `lugar`, `foco`) y un plano nuevo, `grupo`.
- `tools/catalogo.py` genera `docs/catalogo_personajes.png` y `docs/catalogo_escenarios.png`.
- Episodio de ejemplo con reparto: `episodios/demo_reparto/` (6 escenas, 22 s).
- Archivos para GitHub: README, `.gitignore`, `requirements.txt`, `tools/instalar.ps1`.

**Pendientes / ideas**
- Render lento (~1.3 s/cuadro a calidad 50). Ideas: bajar muestras EEVEE a 8, renderizar tomas en paralelo, usar la GPU.
- La voz edge-tts es gratis pero algo robótica; se puede probar ElevenLabs (necesita API key).
- Música de fondo: falta poner pistas libres de derechos en `assets/musica/`.
- Los sonidos son sintéticos; reemplazarlos por `.wav` reales libres de derechos.
- Faltan poses: sentarse, comer, dormir de pie, hablar (boca animada), y que los personajes caminen hacia un lugar.
- Faltan: miniaturas automáticas (estilo "DÍA 1 vs DÍA 100"), subida a YouTube y formato horizontal para videos largos (no se ha probado).
- En la toma "mareado" en primer plano la cabeza puede salirse un poco del cuadro.
- La visera de la `gorra` (niño) casi no se ve de frente.
- De noche, los interiores se ven algo grises; falta una luz cálida de lámpara.

## 2026-11-25: primera versión del pipeline
- Análisis de un canal de referencia (Shorts de stickman 3D): narración en primera persona, caras 2D sobre una cabeza 3D,
  cortes cada 2–4 s y subtítulos palabra por palabra. Se usó solo como referencia de estilo, sin copiar personajes.
- Se eligió **Blender 5.3 + Python** (todo por script) + **edge-tts** + **FFmpeg**.
- Sticky en 3D (cabeza blanca, bufanda azul), 12 expresiones, 10 sonidos sintéticos, 12 poses y 8 planos.
- Primer video: `episodios/prueba_cama/` ("¿Qué pasaría si no te levantas de la cama en 100 días?").

### 2026-12-15 — Ficha del CEO del Cap. 18
- Al ir a pegar la ficha del Cap. 18, ya estaba en el doc del CEO como **sección 42** (otra sesión la pegó; 40 = Episodio Largo #13, 41 = Short #10). No se duplicó. `docs/guiones/capitulo18.md` lo anota.
- Pendiente: Cap. 19 "El Almanaquero" sigue esperando aprobación.

### 2026-12-16 — Borrador del Cap. 19 (la bufanda de recuerdos)
- El dueño pidió un video "tal cual" uno de @en.este.pueblo (la primera palabra = superpoder). No se copia: se tomó la fórmula (regla, ejemplos rápidos, niño juzgado mal, emergencia, sacrificio secreto) con historia propia.
- Búsqueda en YouTube: descartadas la sombra (ya existe un Short con ese título exacto) y los colores (saturado). Elegida "tu bufanda se teje con tus recuerdos". Guion en `docs/guiones/capitulo19.md`.
- Pendiente: aprobación del guion; El Almanaquero pasa a Cap. 20.

### 2026-12-18 — Cap. 21 en la nube (si te chistan te duermes)
- Sesión en la nube (Claude Code): se reconstruyó `roblox-shorts/` desde la plantilla y se hizo el Cap. 21 de punta a punta.
- Referencias: Hush (@hush.shorts) + tendencia "todos… menos yo" + GELO + gancho del Relojero. Solo fórmula, historia propia.
- Sonidos nuevos (propios): `assets/sfx/chist.wav` (voz neural recortada) y `assets/sfx/trompeta_desafinada.wav` (numpy).
  Se evitaron los sonidos 🟡 de memes del Drive.
- Guion y ficha en `docs/guiones/capitulo21.md`.

### 2026-12-21 — Cap. 22 en la nube (si te ríes flotas)
- Pedido del dueño: 3 videos nuevos al día (largo 2D, Short 2D y Short 3D), distintos entre sí, con más calidad visual.
- Cap. 22 hecho sobre la base del Cap. 21 (mismo pueblo, Mía y Doña Ofelia), con utilería nueva en la escena: globos,
  cuerda del panadero, escalera de bomberos, pastel y crema, huellas en el techo y Sticky de niño para el recuerdo.
- Guion y ficha en `docs/guiones/capitulo22.md`.

### 2026-12-22 — Caps. 23 y 24 en la nube (3 palabras; el faro)
- Encargo del dueño para martes 22 y miércoles 23 (títulos, ganchos y giros dados por él).
- Cap. 23 sobre la calle del pueblo: letrero por puerta («HOY: N»), contador «PALABRAS: N» en el overlay, camión del pan hecho con cajas.
- Cap. 24 en el lago: faro nuevo (galería, foco, haces giratorios), bote de remos, niebla con `neblina` y luz `bruma`/`noche`.
- Guiones y fichas en `docs/guiones/capitulo23.md` y `capitulo24.md`.

### 2026-12-23 — Caps. 25 y 26 en la nube (todo se arregla; naces con 90)
- Encargo del dueño para jueves 24 y viernes 25 (títulos y ganchos dados por él; giro emocional).
- Cap. 25 en la calle: fachadas de Sticky y Toño, ventana con vidrio estrellado, maceta en 4 pedazos que se arma sola y versión pegada con grietas.
- Cap. 26 en el cuarto y la calle: cuna, pastel «89», silla de ruedas nueva, Sticky en tres edades y el papá en cuatro (viejo, niño, más pequeño, bebé).
- Guiones y fichas en `docs/guiones/capitulo25.md` y `capitulo26.md`. Ambos pasan por `tools/auditor.py --3d` antes de entregarse.

