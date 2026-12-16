# Capítulo 19: EN ESTE PUEBLO, TU BUFANDA SE TEJE CON TUS RECUERDOS!!! (emotivo)

**Estado: BORRADOR (2026-12-16), esperando aprobación del dueño.** El Almanaquero pasa a ser el Cap. 20.

## De dónde sale
El dueño subió un Short de otro canal (@en.este.pueblo, 80 s: "la primera palabra que dices se vuelve tu superpoder")
y pidió "un video así tal cual". No se copia: solo se toma la **fórmula**, con historia, personajes y frases nuestras.
1. Regla rara + 15 s de ejemplos rápidos y graciosos del pueblo.
2. Un niño al que todos juzgan mal.
3. Sticky sospecha de él.
4. Emergencia: Sticky usa lo suyo para salvarlo.
5. Giro emotivo: el niño se sacrificaba en secreto por alguien. Corte seco.

Sin monstruo: prueba de un género nuevo para el canal (emotivo), ~90 s.

## Originalidad (búsqueda en YouTube, 2026-12-16)
- Descartadas: "tu sombra hace lo que tú no te atreves" (ya existe un Short con ese título exacto, de hace 3 días, y otro
  de "tu sombra trabaja mientras duermes") y "eliges un color" (temas de color con 21M y 7.9M de vistas).
- "Bufanda que se teje con tus recuerdos": no se encontró nada (sí hay muchos de recuerdos en frascos, vender o borrar
  recuerdos, y un muñeco de nieve que sigue tu bufanda; ninguno con esta mecánica).
- Además le da sentido a la bufanda azul de Sticky: cada vuelta es un buen día.

## Guion (27 líneas, ~270 palabras, ~90–95 s)
1. Sticky: En este pueblo, tu bufanda se teje sola con tus *recuerdos*.
2. Sticky: Cada día feliz le agrega una vuelta.
3. Sticky: La abuela Chela arrastra la suya tres cuadras, y el cartero la usa de tendedero.
4. Sticky: El alcalde olvida todo. La suya es un cuadrito; la usa de portavasos.
5. Sticky: El bebé de los Ruiz cumplió un año, y le salió una vuelta rosa con forma de pastel.
6. Sticky: La mía es azul. Cada vuelta es un buen día.
7. Sticky: Y en invierno llegó Nico.
8. Sticky: No traía bufanda. Ni un hilo.
9. Sticky: En el recreo temblaba de frío, y nadie se le acercaba.
10. Sticky: Le decíamos el vacío. Un niño sin un solo recuerdo.
11. Sticky: Una noche lo vi por su ventana, con dos agujas, tejiendo hilos de colores.
12. Sticky: Esos hilos no son suyos, dije. Y todos escondimos nuestras bufandas.
13. Sticky: El jueves cayó una nevada. Nico se desmayó en el patio.
14. Sticky: Yo siempre había guardado mis recuerdos para mí.
15. Sticky: Ese día me quité la mitad de mi bufanda y se la enrollé.
16. Sticky: Lo cargué hasta el Centro de Salud.
17. Sticky: Afuera esperaba su abuela, con la bufanda más larga que he visto.
18. Sticky: Le pregunté dónde estaba la de Nico.
19. Abuela: La traigo puesta.
20. Sticky: Hace un año, ella empezó a olvidarlo todo. Su bufanda se deshacía, vuelta por vuelta.
21. Sticky: Una noche ya no supo quién era su nieto.
22. Sticky: Nico deshizo su bufanda entera... y la tejió en la de ella.
23. Sticky: En la mañana, su abuela dijo su nombre.
24. Sticky: Y a Nico no le quedó ni un recuerdo.
25. Sticky: El vacío no era él. Era el hueco que dejó su bufanda.
26. Sticky: Y esta mañana, la mitad que le di tejió su primera vuelta.
27. Sticky: Era azul... y salía yo.  → corte seco (0.5–1 s de silencio antes, sin música).

## Producción (motor de cine)
- Primer cuadro: plaza nevada de día, la bufanda de la abuela Chela cruzando el cuadro; la regla dicha de golpe.
- Piezas nuevas: `bufanda(vueltas, colores)` tejida por vueltas (que crece, se deshace y muestra un dibujo por vuelta:
  pastel rosa, la cara de Sticky), agujas de tejer, ovillo (ya existe en `utileria.js`), cuadrito-portavasos.
- Reusar: `calle.js` con nieve (`utileria.js`), fachada del Centro de Salud (`lugares.js`), cuarto (`interiores.js`).
- Nico: niño de pelo `.glb`, suéter delgado, sin bufanda; la abuela con suéter y la bufanda larguísima de muchos colores.
- Música: `comico` en los ejemplos, `misterio` con Nico, `triste` en el flashback de la abuela, `calido` al final y
  silencio antes de la última línea.
