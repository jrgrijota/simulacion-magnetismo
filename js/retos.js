// RETOS de la escena «Magnetismo». Lo común está en js/retos-comun.js (crearRetos).
// Aquí solo van los retos; las condiciones que los cumplen están en los archivos de cada modo. Sin álbum.
const RETOS_ESCENA = crearRetos({
    clave: 'simulaciencia-magnetismo-retos',
    retos: [
        { id: 'escondido', txt: 'Hay un imán escondido bajo la cartulina. Con brújulas o limaduras, lleva la brújula grande justo encima de su N.', pista: 'Imanes → Escondido. La punta roja se aleja del N.' },
        { id: 'neutro', txt: 'Con dos imanes que se repelen, encuentra el punto donde la brújula no sabe adónde apuntar.', pista: 'Busca entre los dos N.' },
        { id: 'cuarenta', txt: 'Coloca la brújula grande donde el hilo y la Tierra empatan: la aguja marca 45°.', pista: 'Con 6 A, a unos 4,6 cm al norte o al sur del hilo.' },
        { id: 'radio3', txt: 'Haz que el haz de electrones dé vueltas de 3,0 cm de radio.', pista: 'Juega con la tensión y con B.' },
        { id: 'neon', txt: 'Ajusta B para que el neón-22 caiga en la ranura del detector.', pista: 'Con el neón-22 solo, o con el neón natural.' },
        { id: 'lenz', txt: 'Saca el imán de la bobina con «Polos de la bobina» encendido. ¿Qué polo pone la bobina?', pista: 'Primero mételo; luego sácalo.' },
        { id: 'bombilla', txt: 'Gira el generador lo justo para que la bombilla luzca bien durante 3 segundos, sin fundirse.', pista: 'Entre 3,0 V y 3,8 V en la bombilla.' },
    ],
});
