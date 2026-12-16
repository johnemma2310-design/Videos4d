# Guía de dirección de Sticky 3D (nuestra)

Esta guía manda sobre la guía de la skill (`roblox-shorts/DIRECTING.md`). El motor gráfico es el mismo; la forma de
dirigir es nuestra. Ejemplo completo: `roblox-shorts-personajes/hacer_cap3.py` (Capítulo 3, versión 3).

## 1. Sticky narra, pero en pantalla HACE lo que cuenta
- La voz es narración en primera persona; en pantalla **nadie mueve la boca** (`"talk": ""` en cada toma).
- Cada toma de un personaje lleva una **acción** (`"act"`) o una **caminata** (`"move"`). Nunca alguien parado sin hacer
  nada mientras suena la voz: en modo dirigido el motor no agrega gestos solo.
- Verbo del guion = acción en cámara: "miré el reloj" → `st_mira_reloj`; "revisé mis bolsillos" → `st_bolsillos` +
  bucle `st_rebuscar`; "golpeé la pared" → `st_golpe_lado` + `st_tocar`; "miré debajo de la cama" → `st_bajo_cama`;
  "lo deslicé" → secuencia `st_deslizar`; "me entregó" → `give` con `reach` hacia el otro y `st_recibir` del que recibe;
  "me advirtió" → `point_accuse` + bucle `shake`; miedo → `st_retroceder` + `st_temblar`; leer → `st_leer` + `st_leer_cabeza`.
- Los gestos propios van con prefijo `st_` en `"gestures"`, `"loops"` y `"sequences"` del story.json (quedan en la
  biblioteca del motor para los próximos capítulos).
- Los secundarios también actúan (brazos cruzados esperando, señalan, miran al otro con `"look"`).
- Llegar a un lugar = caminar hasta ahí (`move`), y la cámara lo acompaña.

## 2. Cámara abierta y calmada (que se vea el ambiente)
- `"taste": {"camera": {"shake": 0, "push": 0.2, "lens": 0.82}, "pace": {"shot": 2.4, "gap": 1.0, "hold": 2.5}}`:
  lente más abierto, sin temblor ni inclinación, empuje lento y suave, planos de ~2 s.
- Planos `wide` para ubicar y `medium` para el detalle (reloj, objeto en la mano). Nunca `low`. (`face` sí, ver §2b.)
- Para que el planificador no rechace: no más de 2 `wide` seguidos ni 4 `medium` seguidos (alternar).
- Objetos clave en **inserto** (`"subject": "<cosa>"`, `"who": []`), con el personaje cerca haciendo la acción.
- Personaje mirando una pared: no pedir cámara de frente (se mete en la pared); usar el inserto de la pared o un plano
  general desde atrás.
- Dos personajes en un mostrador o mesa: lado a lado mirando a cámara, no frente a frente (uno queda de espaldas).
- Un contador en pantalla que acompaña toda la historia (el reloj de la esquina en el Capítulo 3).

## 2b. Look más parecido a Gelo (desde el Capítulo 8, reemplaza lo de "nunca `face`")
- `"taste": {"camera": {"shake": 0, "push": 0.25, "lens": 1.0}, "look": {"saturation": 1.12, "contrast": 1.03}, ...}`:
  lente un poco más cerrado (caras más grandes, fondo comprimido) y colores más vivos. La saturación va en `taste.look`
  (en `taste.camera` el planificador la rechaza).
- ~35-40 % de las tomas en `face` (primer plano) para las reacciones: el motor desenfoca solo el fondo cuando la cámara
  está a menos de 17 studs de la cara (`direct.js`, `FK_SOFTBG`). Alternar `face` → `medium`/`wide`, nunca tres `face` seguidos.
- La llegada a cada lugar sigue empezando en `wide`. Pantalla negra (`black card`) en los saltos de tiempo.

## 3. Ritmo con suspenso
- Partir el guion en tramos y poner `"pause"` (0.35–1.4 s) antes de cada giro; 75–95 s si la historia lo pide.
- `"genre": "horror"` para historias de misterio; `"take": false` en cada línea (sin plano secuencia automático).

## 3b. Diálogos (desde el Capítulo 4)
- Cada frase dicha por un personaje es su propia línea con `"voice"` (y `"pitch"` si hace falta) y `"talk": "<nombre>"`
  en los planos donde se le ve hablar. La narración sigue sin boca.
- Palabras de corte (`"on"`) sin tilde ni ñ; con ~1 s entre cortes. Exteriores: gente a ≤ 8 studs del centro y sin
  autos estacionados entre la cámara y ellos (parque o `"view": "road"`).

## 3c. Movimiento sin "epilepsia" (desde el Capítulo 6 v2)
- Ningún bucle (`loops`) por encima de ~2 Hz: a 30 cuadros por segundo, 4-9 Hz se ve como un parpadeo "bugueado".
  Usar los suaves: `st_miedo_suave` (2 Hz), `st_emocion` (1.2 Hz), `st_no_lento` (1.3 Hz), `st_tocar_lento` (1.8 Hz).
  No usar más `st_temblar` (9 Hz), `st_sudar` (6 Hz), `st_rebuscar` (5 Hz), `st_temblor_viejo` (4 Hz) ni el `jitter` del kit.
- Caminatas en plano general: que caminen **hacia la cámara** (`"facing": "camera"` en el `move`) con cámara `front`; si
  se alejan, la cámara les da la vuelta para seguirlos y parecen girar.
- Un número o letrero sobre la cabeza de alguien lleva `"owner"` (parche 14) y cada persona usa siempre su propia copia
  de la pieza (`head number`, `head number b`…).

- **Sentarse solo donde hay asiento** (sofá, cama, `hbed`). `"pose": "sit"` en una coordenada de exterior hace aparecer
  una silla que se queda en esa marca todo el lugar, y quien pase después por ahí la atraviesa (Cap. 7).
- **Gorros sobre pelo:** `beanie`/`slouchy` encima de pelo largo lo atraviesan. Quien lleva gorro va con
  `"hair": {"style": "none"}`; si se lo quitan, es otro actor con la misma `"face"` fijada y su pelo.

## 3d. Efectos continuos (desde el Capítulo 8 v2)
- La mezcla nivela cada efecto por su pico: un sonido continuo (sirena, alarma, zumbido) suena tan fuerte como la voz.
  Usarlos cortos (≤ 1.5 s) y con `"sfx_gain": -12` en la toma (parche 16).

## 3e. Lecciones del Capítulo 9
- Si el `does` de una toma no dice "standing" (o "waits", "stares"), el planificador pone a pasear al personaje y su gesto no se
  ve. `hacer_cap9.py` lo agrega solo en `S()`. El parche 20 quita además la entrada caminando automática.
- **Gigantes** (`look.scale` hasta 2.2, parche 17): con gorro `beanie`, no `slouchy` (tapa los ojos), y sin agacharse en primer plano.
  La plaza de noche ya no tiene banderines (parche 19), que los tapaban.
- **Varias copias de un objeto:** dos `street lamp` en la misma toma se quedan en una sola en las siguientes. Usar `street lamp b`, `c`…
- **Noche:** un farol **delante** del personaje (y ≈ +5, power 45–70), o la cara queda negra.
- Tres personas en un plano vertical: la del medio atrás y las otras dos adelante a ±3.4.
- Bostezo = cara `"ClosedEyes+oh"` + `st_bostezo`; ojeras = `"Tired+neutral"` (pares "Ojos+boca", parche 18).

## 4. Lo que no cambia
Reglas de CLAUDE.md: Sticky calvo, precisión 1:1, cero onomatopeyas en la voz, SFX reales de `assets/`, mezcla a
-14 LUFS, cierre fijo con `???` y contador, salida en `Videos para subir`.

## 5. Motor de cine (Capítulo 10)
- **Formato vertical con un monstruo enorme:** la cara gigante arriba y la de Sticky abajo, nunca una al lado de la otra (no caben).
  Subtítulo al 69 %: la cara de Sticky va más arriba de esa altura.
- Ritmo de la referencia: ~2 s por toma, alternando vista aérea → contrapicado → lateral → dos caras → primerísimo plano.
- La cámara va dentro de la calle (|x| ≤ 11); más afuera se mete en los árboles.
- Luz de la cara de noche: `S.frente = [x, y, z, 9]`. Con 60 se quema.
- Terror = calma: el monstruo se mueve despacio, a plena luz del día, y la gente finge una sonrisa (`cara(c, 'falsa')`).
- Las caras del kit se ven raras con las gafas de Sticky; usar siempre `cine/caras.js`.
- **Continuidad:** antes de escribir un personaje, búscalo en `docs/CATALOGO_ASSETS.md`. Luna es la amiga de la escuela (Capítulo 7, gorro amarillo).
- Dos muñecos juntos: al menos 3.2 studs entre centros, o los brazos se cruzan. Para que quepan, la cámara a 13 studs o más (fov 38).
- Escena de lado con el monstruo: cámara a 16 studs o más y el personaje girado a 120°, para que no se vea solo la nuca.
- Reloj de la muñeca (`muneca()`): cámara a 10 studs con fov 32; más cerca parece un despertador.
- Extras del terror: `someone()` sin gorros ni disfraces y con piel natural (`humano()` en `scenes/cap10.js`).
- **Brazos de los Classic (corregido en el Capítulo 12, probado con fotos):** `pose({ armL: [adelante, lado] })`. El segundo
  valor **positivo abre** el brazo hacia afuera y el **negativo lo cierra** hacia el centro (en el Cap. 11 se anotó al revés).
  Manos a la boca o a las mejillas: `[150, -50]` en los dos brazos (`tapaBoca()` en `scenes/cap12.js`); sirve también para gritar.
- **Cuarto de noche con dos personajes:** la cámara alta y de frente (`[X - 3.2, 7.6, 10.4]` mirando a la cama) y Sticky de
  perfil junto a la cama; si la cámara queda detrás de Sticky, su cabeza tapa todo. Para gritar hacia la ventana, la cámara va
  junto a la ventana mirando hacia adentro.
- **El Que Te Llama (Cap. 12):** con el monstruo agachado sobre Sticky, la cámara de lado y un poco por delante (x ±11, z 3),
  nunca detrás de Sticky. Las etiquetas que vuelan crecen ×1.9 para que se lean como pájaros en el plano abierto.
- Niebla (`neblina()`) y ráfagas (`rafaga()`) son sprites: si quedan entre la cámara y los personajes, los dejan blancos.
  La niebla va detrás de los personajes, y la ráfaga sale desde atrás (≥ 14 studs) con un alcance que no llegue a la cámara.
- Nariz o luz que brilla en un primer plano: el halo a escala ≤ 5, o quema la cara.
- Gris de "foto vieja" (`gris.js`): sube de los pies a la cabeza con un borde que brilla. Una toma por parte del cuerpo
  (pantuflas → delantal → sonrisa) cuenta muy bien la transformación.

- **El Tragón (Cap. 13), monstruos gigantes:** las piezas de la cara deben quedar POR FUERA del cuerpo (la boca iba
  dentro del lomo y no se veía). Revisa en una foto de frente que boca, nariz y ojos no se tapen entre sí.
  Para que se vea "más grande que la torre", ponlo al lado de la torre, no detrás, y la cámara baja y cerca (z -40).
  En el plano final, aléjate (≈ 60 studs) para que entren los ojos y la boca que habla.
- Cámara en un barrio con casas a los dos lados: confirma que no quede dentro de una casa (se ve todo azul o una pared gris).
- Rodar por el suelo: girar en `rotation.z` y compensar la posición (`x -= h·sen a`, `y = h - h·cos a`, con h = media altura);
  si se gira desde los pies, el muñeco se hunde en el piso.
- Ver "por la ventana": un marco 2D en `overlay` es más fácil que un marco 3D frente a la cámara.

- **El Enredo (Cap. 14), luces y foquitos:** con *bloom*, un foquito de 0.3 studs ya se ve como globo en un primer plano.
  Tamaños que sí funcionan: tiras de la calle 0.13, casas 0.15, rollo en la mano 0.075, cuerpo del monstruo 0.34; brillo
  máximo ×1.5. Los ojos grandes del monstruo, ×1.25 como máximo, o queman el cuadro.
- Un objeto de `T` no se puede crear al cargar el módulo (`new T.Vector3` arriba del archivo): `T` todavía no existe hasta `setThree`.
- Personajes en un porche de `casa()`: los postes están en x = −0.9 y ±(W/2 − 0.4), z = +8.8 de la casa; si el personaje
  queda detrás de un poste, la cámara ve un palo blanco en medio de la cara.
- Monstruo que "se agacha hasta ti": `agacha` 80 + `baja` 18 y cámara de lado y lejos (≈ 30 studs), con las manos
  apoyadas lejos del protagonista; si no, el brazo o el enchufe tapan a Sticky.
- Un muñeco "cargado" a 50 studs del suelo: ponlo sobre la línea cámara → objetivo a unos 20 studs de la cámara; más cerca, solo se ve su nuca.
- **La Bailarina (Cap. 15), porcelana y luces:** lo blanco brillante (porcelana, tutú, espejo) se quema con *bloom*: luz
  de la tapa ≤ 70 y 17 studs arriba del escenario, luz de cara (`S.frente`) ≤ 0.5 junto a una cajita y ≤ 2.5 con la
  bailarina en la ventana; espejo de la cajita con brillo 0.1. Primeros planos de una cajita: cámara a ≥ 2.5 studs
  (fov 38), o solo se ve una pierna y un disco blanco.
- La tapa del monstruo-caja se abre hacia atrás y la bailarina y los pedestales van ENCIMA de la tapa: con la tapa
  abierta, la bailarina solo se ve desde atrás o de lado (desde el frente queda oculta detrás de la tapa).
- Calcula posiciones antes de encuadrar: un `node` con `globalThis.document` falso importa la pieza y da `sitio(i)` y
  `cabeza()` (así salieron bien los planos de figuritas).
- Personaje de "cuerpo viejo" (`old`): la cabeza se inclina sola; para verle la cara, `head: [-16, 0, 0]` y cámara a la
  altura de los ojos. Un delantal va de −1.4 a 1.8 del grupo del cuerpo (más alto le tapa la boca).
- Cara pegada a una ventana: muévela fuera del parteluz (x + 1.2 del centro), si no la cruz del marco la parte en cuatro.
- Abrazo en grupo: que todos miren a la cámara (giro 60–80) con los papás detrás del niño; de frente a frente solo se ven espaldas.
- **El Tapón (Cap. 16), monstruo de 60 studs en el agua:** los planos abiertos necesitan la cámara a ≥ 60 studs (z ≥ 50);
  a 30 studs ya llena el cuadro. Ojo con los árboles de la orilla de `lago()`: ponte del lado izquierdo (x −26..−30) en
  planos amplios. Basura de 2 studs se pierde en un cuerpo de 38: escala ≥ 1.6 en `regar()`. El pelo tapa la cara si no
  se excluye la zona de la coladera; la luz verde de la coladera ≤ 22.
- Un guante gigante que agarra a alguien en el muelle: usa `guanteSuelto()` colocado a mano (dedos arriba, palma a +z),
  no el brazo por IK, que no llega por debajo del agua. `mano(c)` da la posición de la mano para poner ondas y burbujas.
- Personaje agachado en el borde del muelle: la cámara va sobre el agua, de frente y a ≥ 3 de altura; desde abajo solo se
  ve el canto del muelle. Gente "metida al lago" fuera del muelle (x ≥ 6), si no se paran sobre las tablas.
- **Brief de viralidad (desde el Cap. 17):** el primer cuadro es el monstruo de cuerpo entero y de día con Sticky de
  espaldas en primer plano (cámara baja, y ≈ 2.6, fov 60, a ~25 del monstruo); el último plano repite ese encuadre para el
  bucle. El número que persigue el espectador va en el `overlay` (grande, arriba, con un ícono dibujado), no en la escena.
- En el patio de una casa de `calle()` (entre la reja en x ±12.6 y el porche) caben una mesa y 5 personajes, pero la
  cámara choca con globos, postes y niños: ponla sobre la banqueta (x ±12.8) o arriba (y ≥ 4).
- La `cocina()` trae el microondas tapado con cinta del Cap. 11 en x +1: lo de la historia va a la izquierda (x −5).
- "Debajo de la cama": la cama de `cuarto()` es un bloque sin hueco; usa una cama alta propia y al personaje `bocabajo`
  con la cabeza afuera y levantada (`head: [-70]`).
- `on:` toma la primera palabra que coincide: si la palabra se repite en la línea ("Tomi"), usa otra.
- **Lecciones del Cap. 18 (El Ascensorista):** una cara-objeto pintada (carátula de latón) se quema con la luz `dia`:
  colores de latón oscuros, `emissiveIntensity` ≤ 0.05 y `S.frente` ≤ 1.4; en primeros planos de la cara, cámara a ≥ 5 del
  frente. Si la aguja apunta al número que hay que ver (la cara de Lupe en el 7), muévela a otro número en ese plano.
- Pantallas y luces rojas en pasillos oscuros: punto de luz ≤ 9 y lejos del lente, o el cuadro se vuelve una mancha.
- Un personaje blanco (Sticky) en luz `interior_azul` se ve morado: ponle `S.frente` cálido o evita el plano de nuca.
- La regla dicha antes del segundo 2: la velocidad por línea pisa la global; quita comas y usa 1.4x solo en esa línea.
- Edificio alto en `calle()`: cámara a ~25 de la fachada, baja (y ≈ 3.6) y `mira` a media altura (y ≈ 13), fov 66; si miras
  más arriba, la persona en la banqueta sale del cuadro.
- **Lecciones del Cap. 19 (La bufanda de recuerdos):** primeros planos de un objeto que cuelga del cuello: calcula la
  cámara desde el objeto (`cerca(S, c, d, fov, baja)` en `scenes/cap19.js`), nunca con números a mano; a menos de 2.2 la
  cámara se mete en la cabeza. Con personajes chicos (bebé, escala 0.42) escala también la pieza (`muestraEn(..., e)`).
- **Lecciones del Cap. 20 (La sombra que delata):** las sombras-silueta son un Classic aplanado (escala z 0.02) con
  `MeshBasicMaterial` negro **sin niebla** (`fog: false`; con niebla salen grises). Va 0.2 delante de la cara del muro
  (el `muro()` crece hacia atrás desde z 0) y nunca detrás. Para que se lea, la sombra va en una **pared clara** junto al
  dueño, con la cámara de 3/4 que vea a los dos; en el piso solo se lee desde arriba. Apaga `castShadow` de todos los
  muñecos para que la única sombra sea la que actúa. Si el dueño debe mirar hacia una puerta, pon la cámara del lado al
  que mira (perfil), no detrás: con la puerta de frente solo se ve la nuca. La puerta se abre hacia adentro (giro +).
  Los materiales de una pieza nueva se crean en la primera llamada (perezosos), no al importar el módulo: `T` aún no existe.
- Una textura de canvas que cambia de alto se queda con basura vieja: canvas de alto fijo y `repeat/offset` para mostrar
  solo las filas tejidas.
- Personaje cargado en brazos: acostado con 'YXZ' y la cámara en 3/4 de frente; de lado se ve de punta y desaparece.
- En un plano a dos (quien pregunta y quien responde), pon a quien pregunta a un lado del cuadro, nunca entre la cámara y
  quien escucha: su espalda tapa todo.

## Referencia de estilo (solo estilo, nunca copiar)
Canales de historias en mundo de bloques (p. ej. GELO): personajes siempre haciendo algo, la cámara los sigue al caminar,
planos generales del lugar, un contador en pantalla. Nunca copiar sus personajes, títulos ni historias.
