# Capítulo 12 — NUNCA DIGAS TU NOMBRE DESPUÉS DE LAS 9!!! (terror urbano)

**Estado: aprobado y producido (2026-12-07), QA PASS, 111 s.** Tomas en `roblox-shorts/scenes/cap12.js`. Guion y monstruo originales de Claude, a partir de la opción B de la orden
del CEO (auditoría del 7 de diciembre de 2026). Narra Sticky en primera persona. Vertical 9:16, **1:40 a 1:50**, motor de
cine (`roblox-shorts/cine/`), como los Capítulos 10 y 11.

## Por qué esta opción
- **La B tiene el monstruo más grande y visual.** Un abrigo cubierto de etiquetas con nombres se entiende en un cuadro, sin
  explicación, y crece con la historia: cada nombre robado es una etiqueta más.
- **La pregunta-juego es la más fácil de responder: "¿Tu apodo?".** Contestar cuesta 2 segundos, como la hora en "El Relojero".
  Además protege a los niños: se pide el apodo y **nunca el nombre real**, y eso mismo es la regla del pueblo.
- **Las otras dos opciones.** La A ("Nunca contestes al tercer toque") es una puerta y una voz, con poco monstruo en cámara y
  muy parecida a la ventana del Capítulo 11. La C ("el espejo") es un tema muy usado y pide reflejos que el motor no hace bien.
- **Misma fórmula que "El Relojero", historia nueva.** Regla cotidiana + entidad con un comportamiento claro (llama con voces
  conocidas y cose nombres a su abrigo) + personaje cercano (Luna, la amiga de la escuela) + escalada + giro + corte seco.
- **Pendiente:** no se pudo revisar en YouTube que la idea no exista ya en canales grandes (vidIQ sin créditos). Hay que
  revisarlo antes de producir.

## El monstruo: El Que Te Llama
Alto como un poste de luz, flaco y encorvado, con un **abrigo largo que arrastra**, cubierto de cientos de **etiquetas de
"Hola, me llamo…"** cosidas con hilo rojo: cada una es un nombre robado. No tiene cara: tiene un **cuello de tela con muchas
bocas cosidas**, y cada boca habla con una voz distinta (la mamá de Luna, la abuela, un niño). Sus dedos son agujas largas.
Cuando escucha un nombre, la etiqueta se escribe sola y él la cose a su abrigo. Al dueño del nombre se le borra de todas
partes: del cuaderno, de la mochila, del buzón… y de su propia memoria.

**Sin sangre ni muertes:** nadie desaparece, solo pierde el nombre por un rato, y al final todos lo recuperan.

## Reglas de producción (orden del CEO, 2026-12-07)
1. **Gancho en el segundo 0:** SFX seco (`corte_seco` + `campana`), la cámara avanza de golpe hacia el abrigo, texto grande
   "NO DIGAS TU NOMBRE" y la regla dicha sin silencio previo.
2. **Corte seco:** el video termina en la última frase del monstruo. Antes de ella, 0.8 s de silencio total (sin música).
   **Sin despedida ni llamada a la acción hablada.**
3. **Pregunta-juego** solo en el copy y el comentario fijado: **"¿Tu apodo?"**.
4. **Cameo (cancelado el 2026-12-07: Sticky 3D va sin cameos por ahora; el sereno queda como personaje normal):** el sereno del pueblo, `[CAMEO GANADOR DE EL RELOJERO]`. En el guion es una línea y una toma; se le pone el
   nombre o apodo y el accesorio del comentario que elija el CEO en Facebook.
5. **Música:** la biblioteca propia libre de derechos (`assets/musica/`: `misterio_suspenso`, `tension`, `piano_emotivo`),
   24 dB bajo la voz. Nada de música comercial. Si el CEO prefiere una pista de la Biblioteca de Audio de YouTube (p. ej.
   Noir Et Blanc Vie) o de StreamBeats, se baja con su permiso y se guarda en la biblioteca con su licencia.

## Guion (listo para ElevenLabs)
Voz: narrador masculino joven latinoamericano, Stability 35–45 %. Las acotaciones van entre corchetes y **no se leen**.
`...` = pausa corta y `—` = corte brusco. Mientras sigamos con la voz gratis, se usa `es-MX-JorgeNeural` y las pausas
salen de la columna "pausa".

| # | Quién | Acotación | Línea | Pausa |
|---|---|---|---|---|
| 1 | Sticky | [tenso, rápido, de golpe] | En este pueblo, después de las nueve... nunca digas tu nombre. | 0.4 |
| 2 | Sticky | [bajando la voz] | Porque hay algo en la calle que colecciona nombres. | 0.3 |
| 3 | Sticky | [susurro] | Le dicen El Que Te Llama. | 0.5 |
| 4 | Sticky | [lento] | Su abrigo está lleno de etiquetas... y cada etiqueta es el nombre de alguien. | 0.4 |
| 5 | Sticky | [tensión] | Si dices el tuyo, lo escucha. Y lo cose a su abrigo. | 0.4 |
| 6 | Sticky | [frío] | Y desde ese momento, nadie recuerda cómo te llamas. Ni tú. | 0.7 |
| 7 | Sticky | [cómico, más ligero] | Por eso, de noche, aquí todos usan apodos. El panadero es Bigote. La maestra es Tiza. | 0.3 |
| 8 | Sticky | [cómico] | Hasta los bebés: el de la casa azul se llama Bolita. | 0.4 |
| 9 | Sticky | [orgulloso] | Y a las nueve, el sereno pasa gritando: | 0.15 |
| 10 | El sereno `[CAMEO GANADOR DE EL RELOJERO]` | [grito de pregonero] | ¡Apodos, apodos! ¡Ya son las nueve! | 0.5 |
| 11 | Sticky | [cálido] | Esa noche, mi amiga Luna se quedó a dormir en mi casa. | 0.3 |
| 12 | Sticky | [despreocupado] | Faltaba un minuto para las nueve. Le dije: buenas noches, Luna. | 0.3 |
| 13 | Sticky | [se le corta la voz] | Y el reloj de la plaza... ya había sonado. | 0.9 |
| 14 | Sticky | [susurro] | Alguien tocó la ventana. | 0.6 |
| 15 | El Que Te Llama (voz de la mamá de Luna) | [dulce, demasiado dulce] | Hija... ábreme. ¿Cómo te llamas? | 0.5 |
| 16 | Sticky | [rápido, nervioso] | Le tapé la boca a Luna y grité el primer apodo que se me ocurrió: | 0.15 |
| 17 | Sticky (en escena) | [grito] | ¡Se llama Pecas! | 0.6 |
| 18 | Sticky | [tensión] | La voz se calló. Pero en el vidrio, una aguja escribió algo. | 0.4 |
| 19 | Sticky | [miedo] | Una ele. Una u. Una ene... | 0.6 |
| 20 | Sticky | [quebrado] | Ya la tenía. Por lo que yo dije antes de las nueve. | 0.6 |
| 21 | Sticky | [lento, inquietante] | A la mañana siguiente, su nombre no estaba en su cuaderno. Ni en su mochila. | 0.4 |
| 22 | Luna | [confundida, suave] | Sticky... ¿cómo me llamo? | 0.9 |
| 23 | Sticky | [decidido] | Esa noche salí a la calle. Y a las nueve en punto, rompí la regla. | 0.4 |
| 24 | Sticky (en escena) | [fuerte] | ¡Me llaman Sticky! ¡Ven por mí! | 0.7 |
| 25 | Sticky | [susurro, muy cerca] | Llegó en silencio. Sus agujas me tocaron la bufanda. | 0.4 |
| 26 | Sticky | [descubrimiento] | Y entonces vi su abrigo de cerca. Cientos de nombres... y una etiqueta en blanco, justo en el pecho. | 0.5 |
| 27 | Sticky | [emotivo] | Era la suya. No se acordaba de su propio nombre. Por eso los juntaba todos: buscaba el suyo. | 0.6 |
| 28 | Sticky (en escena) | [suave, amable] | No necesitas un nombre. Necesitas que alguien te llame. | 0.4 |
| 29 | Sticky (en escena) | [sonriendo] | Desde hoy te digo... Abrigo. | 0.8 |
| 30 | Sticky | [cálido] | Las etiquetas se soltaron y volaron a sus casas, como pájaros de papel. | 0.4 |
| 31 | Luna (en escena) | [feliz] | ¡Me llamo Luna! | 0.5 |
| 32 | Sticky | [cálido] | Ahora, a las nueve, todo el pueblo lo saluda: buenas noches, Abrigo. Y él saluda con la aguja. | 0.6 |
| 33 | Sticky | [cambio a misterio] | Pero anoche vi una etiqueta nueva en su abrigo. | 0.4 |
| 34 | Sticky | [susurro] | Seguía en blanco. Y me miró a mí... y luego, hacia aquí. | 0.9 |
| — | — | [silencio total 0.8 s, sin música] | — | — |
| 35 | El Que Te Llama (muchas voces a la vez) | [susurro grave, mirando a cámara] | ¿Y tú... cómo te llamas? | corte seco |

**Duración estimada:** unas 300 palabras a ~3 palabras por segundo, más las pausas, dan 1:40–1:50.

## Para producirlo (motor de cine)
- **Lugares:** la calle del pueblo de noche (`calle.js`), el cuarto de Sticky con ventana (`interiores.js`), la escuela
  (cuaderno y mochila de Luna) y la plaza con el reloj, que suena a las nueve (`campana`).
- **Piezas nuevas:** `llamador.js` (El Que Te Llama: abrigo con etiquetas que se escriben solas, cuello con bocas cosidas
  y dedos de aguja), etiquetas de papel que vuelan como pájaros (para reciclar en otros videos), una aguja que escribe en el
  vidrio, y el letrero del nombre que se borra en el cuaderno y la mochila.
- **Reparto:** Sticky (calvo, gafas, bufanda azul, esmoquin), Luna (gorro amarillo, como en el Capítulo 7), el sereno
  (cameo, con farol y silbato), el panadero "Bigote", la maestra "Tiza" y la mamá de Bolita con el bebé.
- **SFX reales:** `corte_seco` y `campana` (gancho y las nueve), `reloj_tictac`, `latido`, `tiza` (la aguja en el vidrio),
  `papel` (las etiquetas), `viento`, `revelacion` (la etiqueta en blanco), `pasos`. Memes: ninguno.
- **Voces:** el monstruo con `es-ES-AlvaroNeural` grave (como El Resfriado), más una segunda voz encima para las "muchas
  bocas"; Luna con `es-CO-SalomeNeural` aguda; el sereno con `es-CO-GonzaloNeural`.
- **Final:** primer plano del abrigo que gira hacia la cámara. La boca del centro habla, la etiqueta en blanco ocupa el
  cuadro y el video corta en seco al terminar "¿cómo te llamas?".
