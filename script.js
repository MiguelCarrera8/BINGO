class BingoEspanol {
    constructor() {
        this.numerosDisponibles = [];
        this.numerosCantados = [];
        this.historial = [];
        this.audioContext = null;
        this.inicializarJuego();
        this.configurarEventos();
    }

    inicializarJuego() {
        // Reiniciar arrays
        this.numerosDisponibles = [];
        this.numerosCantados = [];
        this.historial = [];

        // Crear números del 1 al 99
        for (let i = 1; i <= 99; i++) {
            this.numerosDisponibles.push(i);
        }

        this.crearTablero();
        this.actualizarContador();
        this.limpiarHistorial();
        
        // Resetear display
        document.getElementById('numeroActual').textContent = '--';
        document.getElementById('letraActual').textContent = '-';
        document.getElementById('numeroTexto').textContent = '';
        
        // Habilitar botón de sacar número
        document.getElementById('sacarNumero').disabled = false;
    }

    crearTablero() {
        const columnas = {
            'B': { inicio: 1, fin: 20 },
            'I': { inicio: 21, fin: 40 },
            'N': { inicio: 41, fin: 60 },
            'G': { inicio: 61, fin: 80 },
            'O': { inicio: 81, fin: 99 }
        };

        Object.keys(columnas).forEach(letra => {
            const contenedor = document.getElementById(`columna-${letra}`);
            contenedor.innerHTML = '';
            
            const { inicio, fin } = columnas[letra];
            for (let numero = inicio; numero <= fin; numero++) {
                const elementoNumero = document.createElement('div');
                elementoNumero.className = 'numero';
                elementoNumero.textContent = numero;
                elementoNumero.id = `numero-${numero}`;
                contenedor.appendChild(elementoNumero);
            }
        });
    }

    configurarEventos() {
        document.getElementById('sacarNumero').addEventListener('click', () => {
            this.sacarNumero();
        });

        document.getElementById('reiniciar').addEventListener('click', () => {
            this.inicializarJuego();
        });

        // Permitir sacar número con Enter
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (!document.getElementById('sacarNumero').disabled) {
                    this.sacarNumero();
                }
            }
        });
    }

    sacarNumero() {
        if (this.numerosDisponibles.length === 0) {
            alert('¡Juego terminado! Se han cantado todos los números.');
            return;
        }

        // Seleccionar número aleatorio
        const indiceAleatorio = Math.floor(Math.random() * this.numerosDisponibles.length);
        const numeroSeleccionado = this.numerosDisponibles[indiceAleatorio];
        
        // Remover el número de los disponibles
        this.numerosDisponibles.splice(indiceAleatorio, 1);
        this.numerosCantados.push(numeroSeleccionado);
        
        // Determinar letra según el número
        const letra = this.obtenerLetra(numeroSeleccionado);
        
        // Actualizar interfaz
        this.actualizarDisplay(numeroSeleccionado, letra);
        this.marcarNumeroEnTablero(numeroSeleccionado);
        this.actualizarHistorial(numeroSeleccionado, letra);
        this.actualizarContador();
        
        // Cantar el número
        this.cantarNumero(numeroSeleccionado, letra);
        
        // Verificar si el juego terminó
        if (this.numerosDisponibles.length === 0) {
            document.getElementById('sacarNumero').disabled = true;
            setTimeout(() => {
                alert('¡Felicidades! Se han cantado todos los números del bingo.');
            }, 1000);
        }
    }

    obtenerLetra(numero) {
        if (numero >= 1 && numero <= 20) return 'B';
        if (numero >= 21 && numero <= 40) return 'I';
        if (numero >= 41 && numero <= 60) return 'N';
        if (numero >= 61 && numero <= 80) return 'G';
        if (numero >= 81 && numero <= 99) return 'O';
        return '';
    }

    actualizarDisplay(numero, letra) {
        document.getElementById('numeroActual').textContent = numero;
        document.getElementById('letraActual').textContent = letra;
        document.getElementById('numeroTexto').textContent = this.numeroEnTexto(numero);
    }

    marcarNumeroEnTablero(numero) {
        const elemento = document.getElementById(`numero-${numero}`);
        if (elemento) {
            elemento.classList.add('cantado');
        }
    }

    actualizarHistorial(numero, letra) {
        this.historial.unshift({ numero, letra });
        
        // Mantener historial completo para la nueva columna
        const contenedor = document.getElementById('historial');
        contenedor.innerHTML = '';
        
        this.historial.forEach((item, index) => {
            const elemento = document.createElement('div');
            elemento.className = `numero-historial ${index === 0 ? 'numero-reciente' : ''}`;
            elemento.textContent = item.numero;
            elemento.title = `${item.letra}-${item.numero}`;
            contenedor.appendChild(elemento);
        });
    }

    actualizarContador() {
        document.getElementById('contador').textContent = this.numerosCantados.length;
    }

    limpiarHistorial() {
        document.getElementById('historial').innerHTML = '';
    }

    numeroEnTexto(numero) {
        const unidades = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
        const decenas = ['', '', 'veinte', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
        const especiales = {
            10: 'diez', 11: 'once', 12: 'doce', 13: 'trece', 14: 'catorce', 15: 'quince',
            16: 'dieciséis', 17: 'diecisiete', 18: 'dieciocho', 19: 'diecinueve'
        };

        if (numero <= 9) {
            return unidades[numero];
        } else if (numero >= 10 && numero <= 19) {
            return especiales[numero];
        } else if (numero >= 20 && numero <= 29) {
            return numero === 20 ? 'veinte' : `veinti${unidades[numero % 10]}`;
        } else {
            const decena = Math.floor(numero / 10);
            const unidad = numero % 10;
            return unidad === 0 ? decenas[decena] : `${decenas[decena]} y ${unidades[unidad]}`;
        }
    }

    async cantarNumero(numero, letra) {
        try {
            // Inicializar AudioContext si no existe
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }

            // Generar sonido de notificación más fuerte
            const frecuenciaBase = 523; // Do5 - más agudo y claro
            const duracion = 1.0;
            
            // Crear diferentes tonos según la letra con mejor diferenciación
            const frecuencias = {
                'B': frecuenciaBase * 0.75,  // Más grave
                'I': frecuenciaBase * 0.85,
                'N': frecuenciaBase,         // Tono base
                'G': frecuenciaBase * 1.15,
                'O': frecuenciaBase * 1.3    // Más agudo
            };
            
            // Reproducir secuencia de tonos para llamar la atención
            this.reproducirSecuenciaTonos(frecuencias[letra]);
            
            // Usar Web Speech API con configuración mejorada
            if ('speechSynthesis' in window) {
                // Cancelar cualquier síntesis anterior
                speechSynthesis.cancel();
                
                setTimeout(() => {
                    const texto = `${numero}`;
                    const utterance = new SpeechSynthesisUtterance(texto);
                    utterance.lang = 'es-ES';
                    utterance.rate = 0.8;     // Velocidad normal
                    utterance.pitch = 1.0;    // Tono normal
                    utterance.volume = 1.0;   // Volumen máximo
                    
                    // Eventos para debugging
                    utterance.onstart = () => console.log(`Cantando: ${texto}`);
                    utterance.onerror = (e) => console.log('Error de síntesis:', e);
                    
                    speechSynthesis.speak(utterance);
                }, 100);
            }
        } catch (error) {
            console.log('Audio no disponible:', error);
        }
    }

    reproducirTono(frecuencia, duracion, gananciaMax = 0.3) {
        try {
            const oscilador = this.audioContext.createOscillator();
            const ganancia = this.audioContext.createGain();
            
            oscilador.connect(ganancia);
            ganancia.connect(this.audioContext.destination);
            
            oscilador.frequency.value = frecuencia;
            oscilador.type = 'sine';
            
            ganancia.gain.setValueAtTime(0, this.audioContext.currentTime);
            ganancia.gain.linearRampToValueAtTime(gananciaMax, this.audioContext.currentTime + 0.1);
            ganancia.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + duracion);
            
            oscilador.start(this.audioContext.currentTime);
            oscilador.stop(this.audioContext.currentTime + duracion);
        } catch (error) {
            console.log('Error reproduciendo tono:', error);
        }
    }

    reproducirSecuenciaTonos(frecuenciaBase) {
        try {
            // Reproducir secuencia: tono bajo, pausa, tono alto
            this.reproducirTono(frecuenciaBase * 0.8, 0.2, 0.4);  // Tono grave
            setTimeout(() => {
                this.reproducirTono(frecuenciaBase * 1.2, 0.3, 0.5);  // Tono agudo
            }, 250);
        } catch (error) {
            console.log('Error en secuencia de tonos:', error);
        }
    }
}

// Inicializar el juego cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    new BingoEspanol();
});

// Manejar clic en el audio context (requerido por navegadores modernos)
document.addEventListener('click', function initAudio() {
    if (window.bingo && window.bingo.audioContext && window.bingo.audioContext.state === 'suspended') {
        window.bingo.audioContext.resume();
    }
    document.removeEventListener('click', initAudio);
}, { once: true });