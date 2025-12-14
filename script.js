class BingoEspanol {
    constructor() {
        this.numerosDisponibles = [];
        this.numerosCantados = [];
        this.historial = [];
        this.audioContext = null;
        this.modoAutomatico = false;
        this.intervalId = null;
        this.countdownId = null;
        this.tiempoRestante = 5.0;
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
        
        // Resetear modo automático
        this.detenerModoAutomatico();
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

        document.getElementById('modoAutomatico').addEventListener('click', () => {
            this.toggleModoAutomatico();
        });

        document.getElementById('pausarReanudar').addEventListener('click', () => {
            this.togglePausaReanudar();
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
            // Usar Web Speech API solo para decir el número
            if ('speechSynthesis' in window) {
                // Cancelar cualquier síntesis anterior
                speechSynthesis.cancel();
                
                setTimeout(() => {
                    const texto = `${numero}`; // Solo el número
                    const utterance = new SpeechSynthesisUtterance(texto);
                    utterance.lang = 'es-ES';
                    utterance.rate = 0.9;     // Velocidad clara
                    utterance.pitch = 1.0;    // Tono normal
                    utterance.volume = 1.0;   // Volumen máximo
                    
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

    toggleModoAutomatico() {
        if (this.modoAutomatico) {
            this.detenerModoAutomatico();
        } else {
            this.iniciarModoAutomatico();
        }
    }

    iniciarModoAutomatico() {
        if (this.numerosDisponibles.length === 0) {
            alert('No hay números disponibles para el modo automático.');
            return;
        }

        this.modoAutomatico = true;
        this.tiempoRestante = 7.5;
        
        // Actualizar interfaz
        document.getElementById('modoAutomatico').textContent = 'DETENER AUTO';
        document.getElementById('modoAutomatico').classList.add('btn-stop');
        document.getElementById('pausarReanudar').disabled = false;
        document.getElementById('sacarNumero').disabled = true;
        document.getElementById('autoInfo').style.display = 'block';
        document.getElementById('statusAuto').textContent = 'Activo';
        
        this.iniciarCountdown();
    }

    detenerModoAutomatico() {
        this.modoAutomatico = false;
        
        // Limpiar intervalos
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        if (this.countdownId) {
            clearInterval(this.countdownId);
            this.countdownId = null;
        }
        
        // Actualizar interfaz
        document.getElementById('modoAutomatico').textContent = 'MODO AUTOMÁTICO';
        document.getElementById('modoAutomatico').classList.remove('btn-stop');
        document.getElementById('pausarReanudar').disabled = true;
        document.getElementById('pausarReanudar').textContent = 'PAUSAR';
        document.getElementById('sacarNumero').disabled = false;
        document.getElementById('autoInfo').style.display = 'none';
        document.getElementById('statusAuto').textContent = 'Detenido';
        document.getElementById('countdown').textContent = '--';
    }

    togglePausaReanudar() {
        const boton = document.getElementById('pausarReanudar');
        
        if (boton.textContent === 'PAUSAR') {
            // Pausar
            if (this.intervalId) {
                clearInterval(this.intervalId);
                this.intervalId = null;
            }
            if (this.countdownId) {
                clearInterval(this.countdownId);
                this.countdownId = null;
            }
            
            boton.textContent = 'REANUDAR';
            document.getElementById('statusAuto').textContent = 'Pausado';
            document.getElementById('countdown').textContent = 'PAUSADO';
        } else {
            // Reanudar
            this.tiempoRestante = 7.5;
            this.iniciarCountdown();
            boton.textContent = 'PAUSAR';
            document.getElementById('statusAuto').textContent = 'Activo';
        }
    }

    iniciarCountdown() {
        this.actualizarCountdown();
        
        this.countdownId = setInterval(() => {
            this.tiempoRestante -= 0.1;
            this.actualizarCountdown();
            
            if (this.tiempoRestante <= 0) {
                this.sacarNumero();
                
                // Si hay más números, reiniciar countdown
                if (this.numerosDisponibles.length > 0 && this.modoAutomatico) {
                    this.tiempoRestante = 7.5;
                } else {
                    this.detenerModoAutomatico();
                }
            }
        }, 100);
    }

    actualizarCountdown() {
        document.getElementById('countdown').textContent = this.tiempoRestante.toFixed(1);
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