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
        this.audioHabilitado = false;
        this.speechSynthesisDisponible = false;
        this.inicializarJuego();
        this.configurarEventos();
        this.detectarCapacidadesAudio();
    }

    detectarCapacidadesAudio() {
        // Detectar si speechSynthesis está disponible
        this.speechSynthesisDisponible = 'speechSynthesis' in window;
        
        // Inicializar AudioContext para Fire TV
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (error) {
            console.log('AudioContext no disponible:', error);
        }
        
        // Mostrar botón de activar audio
        this.mostrarBotonAudio();
    }

    mostrarBotonAudio() {
        const botonAudio = document.createElement('button');
        botonAudio.id = 'activarAudio';
        botonAudio.className = 'btn-audio';
        botonAudio.innerHTML = '🔊 ACTIVAR AUDIO';
        botonAudio.onclick = () => this.activarAudioFireTV();
        
        const controls = document.querySelector('.controls');
        controls.appendChild(botonAudio);
    }

    async activarAudioFireTV() {
        try {
            // Activar AudioContext para Fire TV
            if (this.audioContext && this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }
            
            // Probar speechSynthesis
            if (this.speechSynthesisDisponible) {
                speechSynthesis.cancel();
                
                const prueba = new SpeechSynthesisUtterance('Audio activado');
                prueba.lang = 'es-ES';
                prueba.rate = 0.8;
                prueba.volume = 1.0;
                
                prueba.onstart = () => {
                    this.audioHabilitado = true;
                    document.getElementById('activarAudio').innerHTML = '🔊 AUDIO ACTIVO';
                    document.getElementById('activarAudio').style.background = 'linear-gradient(45deg, #4CAF50, #45a049)';
                    console.log('Audio activado correctamente');
                };
                
                prueba.onerror = () => {
                    console.log('Error en speechSynthesis, usando solo efectos visuales');
                    this.audioHabilitado = false;
                    this.configurarModoVisualFireTV();
                };
                
                speechSynthesis.speak(prueba);
            } else {
                this.configurarModoVisualFireTV();
            }
            
            // Reproducir tono de prueba
            this.reproducirTonoFireTV(440, 0.5);
            
        } catch (error) {
            console.log('Error activando audio:', error);
            this.configurarModoVisualFireTV();
        }
    }

    configurarModoVisualFireTV() {
        this.audioHabilitado = false;
        document.getElementById('activarAudio').innerHTML = '📺 MODO VISUAL';
        document.getElementById('activarAudio').style.background = 'linear-gradient(45deg, #ff9800, #f57c00)';
        alert('Usando modo visual para Fire TV - Los números se mostrarán con efectos visuales intensos');
    }

    reproducirTonoFireTV(frecuencia, duracion) {
        if (!this.audioContext) return;
        
        try {
            const oscilador = this.audioContext.createOscillator();
            const ganancia = this.audioContext.createGain();
            
            oscilador.connect(ganancia);
            ganancia.connect(this.audioContext.destination);
            
            oscilador.frequency.value = frecuencia;
            oscilador.type = 'sine';
            
            ganancia.gain.setValueAtTime(0, this.audioContext.currentTime);
            ganancia.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 0.1);
            ganancia.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + duracion);
            
            oscilador.start(this.audioContext.currentTime);
            oscilador.stop(this.audioContext.currentTime + duracion);
        } catch (error) {
            console.log('Error reproduciendo tono:', error);
        }
    }

    inicializarJuego() {
        // Reiniciar arrays
        this.numerosDisponibles = [];
        this.numerosCantados = [];
        this.historial = [];

        // Crear números del 1 al 90
        for (let i = 1; i <= 90; i++) {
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
            'B': { inicio: 1, fin: 18 },
            'I': { inicio: 19, fin: 36 },
            'N': { inicio: 37, fin: 54 },
            'G': { inicio: 55, fin: 72 },
            'O': { inicio: 73, fin: 90 }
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
        if (numero >= 1 && numero <= 18) return 'B';
        if (numero >= 19 && numero <= 36) return 'I';
        if (numero >= 37 && numero <= 54) return 'N';
        if (numero >= 55 && numero <= 72) return 'G';
        if (numero >= 73 && numero <= 90) return 'O';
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
        // Siempre mostrar efecto visual
        this.mostrarEfectoVisual(numero, letra);
        
        // Reproducir tono de notificación
        this.reproducirTonoFireTV(800, 0.3);
        
        try {
            // Si el audio está habilitado, intentar síntesis de voz
            if (this.audioHabilitado && this.speechSynthesisDisponible) {
                speechSynthesis.cancel();
                
                // Esperar un poco para que se cancele la síntesis anterior
                await new Promise(resolve => setTimeout(resolve, 150));
                
                const texto = `${numero}`;
                const utterance = new SpeechSynthesisUtterance(texto);
                utterance.lang = 'es-ES';
                utterance.rate = 0.7;     // Más lenta para Fire TV
                utterance.pitch = 1.1;    // Tono ligeramente más alto
                utterance.volume = 1.0;   // Volumen máximo
                
                // Configuración específica para Fire TV
                utterance.onstart = () => {
                    console.log(`Cantando: ${numero}`);
                };
                
                utterance.onerror = (event) => {
                    console.log('Error en síntesis:', event);
                    this.mostrarAlertaVisualFireTV(numero, letra);
                };
                
                utterance.onend = () => {
                    console.log('Síntesis completada');
                };
                
                speechSynthesis.speak(utterance);
                
                // Fallback visual si no se reproduce en 1 segundo
                setTimeout(() => {
                    if (speechSynthesis.speaking === false) {
                        this.mostrarAlertaVisualFireTV(numero, letra);
                    }
                }, 1000);
            } else {
                // Modo solo visual para Fire TV
                this.mostrarAlertaVisualFireTV(numero, letra);
            }
        } catch (error) {
            console.log('Error en cantarNumero:', error);
            this.mostrarAlertaVisualFireTV(numero, letra);
        }
    }

    mostrarEfectoVisual(numero, letra) {
        // Efecto visual intenso para el número actual
        const numeroDisplay = document.getElementById('numeroActual');
        const letraDisplay = document.getElementById('letraActual');
        
        // Añadir clase de animación
        numeroDisplay.classList.add('numero-nuevo');
        letraDisplay.classList.add('letra-nueva');
        
        // Remover clase después de la animación
        setTimeout(() => {
            numeroDisplay.classList.remove('numero-nuevo');
            letraDisplay.classList.remove('letra-nueva');
        }, 2000);
    }

    mostrarAlertaVisual(numero, letra) {
        // Mostrar alerta visual grande para Smart TV
        const alerta = document.createElement('div');
        alerta.className = 'alerta-smart-tv';
        alerta.innerHTML = `
            <div class="alerta-contenido">
                <div class="alerta-numero">${numero}</div>
                <div class="alerta-letra">${letra}</div>
                <div class="alerta-texto">¡NUEVO NÚMERO!</div>
            </div>
        `;
        
        document.body.appendChild(alerta);
        
        // Remover alerta después de 3 segundos
        setTimeout(() => {
            if (alerta.parentNode) {
                alerta.parentNode.removeChild(alerta);
            }
        }, 3000);
    }

    mostrarAlertaVisualFireTV(numero, letra) {
        // Alerta específica para Fire TV con más duración y efectos
        const alerta = document.createElement('div');
        alerta.className = 'alerta-fire-tv';
        alerta.innerHTML = `
            <div class="alerta-contenido-fire">
                <div class="alerta-fire-letra">${letra}</div>
                <div class="alerta-fire-numero">${numero}</div>
                <div class="alerta-fire-texto">🎯 NUEVO NÚMERO 🎯</div>
                <div class="alerta-fire-subtexto">${this.numeroEnTexto(numero).toUpperCase()}</div>
            </div>
        `;
        
        document.body.appendChild(alerta);
        
        // Vibrar el contenido para llamar más la atención
        setTimeout(() => {
            const contenido = alerta.querySelector('.alerta-contenido-fire');
            contenido.style.animation = 'vibrarFireTV 0.1s infinite';
        }, 500);
        
        // Remover alerta después de 4 segundos
        setTimeout(() => {
            if (alerta.parentNode) {
                alerta.parentNode.removeChild(alerta);
            }
        }, 4000);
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
        this.tiempoRestante = 5.0;
        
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
            this.tiempoRestante = 5.0;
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
                    this.tiempoRestante = 5.0;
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
    bingoGame = new BingoEspanol();
    window.bingo = bingoGame; // Referencia global para Fire TV
});

// Guardar referencia global para depuración
let bingoGame = null;

// Manejar inicialización específica para Fire TV
document.addEventListener('click', function initAudioFireTV() {
    if (bingoGame && bingoGame.audioContext && bingoGame.audioContext.state === 'suspended') {
        bingoGame.audioContext.resume();
    }
}, { once: false });