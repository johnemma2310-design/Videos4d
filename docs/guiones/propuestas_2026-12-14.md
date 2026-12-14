# Propuestas de capítulos 17–19 (brief de viralidad del 2026-12-14)

**Estado: propuestas, pendientes de aprobación.** Son tres capítulos escritos con el brief "Sticky 3D, viralidad"
(regla cotidiana que se rompe escribiendo un comentario, monstruo con la cara del objeto, número en pantalla, giro
imposible, monstruo que le habla al espectador y corte seco). Ninguno está producido.

## Revisión de originalidad (YouTube con el navegador, 2026-12-14)
- **Idea 1 del brief, "Nunca le digas tu nombre" (La Costurera): descartada.** Ya es nuestro Cap. 12 (El Que Te Llama,
  abrigo con etiquetas de nombres, casi lo mismo que La Costurera), y "En este pueblo, nunca digas tu nombre" de otro
  canal tiene 864 K vistas. En su lugar va **"Nunca le digas qué día es hoy" (El Almanaquero)**: no hay ningún Short de
  "en este pueblo" con esa regla (solo un "No le digas qué día es" suelto) y engancha con diciembre.
- **"Nunca le digas tu edad":** "AQUÍ NADIE DICE SU EDAD!" tiene 12 M vistas, pero allí no hay monstruo ni pastel. Aquí el
  título habla de las velas y del Pastelero para no confundirse con ese video.
- **"Nunca le digas en qué piso vives":** no hay ningún "en este pueblo" con esa regla. "El piso 14 que no existe" es una
  leyenda conocida de ascensores, así que funciona como giro (el público la reconoce), pero el Ascensorista y la regla son nuestros.

## Choques con reglas anteriores (decidir antes de producir)
1. **Cameo:** el brief pide el texto "El comentario más creativo sale como personaje en el próximo capítulo". El dueño
   dijo el 2026-12-07 que en Sticky 3D no hay cameos. En el copy de abajo va marcado **[CAMEO]** para quitarlo o dejarlo.
2. **Cierre:** el brief pide que el monstruo le hable al espectador ("no escribas ___") antes del corte seco. La regla del
   2026-12-07 prohíbe un cierre hablado. Aquí la frase la dice el monstruo dentro de la historia, no es una despedida, y
   el video corta en seco después; queda así salvo que digas lo contrario.
3. **Gancho:** el brief prohíbe abrir con un título de texto grande. Desde el Cap. 11 abríamos con 4 palabras grandes
   ("NO TOQUES / EL AGUA"); en estos tres capítulos el primer cuadro es el monstruo grande, de día, sin texto.
4. **Duración:** 80–100 s (el Cap. 16 duró 122 s). `qa.json` de cada capítulo: `{"dur":[80,100]}`.
5. **El Cap. 16 (El Tapón, ya terminado) no cumple este brief:** la regla (tocar el agua) no se rompe en un comentario y
   abre con un título de texto. Sirve para publicar, pero no es el formato que pide el brief.

---

## Capítulo 17: EN ESTE PUEBLO, NUNCA LE DIGAS TU EDAD AL PASTELERO!!!

### 1. Regla y monstruo
- **Regla:** "En este pueblo, nunca le digas cuántos años tienes." Se rompe en un comentario escribiendo un número.
- **El Pastelero** (~40 studs): flaquísimo, cuello largo, brazos que le llegan a las rodillas, delantal blanco manchado de
  betún rojo y gorro de chef altísimo y torcido. **Su cara ES un pastel de cumpleaños redondo** visto de frente: el betún
  hace los ojos (dos huecos negros profundos) y una sonrisa de crema; en el susto la sonrisa se abre y los dientes son
  **velas afiladas** encendidas. En la frente lleva una fila de velas, **una por cada año que le dijeron**.
- Lo que cuenta: **las velas del pastel que deja en tu puerta**. Se encienden solas, una por minuto; cuando la última
  se enciende, él llega a "soplarlas" y con ellas se lleva tus cumpleaños (te vuelves bebé de golpe, cosa de miedo y de risa).
- Piezas para el motor de cine: `pastelero.js` (cuerpo, cara-pastel con dientes de vela, brazos largos con manga
  pastelera), `pastel(n)` con velas que se encienden una por una y número en el pastel, cocina de pastelería.

### 2. Guion segundo a segundo (≈ 92 s)
| Tiempo | Imagen | Voz / sonido |
|---|---|---|
| 0–2 s | **Portada:** El Pastelero enorme en la calle de día, el pastel-cara a 1/3 de la pantalla; Sticky en primer término, de espaldas a medias, mirándolo con miedo. Cámara empuja. | SFX `golpe` seco. Sticky: "En este pueblo, nunca le digas tu edad." (*edad* en amarillo) |
| 2–5 s | Primer plano: la sonrisa se abre en dientes de vela que se encienden todos a la vez. Corte rápido. | `boom_grave` + fuego. Sin voz. |
| 5–9 s | Fiesta en un jardín. Tomi (8 años, gorro de fiesta) sopla una vela de juguete. Una tía le pregunta. | Tía: "¿Y cuántos añitos tienes?" Tomi: "¡Ocho!" |
| 9–13 s | Silencio de golpe. Todos los invitados se quedan quietos. Del otro lado de la reja, un gorro de chef altísimo se asoma. | `silencio_incomodo`. Sticky: "Lo dijo en voz alta. Y alguien lo escuchó." |
| 13–17 s | Esa noche: en la puerta de Tomi hay un pastel con **8 velas apagadas** y su nombre escrito en betún. | Sticky: "A la mañana siguiente había un pastel en su puerta. Ocho velas." |
| 17–22 s | Inserto: la primera vela se enciende sola. Número en pantalla **1/8**. | `tictac` de base. Sticky: "Una se prendió sola." |
| 22–28 s | Tomi y Sticky esconden el pastel en el refri; las velas siguen prendiéndose adentro (luz por la rendija). **3/8**. | Sticky: "Lo metimos al refri. Siguieron prendiéndose." |
| 28–34 s | Calle: todos los vecinos con cubrebocas de tela, nadie habla. Un niño tapa la boca de otro. | Sticky: "Aquí nadie dice su edad. Ni en los cumpleaños. Las velas las cuentas con los dedos." |
| 34–40 s | Ventana de la cocina: la cara-pastel del Pastelero se asoma, la crema escurre por el vidrio. **5/8**. | `latido`. Sticky: "Cuando van la mitad… ya está afuera." |
| 40–46 s | Sticky intenta soplar las velas: se vuelven a prender, más altas. **6/8**. | Sticky: "Intenté apagarlas. No se puede. Solo él puede soplarlas." |
| 46–52 s | Montaje rápido (3 planos): Tomi bajo la cama; la mamá con el rodillo; el reloj del horno. **7/8**. | Sticky: "Siete." |
| 52–58 s | La puerta se abre sola. Brazo larguísimo con manga pastelera entra por el pasillo. | `puerta`. Sin voz, solo `latido`. |
| 58–66 s | El Pastelero agachado en la cocina, la cara-pastel junto al pastel. **8/8**: se enciende la última. | Pastelero (voz grave, lenta): "Feliz… cumpleaños." |
| 66–72 s | Sopla. Las 8 velas se apagan. Tomi se encoge: queda un bebé con su gorro de fiesta. | `whoosh` + `awww` (meme 1). Sticky: "Le sopló los ocho años de un jalón." |
| 72–80 s | El pueblo de día, vecinos tapándose la boca; Sticky con Tomi-bebé en brazos. Detalle de temporada: la vitrina de la pastelería con pasteles de Navidad. | Sticky: "Por eso aquí nadie dice su edad. Yo nunca la dije." |
| 80–81 s | **0.6 s de silencio total.** | — |
| 81–88 s | **Giro imposible:** Tomi tenía 8. Pero en el pastel aparecen **9 velas**. La novena se enciende sola. Número **9/8**. | Sticky (susurro): "Pero el pastel tenía nueve velas. Y la novena… no era de Tomi." |
| 88–94 s | Plano a cámara: El Pastelero de frente, se inclina hacia el lente, la novena vela entre los dedos. | Pastelero: "Y tú, que estás viendo esto… no escribas tu edad." |
| 94–95 s | Sonrisa con dientes de vela, corte EN SECO (mismo encuadre que la portada, para el bucle). | `golpe` seco. |

### 3. Narración completa
Sticky: En este pueblo, nunca le digas tu edad.
Tía: ¿Y cuántos añitos tienes?
Tomi: ¡Ocho!
Sticky: Lo dijo en voz alta. Y alguien lo escuchó.
Sticky: A la mañana siguiente había un pastel en su puerta. Ocho velas.
Sticky: Una se prendió sola.
Sticky: Lo metimos al refri. Siguieron prendiéndose.
Sticky: Aquí nadie dice su edad. Ni en los cumpleaños. Las velas las cuentas con los dedos.
Sticky: Cuando van la mitad… ya está afuera.
Sticky: Intenté apagarlas. No se puede. Solo él puede soplarlas.
Sticky: Siete.
Pastelero: Feliz… cumpleaños.
Sticky: Le sopló los ocho años de un jalón.
Sticky: Por eso aquí nadie dice su edad. Yo nunca la dije.
Sticky: Pero el pastel tenía nueve velas. Y la novena… no era de Tomi.
Pastelero: Y tú, que estás viendo esto… no escribas tu edad.

### 4. Primer fotograma / portada
Calle del pueblo de día, sol fuerte y cielo celeste. El Pastelero ocupa la mitad superior, inclinado hacia abajo con
la cara-pastel blanca y roja enorme y los ojos negros. Sticky (traje negro, bufanda azul, gafas) en el tercio inferior,
a la izquierda, mirándolo hacia arriba con cara de terror. Sin texto.

### 5. Copy
En este pueblo nadie dice su edad, y hay una buena razón 🎂👁️ ¿Qué le responderías tú al Pastelero?
**[CAMEO]** El comentario más creativo sale como personaje en el próximo capítulo 🕶️🧣
Etiqueta a quien siempre se quita años 🎂 #roblox #HistoriasAnimadas #sticky3d

### 6. Checklist
- [x] Regla cotidiana que se rompe escribiendo un comentario (un número).
- [x] Primer fotograma: monstruo grande, de día, con contraste, sin título.
- [x] Regla dicha completa antes del segundo 2.
- [x] Susto antes del segundo 6 (dientes de vela, 2–5 s).
- [x] Alguien rompe la regla antes del segundo 15 (Tomi, 5–9 s).
- [x] Número en pantalla que se sigue (velas 1/8 → 8/8).
- [x] Giro imposible (9 velas para 8 años).
- [x] El monstruo le dice al espectador "no escribas tu edad".
- [x] Termina en la escena de terror con corte seco.
- [x] Dura 80–100 s; ningún plano fijo de más de 4 s (cortes cada 3–5 s).
- [x] Audio libre de derechos: biblioteca local; "Feliz cumpleaños" solo hablado, **nunca cantado** (la canción no es libre en todos los países).

---

## Capítulo 18: EN ESTE PUEBLO, NUNCA LE DIGAS AL ASCENSORISTA EN QUÉ PISO VIVES!!!

### 1. Regla y monstruo
- **Regla:** "En este pueblo, nunca le digas en qué piso vives." Se rompe en un comentario escribiendo un número.
- **El Ascensorista** (~38 studs, encorvado para caber en los pasillos): uniforme de botones rojo con botones dorados,
  gorrito redondo, guantes blancos y brazos larguísimos que se pliegan **como la reja de acordeón** de un elevador viejo.
  **Su cara ES el indicador de pisos de latón**, un medio círculo con los números 1–13 alrededor y **una flecha-aguja
  que es su nariz y señala el piso**; dos ojos negros profundos arriba y una sonrisa de rejilla. En el susto la rejilla se
  abre en dientes de reja.
- Lo que cuenta: **la pantalla del elevador del edificio**, que baja de noche piso por piso hacia el tuyo aunque nadie la llame.
- Piezas: `ascensorista.js` (cara-indicador con aguja que gira a un número), `edificio13()` (torre de 13 pisos en la plaza,
  vestíbulo, pasillo con puertas numeradas), `elevador()` con pantalla de números y reja de acordeón.

### 2. Guion segundo a segundo (≈ 90 s)
| Tiempo | Imagen | Voz / sonido |
|---|---|---|
| 0–2 s | **Portada:** vestíbulo luminoso de día, puertas del elevador abiertas; El Ascensorista doblado dentro, la cara-indicador a 1/3 de pantalla; Sticky frente a él, encogido. | `ding` + `golpe`. Sticky: "En este pueblo, nunca le digas en qué piso vives." (*piso* en amarillo) |
| 2–5 s | Primer plano: la aguja gira loca, la rejilla se abre en dientes. | `boom_grave`. |
| 5–10 s | Lupe, vecina nueva con cajas de mudanza, entra al elevador y sonríe al botones. | Lupe: "Al siete, por favor." |
| 10–14 s | El botones sonríe. La aguja de su cara apunta al 7. Las puertas se cierran. | `campana`. Sticky: "Era nueva. Nadie le avisó." |
| 14–19 s | Esa noche. Pantalla del pasillo: **13**. Baja a **12**. | `tictac` base. Sticky: "A medianoche el elevador empezó a bajar solo." |
| 19–25 s | Lupe con la oreja en la puerta del 7; luz roja de la pantalla por la rendija: **11… 10**. | Sticky: "Va bajando piso por piso. Hasta el tuyo." |
| 25–31 s | Pasillo del 9: un vecino apaga la luz y tapa la mirilla. | Sticky: "Aquí nadie dice su piso. En las cartas ponemos 'el de la esquina'." |
| 31–37 s | Lupe corre a la escalera de emergencia: la puerta está tapiada con reja de acordeón. **9**. | `portazo`. Sticky: "Las escaleras no sirven. Son de él." |
| 37–43 s | Sticky (que vive en el 13) baja a buscarla; ve la pantalla desde arriba del cubo: **8**. | Sticky: "Yo bajé a buscarla." |
| 43–49 s | Puertas del 8 entreabiertas: un guante blanco larguísimo asoma y tantea la pared. | `latido`. Sin voz. |
| 49–55 s | Pantalla: **7**. `ding`. Las puertas del 7 se abren. Dentro, oscuro. | `ding`. Sticky: "Siete." |
| 55–62 s | El Ascensorista sale doblado, la aguja apuntando al 7; abraza la puerta de Lupe con los brazos de acordeón. | Ascensorista: "Su piso… señorita." |
| 62–70 s | Lupe aparece al día siguiente **dentro del indicador**: un número 7 nuevo con su cara pintada. El piso 7 ya no existe en los botones. | `revelacion`. Sticky: "Al día siguiente, el piso siete ya no estaba en los botones." |
| 70–80 s | Vestíbulo de día: vecinos suben todos por la escalera de afuera, nadie habla; corona de Navidad en la puerta del elevador. | Sticky: "Por eso aquí nadie dice su piso. Yo vivo en el último y nunca lo he dicho." |
| 80–81 s | **0.6 s de silencio total.** | — |
| 81–87 s | **Giro imposible:** la pantalla del elevador sube: 12… 13… **14**. El edificio tiene 13 pisos. | Sticky (susurro): "Anoche la pantalla marcó catorce. El edificio tiene trece." |
| 87–93 s | Plano a cámara: las puertas se abren hacia el lente; El Ascensorista doblado, la aguja girando hacia nosotros. | Ascensorista: "Y tú, que estás viendo esto… no escribas en qué piso vives." |
| 93–94 s | Rejilla-dientes, corte EN SECO (mismo encuadre que la portada). | `golpe` seco. |

### 3. Narración completa
Sticky: En este pueblo, nunca le digas en qué piso vives.
Lupe: Al siete, por favor.
Sticky: Era nueva. Nadie le avisó.
Sticky: A medianoche el elevador empezó a bajar solo.
Sticky: Va bajando piso por piso. Hasta el tuyo.
Sticky: Aquí nadie dice su piso. En las cartas ponemos "el de la esquina".
Sticky: Las escaleras no sirven. Son de él.
Sticky: Yo bajé a buscarla.
Sticky: Siete.
Ascensorista: Su piso… señorita.
Sticky: Al día siguiente, el piso siete ya no estaba en los botones.
Sticky: Por eso aquí nadie dice su piso. Yo vivo en el último y nunca lo he dicho.
Sticky: Anoche la pantalla marcó catorce. El edificio tiene trece.
Ascensorista: Y tú, que estás viendo esto… no escribas en qué piso vives.

### 4. Primer fotograma / portada
Vestíbulo de mármol claro con luz de día por ventanales, puertas doradas del elevador abiertas. Dentro, El Ascensorista
rojo y dorado doblado bajo el techo, la cara-indicador de latón grande y brillante con la aguja en 13. Sticky de pie
frente a la puerta, de tres cuartos, retrocediendo con miedo. Sin texto.

### 5. Copy
En este pueblo nadie dice en qué piso vive, y hay una buena razón 🛗👁️ ¿Qué le responderías tú al Ascensorista?
**[CAMEO]** El comentario más creativo sale como personaje en el próximo capítulo 🕶️🧣
Etiqueta a tu vecino 🏢 #roblox #HistoriasAnimadas #sticky3d

### 6. Checklist
- [x] Regla cotidiana que se rompe escribiendo un comentario (un número de piso).
- [x] Primer fotograma: monstruo grande, con luz de día y contraste, sin título.
- [x] Regla dicha completa antes del segundo 2.
- [x] Susto antes del segundo 6.
- [x] Alguien rompe la regla antes del segundo 15 (Lupe, 5–10 s).
- [x] Número en pantalla que se sigue (13 → 7).
- [x] Giro imposible (piso 14 en un edificio de 13).
- [x] El monstruo le dice al espectador "no escribas en qué piso vives".
- [x] Termina en la escena de terror con corte seco.
- [x] Dura 80–100 s; cortes cada 3–6 s (el de 55–62 s lleva movimiento de cámara continuo).
- [x] Audio libre de derechos (biblioteca local; el `ding` del elevador ya está en `assets/sfx`).

---

## Capítulo 19: EN ESTE PUEBLO, NUNCA LE DIGAS AL ALMANAQUERO QUÉ DÍA ES HOY!!!
(reemplaza a "Nunca le digas tu nombre", que ya hicimos en el Cap. 12)

### 1. Regla y monstruo
- **Regla:** "En este pueblo, nunca le digas qué día es hoy." Se rompe en un comentario escribiendo un día o una fecha.
- **El Almanaquero** (~42 studs): vendedor de calendarios altísimo y delgado, abrigo verde oscuro largo hasta el suelo,
  bolsillos llenos de almanaques viejos, cuello de acordeón de papel, dedos como lápices. **Su cara ES un calendario de
  hojas que se arrancan**, con el número del día enorme en rojo; los ojos son dos agujeros negros del anillo de alambre y
  la boca es la línea perforada. En el susto la hoja se rasga y debajo hay dientes de papel.
- Lo que cuenta: **el número de su cara**. Cuando le dices el día, se arranca una hoja cada noche y avanza hacia
  **Navidad**; si llega al 25 antes de que tú lo veas, te arranca a ti del calendario (te quedas pegado como dibujo en una
  hoja vieja). Engancha con diciembre.
- Piezas: `almanaquero.js` (cara-calendario con número que cambia, hojas que caen, `arranca()`), `hoja(persona)` (personaje
  vuelto dibujo en una hoja), calle navideña (reciclar `calle.js` + guirnaldas del Cap. 14).

### 2. Guion segundo a segundo (≈ 90 s)
| Tiempo | Imagen | Voz / sonido |
|---|---|---|
| 0–2 s | **Portada:** plaza nevada de día con sol; El Almanaquero enorme, la cara-calendario roja con el **14**; Sticky abajo, de lado, mirándolo con miedo. | `papel` + `golpe`. Sticky: "En este pueblo, nunca le digas qué día es hoy." (*día* en amarillo) |
| 2–5 s | Primer plano: la hoja del 14 se rasga en dos y debajo hay dientes de papel. | `boom_grave` + `papel`. |
| 5–10 s | Mercado navideño. Don Beto, el del puesto de buñuelos, contesta al cliente alto que le pregunta la fecha. | Almanaquero (en off, amable): "¿Qué día es hoy, joven?" Beto: "Lunes catorce, patrón." |
| 10–14 s | El cliente se va. La cara del calendario arranca una hoja: **15**. | `papel`. Sticky: "Y así, Don Beto ya le había regalado su día." |
| 14–20 s | Esa noche: casa de Beto. Por la ventana se ve la cara-calendario pasando hoja: **16**. | `tictac` base. Sticky: "Cada noche arranca una hoja. Va contando hacia Navidad." |
| 20–26 s | Beto tapa todos sus calendarios con trapos; uno se ve en el refri: **17**. | Sticky: "Tapó todos los calendarios de su casa. No sirve." |
| 26–32 s | Calle: vecinos sin relojes ni calendarios; un niño cuenta los días con palitos y su mamá le tapa la boca. | Sticky: "Aquí nadie dice la fecha. Ni el cartero. Los cumpleaños se adivinan." |
| 32–38 s | Hojas de calendario caen como nieve por la calle: **19, 20**. | Sticky: "Las hojas que arranca caen como nieve." |
| 38–44 s | Sticky y Beto en el puesto: Beto se ve más pálido, como dibujado a lápiz. **21**. | Sticky: "Y Beto se iba poniendo… de papel." |
| 44–50 s | Montaje rápido: nochebuena preparada, ponche, la cara asomando detrás del árbol del pueblo. **23… 24**. | `latido`. Sticky: "Veinticuatro." |
| 50–57 s | Medianoche: la cara se arranca la última hoja. **25**. El brazo de lápices se estira hasta la ventana de Beto. | `campana` lejana. Almanaquero: "Feliz… Navidad." |
| 57–64 s | Beto se dobla como papel y queda dibujado en la hoja del 25, que el Almanaquero guarda en el bolsillo. | `papel` + `whoosh`. Sticky: "Se lo llevó en la hoja del veinticinco." |
| 64–74 s | Día siguiente: puesto vacío, buñuelos fríos. Vecinos juntando las hojas caídas y quemándolas en un bote. | Sticky: "Por eso aquí nadie dice qué día es. Yo tampoco. Nunca." |
| 74–80 s | Sticky en su cuarto, revisa su calendario tapado. Lo destapa. | Sticky: "Hasta anoche." |
| 80–81 s | **0.6 s de silencio total.** | — |
| 81–87 s | **Giro imposible:** la cara del Almanaquero en la ventana de Sticky arranca la hoja del 31 y aparece **32 de diciembre**. | Sticky (susurro): "Su cara marcaba treinta y dos de diciembre. Ese día no existe." |
| 87–93 s | Plano a cámara: la cara-calendario se acerca al lente, la hoja del 32 tiembla. | Almanaquero: "Y tú, que estás viendo esto… no escribas qué día es hoy." |
| 93–94 s | Dientes de papel, corte EN SECO (mismo encuadre que la portada). | `golpe` seco. |

### 3. Narración completa
Sticky: En este pueblo, nunca le digas qué día es hoy.
Almanaquero: ¿Qué día es hoy, joven?
Beto: Lunes catorce, patrón.
Sticky: Y así, Don Beto ya le había regalado su día.
Sticky: Cada noche arranca una hoja. Va contando hacia Navidad.
Sticky: Tapó todos los calendarios de su casa. No sirve.
Sticky: Aquí nadie dice la fecha. Ni el cartero. Los cumpleaños se adivinan.
Sticky: Las hojas que arranca caen como nieve.
Sticky: Y Beto se iba poniendo… de papel.
Sticky: Veinticuatro.
Almanaquero: Feliz… Navidad.
Sticky: Se lo llevó en la hoja del veinticinco.
Sticky: Por eso aquí nadie dice qué día es. Yo tampoco. Nunca.
Sticky: Hasta anoche.
Sticky: Su cara marcaba treinta y dos de diciembre. Ese día no existe.
Almanaquero: Y tú, que estás viendo esto… no escribas qué día es hoy.

### 4. Primer fotograma / portada
Plaza del pueblo con nieve y sol de mediodía, cielo azul. El Almanaquero llena la mitad superior, con la cara-calendario
blanca y un **14** rojo enorme y ojos negros; hojas de calendario cayendo. Sticky en el tercio inferior, de perfil,
mirándolo hacia arriba con miedo. Sin texto.

### 5. Copy
En este pueblo nadie dice qué día es hoy, y hay una buena razón 📅👁️ ¿Qué le responderías tú al Almanaquero?
**[CAMEO]** El comentario más creativo sale como personaje en el próximo capítulo 🕶️🧣
Etiqueta a quien siempre pregunta qué día es 📅 #roblox #HistoriasAnimadas #sticky3d

### 6. Checklist
- [x] Regla cotidiana que se rompe escribiendo un comentario (un día o una fecha).
- [x] Primer fotograma: monstruo grande, de día, con contraste, sin título.
- [x] Regla dicha completa antes del segundo 2.
- [x] Susto antes del segundo 6.
- [x] Alguien rompe la regla antes del segundo 15 (Beto, 5–10 s).
- [x] Número en pantalla que se sigue (14 → 25).
- [x] Giro imposible (32 de diciembre).
- [x] El monstruo le dice al espectador "no escribas qué día es hoy".
- [x] Termina en la escena de terror con corte seco.
- [x] Dura 80–100 s; ningún plano fijo de más de 4 s.
- [x] Audio libre de derechos (biblioteca local; "Feliz Navidad" solo hablado, sin villancicos).

---

## Orden sugerido
1. **Cap. 17 El Pastelero** (edad): es el número que más gente escribe y el monstruo se lee mejor en miniatura.
2. **Cap. 19 El Almanaquero** (qué día es): conviene publicarlo antes de Navidad.
3. **Cap. 18 El Ascensorista** (piso): necesita un edificio nuevo de 13 pisos; es el que más tarda en producirse.
