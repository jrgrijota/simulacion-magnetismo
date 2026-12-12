# Magnetismo

Escena interactiva de [SimulaCiencia](https://simulaciencia.es) para 3.º de ESO («fenómenos magnéticos: experimentos sencillos») y 2.º de Bachillerato (bloque B, «Campo electromagnético»). Todo pasa en una mesa de física vista desde arriba, con una idea común: el campo magnético no se ve, pero lo delatan las limaduras, las brújulas y las cargas que se mueven.

- **Imanes**: un imán de barra sobre una cartulina con limaduras de hierro y brújulas. Se arrastra, se gira y se parte (cada trozo sale con su N y su S). Dos imanes que se atraen o se repelen, con sus fuerzas y sujetos con topes; un imán escondido bajo la cartulina; herradura, imán de nevera y la Tierra (con su modelo). Bandeja de objetos para ver qué atrae un imán y lupa con el modelo de dominios.
- **La corriente imanta**: el experimento de Ørsted. Un hilo con corriente rodeado de brújulas y limaduras, con el campo de la Tierra (26 µT) que compite y se puede apagar. Interruptor abierto: hay tensión pero no corriente ni campo. Las limaduras solo se ordenan con corriente alta y golpecitos. Dos hilos con sus fuerzas, una espira (campo exacto) y una bobina de 12 espiras. Gráfica B-distancia.
- **Cargas en movimiento**: tubo de haz filiforme (200 V y 1 mT: r = 4,8 cm) con velocímetro fijo y un electrón quieto que no nota fuerza; espectrómetro de masas con los isótopos del neón y un ion negativo; selector de velocidades (v = E / B) con histograma.
- **Inducción**: un imán entra y sale de una bobina de 200 espiras con galvanómetro de cero central (mA), polos de la bobina (Lenz) y «Mueve la bobina»; dos bobinas sobre un núcleo de hierro con pila o alterna lenta; generador con bombilla que se funde y «lo que cuesta girar».

Los datos del mundo real están en `js/fisica.js`, con su fuente. Cada modo está en su archivo (`js/m-imanes.js`, `m-corriente.js`, `m-cargas.js`, `m-induccion.js`); los dibujos, en `js/dibujo.js`.

Parámetros de la dirección: `modo=imanes|corriente|cargas|induccion`, `formulas=0` (sin fórmulas, para 3.º de ESO), `retos=1`, `tema=…`. Imanes: `situacion=uno|atraen|repelen|escondido`, `forma=barra|herradura|nevera|tierra`, `giro`, `partido`, `limaduras`, `brujulas`, `lineas`. Corriente: `conductor=hilo|dos|espira|bobina`, `corriente=0…20`, `invertida`, `tierra=0`, `limaduras`, `lineas`. Cargas: `experimento=tubo|espectro|selector`, `B`, `U`, `ion=natural|ne20|ne22|f19`, `invertido`, `canon=0`, `flechas=0`. Inducción: `experimento=iman|dos|gen`, `v`, `mueve=bobina`, `espiras`, `alimentacion=alterna`, `vueltas`, `bombilla=0`, `lineas`, `polos`.

Usa la plantilla común de escenas de SimulaCiencia (`escena-comun`, `arranque-comun`, `dibujo-comun`, `retos-comun` y `sello.js`, sin modificar).

Licencias: código MIT ([LICENSE](LICENSE)); contenido CC BY-SA 4.0 ([LICENSE-CONTENT.md](LICENSE-CONTENT.md)).
